// Unbroken · web app · layers.js
// Layers for the printer: a filled base and walls stacked into one continuous 3D path (UNB.layerStack), its
// readout and side-on preview, and the per-copy paths the G-code export prints.
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

// ---------- layers ----------
// The filled base and its infill live here, on the Print step: the first layers print with the areas the line encloses
// filled (Rings or Lines; with Lines the base alternates between the rows as set and the rows turned 90°), the rest
// are walls: the drawing as the Line step shows it. The filled lines are worked out by their own background engine and
// kept per drawing, so moving between tabs doesn't redo them.
const layerLinesCache = new WeakMap(); // walk → Map(key → { final, filled, skipped, tooFine }, working px)
let layerTok = 0;
// the last layers readout as numbers (layerReadout), for window.unbroken.status().layers
let layerFacts = null;
// The layers engine (LAY) also makes the 2D page's pen line and Draw this view. A newer layers run cancels the layer
// jobs (a filled layer's line, a model's slicing) of the run before it when what it asks for has changed, so nudging a
// big model's height five times doesn't queue five full slices; an export waiting on the layers is never cancelled.
let layerSig = null,
  layerExports = 0;
const isLayerJob = (c) =>
  c.fn === "modelStack" || c.fn === "vaseStack" || (c.fn === "stagePrint" && !!(c.args[4] && c.args[4].fill));
function layerSigNow() {
  const M = isModel() && st.model;
  return JSON.stringify([
    isModel(),
    layerSettings(),
    st.finalVer,
    st.zones,
    st.outW,
    cornerMM(),
    +$("uncross").value,
    $("overlaps").checked,
    lineWidthMM(),
    spacingMM(),
    M ? [M.id, M.turns, M.heightMM, M.cut] : null,
    valOf("support"),
    $("gOver").value,
    valOf("wallCount"),
  ]);
}
// { key, base: [line], wall: line, stack, baseFinal, fillInfo, … } for one copy, mm, plate footprint coordinates
st.layers = null;
function forgetLayers() {
  st.layers = null;
} // st.layers is set only here (layersSoon, layerPaths) and cleared here

// N base layers (0: none) and M layers above; the base's and infill's fill settings (F, for UNB.fillPlan)
function layerSettings() {
  const N = baseCount(),
    F = fillSettings(),
    pat = N > 0 && F.baseDensity > 0 ? F.basePattern : null;
  return { on: N > 0, pat, N, M: intIn("wallLayers", N ? 0 : 1, 500, 1), h: layerHmm(), F };
}
function baseUI() {
  $("wallLayers").min = baseCount() ? 0 : 1;
  infillUI();
}
// Height leads: the height typed (heightGoal, mm) stays put while the base layers or the layer thickness change, and
// the layers above the base follow (whole layers). null: take it from the layers as they are (after a restore or
// settings). lastHeight: the drawing's height as last shown (never a 3D model's, which is the model's own and lives in
// st.model)
let heightGoal = null,
  lastHeight = null;
const goalNow = () => {
  if (heightGoal != null) return heightGoal;
  if (lastHeight != null) return lastHeight;
  const S = layerSettings();
  return (S.N + S.M) * S.h;
};
function layersFromHeight(H) {
  const S = layerSettings(),
    total = Math.max(1, Math.round(H / S.h + 1e-9));
  $("wallLayers").value = Math.min(500, Math.max(S.N ? 0 : 1, total - S.N));
}
// any base or infill setting: the readouts, the height (base layers count), and the layers again
for (const id of [
  "baseLayers",
  "baseDensity",
  "basePattern",
  "baseCover",
  "baseAngle",
  "baseTurn",
  "fillDensity",
  "fillPattern",
  "fillAngle",
  "fillTurn",
]) {
  if (id === "baseLayers")
    $(id).addEventListener(
      "input",
      () => {
        if (!isModel()) {
          const H = goalNow();
          heightGoal = H;
          layersFromHeight(H);
        }
      },
      true
    ); // before the listener below
  $(id).addEventListener(/Pattern$/.test(id) ? "change" : "input", () => {
    baseUI();
    showHeight();
    layersSoon();
    if (document.body.dataset.view === "choc") render();
  });
}
$("layerH").addEventListener(
  "input",
  () => {
    if (!isModel()) layersFromHeight(goalNow());
    showHeight();
    layersSoon(0);
  },
  true
);
// Height (mm): the chocolate from the plate to its top = layers × layer thickness (base layers + the layers above
// them). Typing a height sets the layers above the base (whole layers, so the height shown snaps to the nearest
// reachable). a switch between a model and a drawing changes what Height and time shows (a drawing's Layers count, or
// none)
new MutationObserver(() => showHeight()).observe(document.body, { attributes: true, attributeFilter: ["data-src"] });
function showHeight() {
  const model = isModel(),
    S = layerSettings(),
    n = S.N + S.M;
  $("layerCount").textContent = model
    ? ""
    : `${n} layer${n === 1 ? "" : "s"}: ${S.N ? `${S.N} base + ${S.M} above` : "no base"} · ${fmt(S.h, 2)} mm each`;
  if (!model) lastHeight = n * S.h;
  // Layers: the count itself (a drawing's; a model's layers follow its height)
  $("layerTotalF").style.display = model ? "none" : "";
  $("layerTotal").min = String(Math.max(1, S.N));
  if (!model && document.activeElement !== $("layerTotal")) $("layerTotal").value = n;
  // the − and + buttons move a whole layer (the height snaps to whole layers, so a 0.05 mm step came straight back);
  // a model scales freely
  $("printHeightMM").max = String(tallest());
  $("layerTotal").max = String(Math.max(1, Math.floor(tallest() / S.h + 1e-9)));
  const box = $("printHeightMM"),
    step = model ? 0.05 : +S.h.toFixed(3);
  box.step = String(step);
  box.min = String(model ? 0.05 : +(Math.max(1, S.N) * S.h).toFixed(3)); // at least the base, or one layer
  sizeHeight();
  if (document.activeElement === $("printHeightMM")) return;
  if (model) {
    if (st.model) $("printHeightMM").value = +answer("modelPrintedMM").toFixed(2);
    return;
  }
  $("printHeightMM").value = +(n * S.h).toFixed(3); // (3 decimals: a whole number of layer steps for − and +)
  sizeHeight();
}
// The Size card's Height (Nicolaas, 29 November 2026: the print's whole size in one place, Width × Depth × Height):
// the same Height as in Layers, mirrored both ways. On a printer, for a line printed in layers or an STL; a vase or a
// morph has its own Height in its shape, a plotter's page none.
function sizeHeight() {
  const H = $("printHeightMM"),
    z = $("sizeZ"),
    on = !($("artForPlot") && $("artForPlot").checked) && document.body.dataset.vase !== "1"; // (a plotter: none)
  $("sizeZRow").hidden = !on;
  if (!on) return;
  for (const k of ["min", "max", "step"]) z[k] = H[k];
  if (document.activeElement !== z) z.value = H.value;
  const S = layerSettings(),
    n = S.N + S.M;
  $("sizeZLayers").textContent = isModel() ? "" : `${n} layer${n === 1 ? "" : "s"} × ${fmt(S.h, 2)} mm`;
}
$("sizeZ").addEventListener("change", () => {
  $("printHeightMM").value = $("sizeZ").value;
  $("printHeightMM").dispatchEvent(new Event("change", { bubbles: true }));
});
function forgetHeightGoal() {
  heightGoal = null;
  lastHeight = null;
}
// (no taller than the printer reaches: a typed 500 mm made a model's slices, or a drawing's layers, by the thousand)
function tallest() {
  return CFG.printer.buildHeight || 500;
}
$("printHeightMM").addEventListener("change", () => {
  if (+$("printHeightMM").value > tallest()) {
    $("printHeightMM").value = tallest();
    toast(`At most ${fmt(tallest(), 0)} mm: as tall as the printer reaches`);
  }
  const H = +$("printHeightMM").value;
  if (isModel()) {
    // a model: scale it evenly to this height
    if (!(H > 0) || !st.model) {
      showHeight();
      return;
    }
    ask("modelHeight", H);
    return;
  }
  if (!(H > 0)) {
    showHeight();
    return;
  }
  heightGoal = H;
  layersFromHeight(H);
  showHeight();
  recordSoon();
  layersSoon(0);
});
// Layers: a whole number of layers, base included; the height follows (and is the goal from now on)
$("layerTotal").addEventListener("change", () => {
  const S = layerSettings(),
    n = Math.round(+$("layerTotal").value);
  if (isModel() || !(n >= 1)) {
    showHeight();
    return;
  }
  heightGoal = Math.min(Math.max(n, S.N, 1) * S.h, Math.floor(tallest() / S.h + 1e-9) * S.h);
  layersFromHeight(heightGoal);
  showHeight();
  recordSoon();
  layersSoon(0);
});
for (const id of ["infillMin", "fillMin"])
  $(id).addEventListener("input", () => {
    infillUI();
    layersSoon();
  });

// one line of the print with this fill (UNB.fillPlan: pattern, spacing px, angle; no pattern: the line on screen in
// Trace). D: the design it's for, st itself or one piece of a text (pieces.js), anything with walk, w, h, crop, outW,
// bw, spacing and final.
async function layerLine(plan, D = st) {
  // the levels set to Fill (levels.js, a printer): their blocks print solid, in the layers with no infill of their own
  const lvMask = D === st ? answer("fillMask") : null;
  if ((!plan || !plan.pattern) && lvMask)
    plan = { pattern: "lines", angle: 45, spacing: pxSpacing(D), minArea: 0, levels: true };
  if (!plan || !plan.pattern) return { final: D.final };
  const fill = plan.pattern,
    angle = plan.angle;
  const walk = D.walk,
    d = pxSpacing(D),
    sc = D.outW / D.bw,
    key = JSON.stringify([
      fill,
      angle,
      plan.spacing,
      d,
      lineRatio(),
      cornerMM(),
      +$("uncross").value,
      endLoop(),
      st.zones,
      D.outW,
      plan.minArea,
      plan.levels ? lvMask.key : null,
      !!plan.hull,
    ]);
  let m = layerLinesCache.get(walk);
  if (!m) layerLinesCache.set(walk, (m = new Map()));
  if (m.has(key)) return m.get(key);
  const r = await LAY.call("stagePrint", [
    walk,
    d,
    D.w,
    D.h,
    {
      w: d * lineRatio(),
      loop: endLoop(),
      round: cornerMM() / sc,
      fill,
      fillAngle: angle,
      fillSpacing: plan.spacing,
      fillMinArea: (plan.minArea || 0) / sc ** 2,
      fillHull: !!plan.hull, // (a base: the whole outline)
      fillMask: plan.levels ? { mask: lvMask.mask, w: lvMask.w, h: lvMask.h } : null,
      termTol: CFG.engine.termTolerance,
      unx: +$("uncross").value,
      minGap: MIN_GAP_PX,
      ...allowSpec(D.w, D.h, D.crop),
    },
  ]);
  const out = { final: r.final, filled: r.filled, skipped: r.skipped, tooFine: r.tooFine };
  m.set(key, out);
  if (m.size > 12) m.delete(m.keys().next().value);
  return out;
}
// a final line (working px) → plate footprint mm (xf: the plate layout's turn and shift for this design),
// simplified like every export
function lineToPlate(f, xf, D = st) {
  const k = D.outW / D.bw,
    b = D.fb,
    n = f.re.length,
    x = new Float64Array(n),
    y = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    x[i] = (f.re[i] - b.x0) * k;
    y[i] = (b.y1 - f.im[i]) * k;
  }
  const L = UNB.plateLocal(x, y, xf),
    s = UNB.simplify(L.x, L.y, st.simplify, !D.open);
  return { x: s.x, y: s.y };
}
async function buildLayers() {
  if (isModel()) return answer("modelLayers"); // (model.js: a sliced model)
  const pieces = answer("pieceLayers"); // (pieces.js: a piece for each line of a text)
  if (pieces) return pieces;
  const lay = plateNow();
  if (!lay || !st.final) return null;
  const ver = st.finalVer,
    L = await designLayers(st, lay.xf);
  // a new trace landed while the layer lines were worked out: start again on it
  if (st.finalVer !== ver) return buildLayers();
  return L;
}
// One design's layers (D: st, or a piece), its lines turned and moved into its plate footprint by xf. Kept for the
// last few designs and settings, so moving between tabs or pieces doesn't redo them.
const designLayersCache = new Map();
// (h: another layer thickness than the Print step's, for the Test matrix)
async function designLayers(D, xf, h) {
  const S = h ? { ...layerSettings(), h } : layerSettings();
  // (ask("layersKey"): a feature that changes the walls' line, ties.js, adds its settings)
  const key = JSON.stringify([S, D.finalVer, st.simplify, xf, D.open, D.fb && [D.fb.x0, D.fb.y1], ...ask("layersKey")]);
  if (designLayersCache.has(key)) return designLayersCache.get(key);
  // each layer's line: the base's and the infill's fill plan per layer; the same plan is worked out (and turned to mm)
  // once
  const Fo = Object.assign({}, S.F, { w: pxSpacing(D) * lineRatio() }),
    plans = new Map();
  const lineFor = async (isBase, j) => {
    const P = UNB.fillPlan(Fo, isBase, j),
      k = JSON.stringify([P, isBase]);
    if (!plans.has(k)) {
      const r = await layerLine(P, D);
      // the walls' line, changed by a feature (ties.js: struts across the gaps between parts), or as it is
      const t = isBase ? null : await answer("wallLine", r, D);
      plans.set(k, { r, t, line: lineToPlate(t ? t.final : r.final, xf, D) });
    }
    return plans.get(k);
  };
  // a layer's line with what a feature adds to it at that height (features/spike), i layers up from the plate
  const atLayer = (q, i) => {
    const f = answer("layerLine", q.t ? q.t.final : q.r.final, D, i, S);
    if (!f) return q;
    if (!q.at) q.at = new Map(); // (the same line from one layer to the next: turned to mm once)
    if (!q.at.has(f)) q.at.set(f, { ...q, line: lineToPlate(f, xf, D) });
    return q.at.get(f);
  };
  const baseL = [],
    wallL = [];
  for (let i = 0; i < S.N; i++) baseL.push(atLayer(await lineFor(true, i), i));
  for (let j = 0; j < S.M; j++) wallL.push(atLayer(await lineFor(false, j), S.N + j));
  const base = baseL.map((q) => q.line),
    walls = wallL.map((q) => q.line),
    wall = walls[0] || null;
  const stack = UNB.layerStack({ base, baseLayers: S.N, wall, walls, wallLayers: S.M, h: S.h, open: D.open });
  const firstFilled = (L) => (L.find((q) => q.r.filled !== undefined) || {}).r || null;
  const L = {
    key,
    S,
    base,
    wall,
    stack,
    walk: D.walk,
    baseFinal: S.pat && baseL.length ? baseL[0].r.final : null,
    fillInfo: firstFilled(baseL),
    infillInfo: firstFilled(wallL),
    wallChange: (wallL.find((q) => q.t) || {}).t || null, // (what wallLine made of the walls, for its readout)
  };
  designLayersCache.set(key, L);
  if (designLayersCache.size > 16) designLayersCache.delete(designLayersCache.keys().next().value);
  return L;
}
// recompute (debounced) and show: readout, warnings, preview
function layersSoon(delay = 250) {
  later(
    "layers",
    async () => {
      if (!layersWanted() || (!st.final && !isModel())) return;
      const my = ++layerTok,
        sig = layerSigNow();
      if (sig !== layerSig && !layerExports) LAY.cancel(isLayerJob); // the older run's layer jobs aren't wanted now
      layerSig = sig;
      $("layerInfo").textContent = "working… (a filled base or many layers can take a few seconds)";
      try {
        const L = await buildLayers();
        if (my !== layerTok || !L) return;
        // a different print (any setting that changed the layers): the slider goes back to every layer, so a view
        // left on a few layers doesn't hide the rest of the new print
        if (!st.layers || st.layers.stack !== L.stack) showEveryLayer();
        st.layers = L;
        ask("layersReady"); // (matrix.js: the Test matrix's size, time and chocolate)
        layerReadout();
        drawStack();
        render();
        if (stageNow() === "plate") paintPlate($("plate"), true);
      } catch (e) {
        // the plate's fills and moves need the layers
        if (e === CANCELLED) return;
        console.error(e);
        if (my === layerTok) $("layerInfo").textContent = "couldn't build the layers";
      }
    },
    delay
  );
}
// the feed per point: each layer slowed to take at least the seconds per layer (UNB.lapFeeds)
const layerTimeS = () => Math.max(0, +$("layerTime").value || 0);
function stackFeeds(stack) {
  return UNB.lapFeeds(stack, feedMMmin(), layerTimeS(), (CFG.printer.minPrintSpeed || 5) * 60);
}
// Chocolate per copy and per plate (ml), against one full cartridge: the purge line (from the printer's start lines),
// then each copy's line (length × line width × layer thickness). A cartridge can't be swapped mid-print without a new
// calibration, so the warning says how many copies one cartridge prints.
function cartridgeUse() {
  const L = st.layers;
  if (!L) return null;
  const P = CFG.printer,
    A = (Math.PI * P.cartridgeDiameter ** 2) / 4,
    V = (P.cartridgeVolume || 50) * 1000; // mm²; mm³
  let purge = 0,
    run = 0;
  for (const l of P.startGcode || []) {
    if (/^G92\b/.test(l)) {
      purge += run;
      run = 0;
    }
    const m = /^G[01]\b[^;]*\bE(-?[\d.]+)/.exec(l);
    if (m) run = Math.max(run, +m[1]);
  }
  purge += run; // plunger mm pushed in the start lines (each G92 E0 starts a new count)
  const vol = (Q) => Q.stack.laps.reduce((a, q) => a + q.length, 0) * lineWidthMM() * L.S.h,
    pv = purge * A,
    lay = plateNow(),
    pl = lay ? placements(lay) : [null];
  if (!pl.length) pl.push(null);
  // each placement in print order (a text's pieces differ); how many print before the cartridge runs out
  const each = pl.map((p) => vol(pieceLayersOf(L, p))),
    per = each[0],
    n = each.length;
  let used = pv,
    fit = 0;
  for (const v of each) {
    if (used + v > V + 1e-6) break;
    used += v;
    fit++;
  }
  if (fit === n && !L.pieces) fit = Math.max(n, Math.floor((V - pv) / per + 1e-9)); // room for this many copies
  const total = pv + each.reduce((a, v) => a + v, 0);
  return {
    per: per / 1000,
    purge: pv / 1000,
    total: total / 1000,
    V: V / 1000,
    n,
    fit,
    ok: fit >= n,
    pieces: !!L.pieces,
  };
}
function cartridgeUI() {
  const c = cartridgeUse(),
    h = $("cartHint");
  if (!h) return;
  if (!c) {
    h.hidden = true;
    return;
  }
  h.hidden = false;
  h.className = c.ok ? "hint" : "hint warn";
  const ml = (v) => `${fmt(v, v < 10 ? 1 : 0)} ml`;
  if (c.pieces) {
    // a text's pieces: each line takes its own amount
    h.textContent = c.ok
      ? `Chocolate: ${ml(c.total - c.purge)} for the ${c.n} pieces, ${ml(c.total)} with the purge line, of a ${ml(c.V)} cartridge.`
      : c.fit === 0
        ? `The first piece needs more than a full ${ml(c.V)} cartridge holds. Make the letters smaller or use fewer layers.`
        : `${c.n} pieces need ${ml(c.total)}, more than one ${ml(c.V)} cartridge: it runs out during piece ${c.fit + 1}. Print fewer copies, or refill after piece ${c.fit}.`;
    return;
  }
  h.textContent = c.ok
    ? `Chocolate: ${ml(c.per)} a copy, ${ml(c.total)} with the purge line, of a ${ml(c.V)} cartridge.`
    : c.fit === 0
      ? `One copy needs ${ml(c.per)}, more than a full ${ml(c.V)} cartridge holds. Make it smaller or with fewer layers.`
      : `${c.n} copies need ${ml(c.total)}, more than one ${ml(c.V)} cartridge: it runs out during copy ${c.fit + 1}. Print ${c.fit} cop${c.fit === 1 ? "y" : "ies"}, or refill after copy ${c.fit}.`;
}
// the button under a too-short warning: "Allow 12 s per layer" (the most every layer can take), or none
function layerFixUI(sec) {
  const b = $("layerFixTime");
  $("layerFix").hidden = !sec;
  if (sec) {
    b.textContent = `Allow ${sec} s per layer`;
    b.dataset.sec = sec;
  }
}
function layerReadout() {
  const L = st.layers,
    S = L.S,
    feed = feedMMs();
  // a text's pieces: metres and minutes for all of them, one of each line
  const all = L.pieces || [L],
    len = all.reduce((a, Q) => a + Q.stack.laps.reduce((b, q) => b + q.length, 0), 0),
    z0 = firstZ(),
    layers = S.N + S.M,
    feeds = all.map((Q) => stackFeeds(Q.stack)),
    lf = { seconds: feeds.reduce((a, f) => a + f.seconds, 0), short: Math.max(...feeds.map((f) => f.short || 0)) };
  const tall = S.h + L.stack.height,
    mins = lf.seconds / 60,
    need = layerTimeS(),
    // by layer: the rim lap belongs to the top one
    slowed = Math.max(
      ...all.map((Q) => Q.stack.laps.filter((q) => q.kind !== "wall-finish" && q.length / feed < need).length)
    );
  // too short: said in a line, with the one change that fixes it here (the most seconds every layer can take at the
  // slowest speed); bigger, more copies or a filled base are the other ways, said under it
  const vMin = CFG.printer.minPrintSpeed || 5,
    shortest = Math.min(
      ...all.flatMap((Q) => Q.stack.laps.filter((q) => q.kind !== "wall-finish" && q.length > 0).map((q) => q.length))
    ),
    canTake = Number.isFinite(shortest) ? Math.floor(shortest / vMin) : 0;
  layerFixUI(lf.short && canTake >= 1 && canTake < need ? canTake : 0);
  const timing = lf.short
    ? `${lf.short} of ${layers} layer${layers === 1 ? " is" : "s are"} too short to take ${need} s, even at the slowest speed. `
    : slowed
      ? `${slowed} of ${layers} layer${layers === 1 ? "" : "s"} slowed to take ${need} s each so the chocolate sets. `
      : "";
  if (!L.model) showHeight(); // the Height box shows this print (not a model left behind)
  cartridgeUI();
  layerSliderUI();
  readyOverride = false;
  readyUI();
  // (a third of the line width)
  $("fromOver").textContent = `default ${fmt(Math.round((lineWidthMM() / 3) * 100) / 100, 2)}`;
  layerFacts = {
    count: layers,
    heightMM: +tall.toFixed(2),
    lengthM: +(len / 1000).toFixed(2),
    minutes: +mins.toFixed(1),
    tooShort: lf.short || 0, // layers too short to take their seconds even at the slowest speed
    slowed: slowed || 0,
  };
  $("layerInfo").textContent =
    `${layers} layer${layers === 1 ? "" : "s"} · ${fmt(tall, 1)} mm · ${L.pieces ? `${all.length} lines: ` : ""}${fmt(len / 1000, len < 10000 ? 2 : 1)} m · ~${fmt(mins, mins < 10 ? 1 : 0)} min`;
  const F = L.fillInfo,
    d = pxSpacing(st),
    dens = Math.round(S.F.baseDensity * 100);
  $("infillVal").textContent = !S.N
    ? "none"
    : `${S.N} layer${S.N === 1 ? "" : "s"} · ` +
      (!S.pat
        ? "open (0%)"
        : !(d > 0)
          ? "needs a line spacing (Line step)"
          : F && F.tooFine
            ? "too fine to fill at this size"
            : F
              ? `${F.filled || 0} area${F.filled === 1 ? "" : "s"} at ${dens}%` +
                (F.skipped ? ` · ${F.skipped} left open` : "")
              : "");
  const I = L.infillInfo;
  if (I && S.F.infillDensity > 0)
    $("fillVal").textContent =
      `${Math.round(S.F.infillDensity * 100)}% ${S.F.infillPattern} · ${I.filled || 0} area${I.filled === 1 ? "" : "s"}`;
  if (L.model) {
    // a sliced model: say how it was fitted
    $("infillVal").textContent = S.N ? `${S.N} layer${S.N === 1 ? "" : "s"} at ${dens}%` : "none";
    const t = L.terms || [],
      lo = t.length ? Math.min(...t) : 0,
      hi = t.length ? Math.max(...t) : 0,
      hint = $("layerHint");
    hint.className = lf.short ? "hint warn" : "hint";
    hint.textContent = timing.trim();
    hint.hidden = !timing;
    const how = $("layerHow");
    how.hidden = false;
    // (a spiral base asked for, where the shape has no single way in)
    const noSpiral =
      S.spiral === false
        ? " The base couldn't spiral everywhere (a layer in more than one piece, or one that pinches in two as it narrows): those layers are rings."
        : "";
    if (L.vase) {
      how.textContent =
        (lf.short
          ? `To take ${need} s: make it bigger, print more copies at once (Plate) or add a filled base. `
          : "") +
        `The vase's path is written lap by lap from its profile, texture and movement (no slicing): the profile is the middle of the bead${S.N ? `; the first ${S.N} layer${S.N === 1 ? " is" : "s are"} filled at ${dens}% for the base` : "; no base, so the bottom is open"}. The layers spiral up with no seam; the top is open.` +
        noSpiral;
      return;
    }
    how.textContent =
      (lf.short ? `To take ${need} s: make it bigger, print more copies at once (Plate) or add a filled base. ` : "") +
      `Sliced every ${fmt(S.h, 2)} mm through the model (the first at ${fmt(z0 / 2, 2)} mm); each layer's outside contour is moved in half a line width${L.walls > 1 ? ` with ${L.walls} walls` : ""} (inside surfaces and holes aren't traced; separate parts are joined by connector strands), ${S.N ? `filled at ${dens}% for the base, ` : ""}${S.F.infillDensity > 0 ? `filled at ${Math.round(S.F.infillDensity * 100)}% above it, ` : ""}and fitted with a Fourier series (${lo === hi ? lo : `${lo}–${hi}`} terms). The layers spiral up with no seam${S.F.infillDensity > 0 ? "" : "; the top is open"}.` +
      noSpiral +
      (L.empty ? ` ${L.empty} layer${L.empty === 1 ? " had" : "s had"} nothing to cut and repeat the one below.` : "") +
      (L.support && L.support.layers
        ? ` Support: ${L.support.layers} layer${L.support.layers === 1 ? "" : "s"} widened from the plate up so no layer steps out more than ${fmt(overhangMM(), 2)} mm.`
        : "");
    return;
  }
  const h = $("layerHint");
  h.className = lf.short ? "hint warn" : "hint";
  h.textContent =
    timing.trim() + (lf.short ? ` Make it bigger, print more copies at once (Plate) or add a filled base.` : "");
  h.hidden = !timing;
  $("layerHow").hidden = true;
  $("layerCount").title =
    (S.N
      ? `The ${S.N} base layer${S.N === 1 ? " prints" : "s print"} flat${S.pat ? ` and filled at ${dens}%` : ""}; `
      : "") +
    (st.open
      ? `the line is open, so each wall layer is flat: at the end of the line the needle steps straight up ${fmt(S.h, 2)} mm and traces it back the other way.`
      : `the walls spiral up ${fmt(S.h, 2)} mm per lap with no seam, the flow easing in on the first lap and out on a last level lap.`) +
    ` The line never stops between layers. Height = ${layers} layer${layers === 1 ? "" : "s"} × ${fmt(S.h, 2)} mm = ${fmt(layers * S.h, 2)} mm.`;
}
// The layers in 3D, in the big view: turned about the vertical (stackTurn.az) and tilted (stackTurn.el, 0 = side on,
// π/2 = from above); drag to turn, double-click to go back. The height is exaggerated so a few layers stay visible.
// While Play drawing runs on this view, the line grows from the first point with the needle at its tip.
const STACK_TURN0 = { az: -0.55, el: 0.45 },
  stackTurn = { ...STACK_TURN0 };
// what the views show (the switches at the bottom of the Plate and 3D layers views): walls, fill, travel, purge + wipes
const pathShown = () => ({
  wall: $("pvWall").checked,
  fill: $("pvFill").checked,
  travel: $("pvTravel").checked,
  purge: $("pvPurge").checked,
  solid: $("pvSolid").checked,
});
// UNB.readGcode's kinds 0–4 (a wipe shows with the purge)
const PATH_KINDS = ["wall", "fill", "travel", "purge", "purge"];
// The layer slider (3D layers view): the print up to layer k, layer k highlighted and named. At the top: every layer.
function layerUpTo() {
  const L = st.layers,
    n = L ? L.stack.laps.length : 0,
    k = +$("layerUpTo").value;
  return k >= n ? n : Math.max(1, k);
}
function showEveryLayer() {
  const el = $("layerUpTo");
  el.value = el.max; // at the top: layerSliderUI keeps it there whatever the new count is
}
function layerSliderUI() {
  const L = st.layers,
    n = L ? L.stack.laps.length : 0,
    el = $("layerUpTo"),
    all = +el.value >= +el.max;
  el.max = Math.max(1, n);
  if (all || +el.value > n) el.value = n;
  el.disabled = n < 2;
  el.closest(".layerbar").hidden = n < 2; // one layer: nothing to step through
  const m = L ? L.S.N + L.S.M : 0; // layers; a closed line's walls end with one more, level lap
  $("layerUpToVal").textContent =
    n < 2 || +el.value >= n ? `all ${m}` : +el.value > m ? `last lap` : `${el.value} of ${m}`;
}
// what layer k (from 1) is: base or wall, and its fill (UNB.fillPlan, as the layers were built)
function layerName(k) {
  const L = st.layers,
    S = L.S,
    j = k - 1,
    base = j < S.N,
    F = Object.assign({ w: lineWidthMM() }, S.F);
  if (j >= S.N + S.M) return "the last lap: level, the flow easing out";
  const plan = UNB.fillPlan(F, base, base ? j : j - S.N),
    fill = plan.pattern
      ? `${plan.pattern === "lines" ? `lines at ${fmt(((plan.angle % 180) + 180) % 180, 0)}°` : plan.pattern === "spiral" ? (j % 2 ? "spiral, middle to rim" : "spiral, rim to middle") : "rings"} · ${Math.round((base ? S.F.baseDensity : S.F.infillDensity) * 100)}%`
      : base
        ? "open"
        : "no infill";
  return `${base ? "base" : "above the base"} · ${fill}`;
}
$("layerUpTo").addEventListener("input", () => {
  layerSliderUI();
  drawStack();
});
// The 3D layers view: the projection, the beads, the plate (Whole plate: the G-code's path for every copy) or one
// copy's layers, then the needle and the label. drawStack sets up and runs them.
function drawStack() {
  const cv = $("stackView"),
    L = st.layers;
  if (!cv.getBoundingClientRect().width) return;
  const { dpr } = fitCanvas(cv),
    g = cv.getContext("2d");
  g.clearRect(0, 0, cv.width, cv.height);
  if (!L) return;
  const S = L.stack,
    n = S.x.length;
  if (!n) return;
  lightLabels(); // (Auto follows what's being made)
  const show = pathShown(),
    anim = st.playing || (st.t > 0 && st.t < 1),
    choc = css("--choc"),
    acc = css("--accent");
  // Whole plate: the print as the G-code makes it; a molecule's One copy too, its bonds and labels together (they're
  // separate pieces of one molecule, so one piece alone looks like the labels went missing)
  const lay1 = L.pieces && !copiesShown() ? plateNow() : null,
    together = !!(lay1 && lay1.frame),
    all = copiesShown() ? printPath() : together ? printPath(piecesSet(lay1, placements(lay1))) : null;
  // (a molecule's One copy: framed on the molecule, not the whole plate)
  let box = null;
  if (together)
    for (const p of piecesSet(lay1, placements(lay1))) {
      const f = footOf(lay1, p);
      box = box || { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      box.x0 = Math.min(box.x0, p.x);
      box.y0 = Math.min(box.y0, p.y);
      box.x1 = Math.max(box.x1, p.x + f.w);
      box.y1 = Math.max(box.y1, p.y + f.h);
    }
  const solid = show.solid,
    P = stackProjection(cv, dpr, S, n, all, solid, box),
    { zx, pad, k } = P;
  const lw = Math.max(0.6, 0.9 * dpr) / zoomOn(g, "layers", cv).z; // zoom.js
  g.lineJoin = g.lineCap = "round";
  // Solid (as printed): each line a chocolate bead the needle's width, at true height (litBeads)
  const B = lineWidthMM() * k; // a bead's width on screen
  // the layer slider: layers above the chosen one hidden, the chosen one drawn over in the accent colour
  const cut = anim ? S.laps.length : layerUpTo(),
    picked = cut < S.laps.length;
  const mark = (path) => {
    g.globalAlpha = 1;
    g.strokeStyle = acc;
    g.lineWidth = solid ? B : 2 * lw;
    g.stroke(path);
  };
  const zCut = all && picked ? firstZ() + S.z[S.laps[cut - 1].to] + 0.01 : Infinity,
    zLow = all && picked ? firstZ() + (cut > 1 ? S.z[S.laps[cut - 2].to] : -1) + 0.01 : -Infinity;
  const c = { g, S, n, all, show, anim, solid, choc, acc, lw, B, cut, picked, mark, zCut, zLow, ...P };
  let { tip, note } = all ? drawPlateStack(c) : drawLapStack(c);
  const pc = st.layers.pieces && !all && st.pieces && st.pieces.list[st.layers.piece]; // a text's piece: say which
  if (together)
    note = st.text
      ? `the text: its ${st.layers.pieces.length} lines, each a piece, in place, as the G-code prints them`
      : `the molecule: its ${st.layers.pieces.length} pieces, as the G-code prints them`;
  if (pc) note = `${pc.name} (piece ${st.layers.piece + 1} of ${st.layers.pieces.length})${note ? " · " + note : ""}`;
  if (tip) {
    const [X, Y] = tip;
    g.fillStyle = acc;
    g.beginPath();
    g.arc(X, Y, (4 * lw) / 0.9, 0, 2 * Math.PI);
    g.fill();
    g.strokeStyle = acc;
    g.lineWidth = 1.5 * lw;
    g.beginPath();
    g.moveTo(X, Y);
    g.lineTo(X, Y - 40 * lw);
    g.stroke();
  } // the needle
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = css("--muted");
  g.font = `${10.5 * dpr}px ${css("--font-mono")}`;
  g.textAlign = "left";
  $("layerWhat").textContent = picked && !anim ? layerName(cut) : "";
  g.fillText(
    `${note ? note + " · " : ""}${solid ? `as printed: ${fmt(lineWidthMM(), 2)} mm lines, true height` : `height ×${fmt(zx, 0)}`}`,
    pad,
    pad + 4 * dpr
  );
}
// the view's projection: turned (stackTurn) and tilted, the height exaggerated unless Solid, scaled to the canvas
// (box: frame this part of the plate instead, bed mm { x0, y0, x1, y1 })
function stackProjection(cv, dpr, S, n, all, solid, box) {
  let x0 = Infinity,
    x1 = -Infinity,
    y0 = Infinity,
    y1 = -Infinity;
  for (let i = 0; i < n; i++) {
    x0 = Math.min(x0, S.x[i]);
    x1 = Math.max(x1, S.x[i]);
    y0 = Math.min(y0, S.y[i]);
    y1 = Math.max(y1, S.y[i]);
  }
  const W = box ? box.x1 - box.x0 : all ? BED.w : x1 - x0,
    D = box ? box.y1 - box.y0 : all ? BED.h : y1 - y0,
    H = all ? Math.max(all.zTop, 0.1) : Math.max(S.height, 0.1);
  const zx = solid ? 1 : Math.max(1, Math.min(30, (0.35 * Math.max(W, D)) / H)),
    cx = box ? (box.x0 + box.x1) / 2 : all ? BED.w / 2 : (x0 + x1) / 2,
    cy = box ? (box.y0 + box.y1) / 2 : all ? BED.h / 2 : (y0 + y1) / 2;
  const ca = Math.cos(stackTurn.az),
    sa = Math.sin(stackTurn.az),
    ce = Math.cos(stackTurn.el),
    se = Math.sin(stackTurn.el);
  const proj = (x, y, z) => {
    const u = x - cx,
      v = y - cy;
    return [u * ca - v * sa, -((u * sa + v * ca) * se + z * zx * ce)];
  }; // screen x, y (up is negative)
  let a0 = Infinity,
    a1 = -Infinity,
    b0 = Infinity,
    b1 = -Infinity;
  const grow = ([a, b]) => {
    a0 = Math.min(a0, a);
    a1 = Math.max(a1, a);
    b0 = Math.min(b0, b);
    b1 = Math.max(b1, b);
  };
  const bed = [
    [0, 0],
    [BED.w, 0],
    [BED.w, BED.h],
    [0, BED.h],
  ];
  if (box) {
    for (const [x, y] of [
      [box.x0, box.y0],
      [box.x1, box.y0],
      [box.x1, box.y1],
      [box.x0, box.y1],
    ]) {
      grow(proj(x, y, 0));
      grow(proj(x, y, H));
    }
  } else if (all) {
    for (const [x, y] of bed) {
      grow(proj(x, y, 0));
      grow(proj(x, y, H));
    }
  } else for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 20000))) grow(proj(S.x[i], S.y[i], S.z[i]));
  const pad = 16 * dpr,
    label = 18 * dpr,
    k = Math.min(
      (cv.width - 2 * pad) / Math.max(a1 - a0, 1e-6),
      (cv.height - 2 * pad - label) / Math.max(b1 - b0, 1e-6)
    );
  const ox = (cv.width - (a1 - a0) * k) / 2 - a0 * k,
    oy = label + (cv.height - label - (b1 - b0) * k) / 2 - b0 * k;
  const TP = (x, y, z) => {
    const [a, b] = proj(x, y, z);
    return [ox + a * k, oy + b * k];
  };
  return { proj, TP, k, zx, cx, cy, ca, sa, bed, pad };
}
// The light on the Solid view (the View menu's Light and Light from, kept in the browser): Front lights the beads
// mostly from in front, Raking sweeps the light low across the surface (the way reliefs and coins are photographed),
// so every step out or back catches the light or falls into shadow. Auto: Raking for a relief (a feature answers
// "lightDefault"), Front for everything else. Light from: where on the screen the light comes from, degrees
// clockwise from the top (315: the upper left).
const LIGHT_KEY = storeKey("light");
function lightLoad() {
  try {
    const L = JSON.parse(localStorage.getItem(LIGHT_KEY) || "null");
    if (L && ["auto", "front", "raking"].includes(L.mode)) $("pvLight").value = L.mode;
    if (L && L.from >= 0 && L.from < 360) $("pvLightFrom").value = L.from;
  } catch {}
  lightLabels();
}
function lightNow() {
  const v = $("pvLight").value;
  return { mode: v === "auto" ? answer("lightDefault") || "front" : v, from: +$("pvLightFrom").value };
}
function lightLabels() {
  const L = lightNow(),
    f = L.from,
    names = [
      "the top",
      "the upper right",
      "the right",
      "the lower right",
      "the bottom",
      "the lower left",
      "the left",
      "the upper left",
    ];
  $("pvLightFromVal").textContent = f % 45 ? `${f}°` : names[f / 45];
  $("pvLightVal").textContent = $("pvLight").value === "auto" ? `auto: ${L.mode}` : "";
}
for (const id of ["pvLight", "pvLightFrom"])
  $(id).addEventListener(id === "pvLight" ? "change" : "input", () => {
    try {
      localStorage.setItem(LIGHT_KEY, JSON.stringify({ mode: $("pvLight").value, from: +$("pvLightFrom").value }));
    } catch {}
    lightLabels();
    drawStack();
  });
// The light as a unit vector in the print's x, y, z, for a view turned az and tilted el (stackTurn): its direction
// across the screen (light.from: right, and up: the print's own up, so a light "from the top" grazes its walls;
// looking straight down, the screen's up), plus a share towards you (level, so the walls face it): most of it for
// Front, a little for Raking.
function lightVector(light, az, el) {
  const ca = Math.cos(az),
    sa = Math.sin(az),
    ce = Math.cos(el),
    se = Math.sin(el),
    R = [ca, -sa, 0], // the screen's right, up and towards you
    U = [sa * se, ca * se, ce],
    T = [-sa * ce, -ca * ce, se],
    above = el > 1.2,
    up = above ? U : [0, 0, 1],
    to = above ? T : [-sa, -ca, 0],
    ang = (light.from * Math.PI) / 180,
    [wd, wt] = light.mode === "raking" ? [0.96, 0.3] : [0.62, 0.78],
    L = [0, 1, 2].map((k) => wd * (Math.sin(ang) * R[k] + Math.cos(ang) * up[k]) + wt * to[k]),
    l = Math.hypot(...L);
  return L.map((v) => v / l);
}
// How much light a bead's side takes (0–1): its side faces (nx, ny) along the layer (a unit vector, towards you), and
// tips down by how far it steps out from the layer below over the layer thickness h (out mm: an overhang faces down, a
// step back faces up; at most 3 × the layer thickness).
function beadShade(nx, ny, out, h, L) {
  const nz = -Math.max(-3, Math.min(3, out / h)),
    nl = Math.hypot(nx, ny, nz);
  return Math.max(0, (nx * L[0] + ny * L[1] + nz * L[2]) / nl);
}
// Each bead's offset from the layer below, as the wall rises (mm, x and y): where it steps out or back. seg: flat
// [x0, y0, z0, x1, y1, z1, …]; keyOf(j): its layer. For every segment, the nearest point on the layer below's segments
// to its middle (a grid of 1.5 mm cells over the layer below); 0 on the first layer, or with nothing within 1.5 mm.
function beadOffsets(seg, keyOf) {
  const m = seg.length / 6,
    off = new Float32Array(2 * m),
    byKey = new Map();
  for (let j = 0; j < m; j++) {
    const k = keyOf(j);
    if (!byKey.has(k)) byKey.set(k, []);
    byKey.get(k).push(j);
  }
  const keys = [...byKey.keys()].sort((a, b) => a - b),
    C = 1.5,
    cell = (x, y) => Math.floor(x / C) * 100003 + Math.floor(y / C);
  for (let t = 1; t < keys.length; t++) {
    const below = byKey.get(keys[t - 1]),
      grid = new Map();
    for (const j of below) {
      // every cell along the segment (a straight run may be long)
      const q = 6 * j,
        L = Math.hypot(seg[q + 3] - seg[q], seg[q + 4] - seg[q + 1]),
        steps = Math.max(1, Math.ceil(L / (C / 2)));
      let last = null;
      for (let s = 0; s <= steps; s++) {
        const c = cell(
          seg[q] + ((seg[q + 3] - seg[q]) * s) / steps,
          seg[q + 1] + ((seg[q + 4] - seg[q + 1]) * s) / steps
        );
        if (c === last) continue;
        last = c;
        if (!grid.has(c)) grid.set(c, []);
        grid.get(c).push(j);
      }
    }
    for (const j of byKey.get(keys[t])) {
      const q = 6 * j,
        mx = (seg[q] + seg[q + 3]) / 2,
        my = (seg[q + 1] + seg[q + 4]) / 2,
        cx = Math.floor(mx / C),
        cy = Math.floor(my / C);
      let best = C * C,
        bx = mx,
        by = my;
      for (let dx = -1; dx <= 1; dx++)
        for (let dy = -1; dy <= 1; dy++)
          for (const i of grid.get((cx + dx) * 100003 + cy + dy) || []) {
            const r = 6 * i,
              ax = seg[r],
              ay = seg[r + 1],
              ex = seg[r + 3] - ax,
              ey = seg[r + 4] - ay,
              l2 = ex * ex + ey * ey || 1,
              u = Math.max(0, Math.min(1, ((mx - ax) * ex + (my - ay) * ey) / l2)),
              px = ax + u * ex,
              py = ay + u * ey,
              d2 = (mx - px) ** 2 + (my - py) ** 2;
            if (d2 < best) ((best = d2), (bx = px), (by = py));
          }
      off[2 * j] = mx - bx;
      off[2 * j + 1] = my - by;
    }
  }
  return off;
}
// Lit beads (Solid): each bead shaded by which way its side faces the light (lightNow), with a dark groove where it
// meets its neighbours, so the form and the layer texture read. Its side faces the way it turns along the layer and,
// with offs (beadOffsets: how far it sits out from the layer below), tips down where the wall steps out as it rises
// and up where it steps back, so a relief's raised parts show their top and bottom edges. Segments are drawn layer by
// layer from the bottom and, within a layer, from the back, so nearer beads cover farther ones. seg: [x0, y0, z0, x1,
// y1, z1] in mm. c.rgb, c.light, c.turn: another colour, light and angle than the view's own; c.lit(j, light): a bead's light
// worked out another way; c.shine false: no streaks (features/printpicture).
function litBeads(c, segs, layerOf, offs) {
  const { g, TP, B, sa, ca, cx, cy } = c;
  const rgb = c.rgb || cssRGBA("--choc"),
    LEVELS = 16,
    light = c.light || lightNow(),
    turn = c.turn || stackTurn,
    raking = light.mode === "raking";
  const tone = (f) =>
    `rgb(${Math.min(255, Math.round(rgb[0] * f))}, ${Math.min(255, Math.round(rgb[1] * f))}, ${Math.min(255, Math.round(rgb[2] * f))})`;
  const toneOf = Array.from({ length: LEVELS }, (_, i) => {
    const t = i / (LEVELS - 1),
      b = raking ? 0.42 + 0.9 * t : 0.34 + 0.96 * t;
    return { body: tone(b) };
  });
  const groove = tone(raking ? 0.5 : 0.3),
    shine = "rgba(255, 255, 255, 0.16)";
  const toward = [-sa, -ca],
    Lv = lightVector(light, turn.az, turn.el),
    h = layerHmm();
  const m = segs.length / 6,
    order = new Uint32Array(m),
    key = new Float64Array(m),
    lev = new Uint8Array(m),
    lay = new Float64Array(m);
  for (let j = 0; j < m; j++) {
    const q = 6 * j,
      dx = segs[q + 3] - segs[q],
      dy = segs[q + 4] - segs[q + 1],
      l = Math.hypot(dx, dy) || 1;
    let nx = -dy / l,
      ny = dx / l;
    if (nx * toward[0] + ny * toward[1] < 0) {
      nx = -nx;
      ny = -ny;
    } // the side facing us
    // stepping out (towards us) from the layer below as it rises: the bead's side faces down that much
    const side = beadShade(nx, ny, offs ? offs[2 * j] * nx + offs[2 * j + 1] * ny : 0, h, Lv),
      diff = c.lit ? c.lit(j, side) : side;
    lev[j] = Math.min(LEVELS - 1, Math.round(Math.pow(diff, 0.8) * (LEVELS - 1)));
    const u = (segs[q] + segs[q + 3]) / 2 - cx,
      v = (segs[q + 1] + segs[q + 4]) / 2 - cy;
    lay[j] = layerOf(j);
    key[j] = lay[j] * 1e6 - (u * sa + v * ca); // bottom layers first; within a layer, the back first
    order[j] = j;
  }
  order.sort((a, b) => key[a] - key[b]);
  const seg = (path, j) => {
    const q = 6 * j,
      [X0, Y0] = TP(segs[q], segs[q + 1], segs[q + 2]),
      [X1, Y1] = TP(segs[q + 3], segs[q + 4], segs[q + 5]);
    path.moveTo(X0, Y0);
    path.lineTo(X1, Y1);
  };
  g.globalAlpha = 1;
  // a layer at a time: its groove (the dark edge where beads meet) under it, then its beads by brightness, then one
  // light streak along their tops, so the colour steps never draw marks across a bead
  for (let a = 0; a < m;) {
    let b = a;
    while (b < m && lay[order[b]] === lay[order[a]]) b++;
    const gp = new Path2D();
    for (let i = a; i < b; i++) seg(gp, order[i]);
    g.strokeStyle = groove;
    g.lineWidth = B;
    g.stroke(gp);
    let path = null,
      cur = -1;
    const flush = () => {
      if (path) {
        g.strokeStyle = toneOf[cur].body;
        g.lineWidth = 0.8 * B;
        g.stroke(path);
      }
    };
    for (let i = a; i < b; i++) {
      const j = order[i];
      if (lev[j] !== cur) {
        flush();
        path = new Path2D();
        cur = lev[j];
      }
      seg(path, j);
    }
    flush();
    a = b;
    if (c.shine === false) continue;
    g.save();
    g.translate(0, -0.2 * B);
    g.strokeStyle = shine;
    g.lineWidth = 0.26 * B;
    g.stroke(gp);
    g.restore(); // one unbroken streak per layer
  }
}
// Whole plate with many copies (Nicolaas: the whole-plate view "is still slow and heavy"; 60 copies of the face, 30
// layers: 270 000 beads, 1.2–1.4 s a redraw). The copies are the same layers moved on the plate, so one copy's beads
// are drawn once into a picture and the picture is put down at every copy's place, the back ones first. The picture
// is kept while the view only pans or the slider's layer stays; a zoom, a new layer or a new look draws it again.
// A text's pieces: one picture per piece. Returns false (draw every bead) for a few copies or while playing.
const STAMP_MIN = 4;
let plateStampCache = null;
function plateStamp(c, upTo) {
  const { g, TP, show, zCut, zLow, picked, B } = c,
    lay = plateNow();
  if (!lay || !show.wall || !show.fill || upTo < c.all.kind.length) return false;
  const pl = placements(lay);
  if (pl.length < STAMP_MIN) return false;
  const M = g.getTransform(),
    dev = (x, y, z) => M.transformPoint(new DOMPoint(...TP(x, y, z))),
    look = [M.a, M.b, M.c, M.d, B, zCut, picked ? zLow : 0, css("--choc"), JSON.stringify(lightNow())].join(" ");
  const groups = new Map(); // piece → its copies
  for (const p of pl) {
    const k = p.piece == null ? -1 : p.piece;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(p);
  }
  if (!plateStampCache || plateStampCache.L !== st.layers || plateStampCache.look !== look)
    plateStampCache = { L: st.layers, look, pics: new Map() };
  const put = [];
  for (const [k, ps] of groups) {
    let pic = plateStampCache.pics.get(k);
    if (!pic) {
      const p0 = ps[0],
        one = printPath([p0]),
        sg = one.seg,
        kd = one.kind,
        segs = [];
      for (let i = 0; i < kd.length; i++) {
        const nm = PATH_KINDS[kd[i]],
          z = sg[6 * i + 5];
        if ((nm !== "wall" && nm !== "fill") || z > zCut || (picked && z > zLow)) continue;
        for (let q = 0; q < 6; q++) segs.push(sg[6 * i + q]);
      }
      // its box on the screen, a bead's width around it
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      for (let i = 0; i < segs.length; i += 3) {
        const d = dev(segs[i], segs[i + 1], segs[i + 2]);
        x0 = Math.min(x0, d.x);
        y0 = Math.min(y0, d.y);
        x1 = Math.max(x1, d.x);
        y1 = Math.max(y1, d.y);
      }
      if (!segs.length) {
        plateStampCache.pics.set(k, (pic = { empty: true }));
      } else {
        const m = Math.ceil(B * Math.hypot(M.a, M.b) + 4);
        x0 = Math.floor(x0 - m);
        y0 = Math.floor(y0 - m);
        const cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.ceil(x1 + m - x0));
        cv.height = Math.max(1, Math.ceil(y1 + m - y0));
        const og = cv.getContext("2d");
        og.setTransform(new DOMMatrix().translate(-x0, -y0).multiply(M));
        og.lineJoin = og.lineCap = "round";
        const flat = Float64Array.from(segs),
          offs = beadOffsets(flat, (j) => Math.round(flat[6 * j + 5] / 0.05));
        litBeads({ ...c, g: og }, segs, (j) => Math.round(segs[6 * j + 5] / 0.05), offs);
        const o = dev(p0.x, p0.y, 0);
        plateStampCache.pics.set(k, (pic = { cv, dx: x0 - o.x, dy: y0 - o.y }));
      }
    }
    if (pic.empty) continue;
    for (const p of ps) {
      const o = dev(p.x, p.y, 0);
      put.push({ pic, x: o.x + pic.dx, y: o.y + pic.dy, back: o.y });
    }
  }
  // the back of the plate first (higher on the screen), so a nearer copy covers what it hides
  put.sort((a, b) => a.back - b.back);
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  for (const q of put) g.drawImage(q.pic.cv, Math.round(q.x), Math.round(q.y));
  g.restore();
  return true;
}
// Whole plate: the plate, then every copy's path as the G-code prints it (beads or lines by kind), the slider's layer
const plateOffsCache = new WeakMap(); // print path → each segment's offset from the layer below (beadOffsets)
function drawPlateStack(c) {
  const { g, all, anim, show, solid, choc, acc, lw, TP, bed, picked, zCut, zLow, mark } = c;
  let tip = null,
    note = "";
  g.strokeStyle = css("--rule");
  g.lineWidth = lw;
  g.beginPath(); // the plate, at z = 0
  bed.forEach(([x, y], i) => {
    const [X, Y] = TP(x, y, 0);
    i ? g.lineTo(X, Y) : g.moveTo(X, Y);
  });
  g.closePath();
  g.stroke();
  const sg = all.seg,
    kd = all.kind,
    m = kd.length,
    upTo = anim ? Math.floor(st.t * m) : m;
  const look = {
    wall: [choc, 1, []],
    fill: [acc, 0.8, []],
    travel: [css("--muted"), 0.7, [4 * lw, 4 * lw]],
    purge: [css("--warn"), 1, []],
  };
  // (many copies, still: one copy drawn and stamped at each copy's place, plateStamp; else every bead drawn)
  if (solid && !(!anim && plateStamp(c, upTo))) {
    // the chocolate as lit beads, layer by layer, each shaded by how it steps from the layer below (worked out once
    // per print path, over its walls and fill)
    let O = plateOffsCache.get(all);
    if (!O) {
      const I = [];
      for (let i = 0; i < m; i++) if (PATH_KINDS[kd[i]] === "wall" || PATH_KINDS[kd[i]] === "fill") I.push(i);
      const flat = new Float64Array(6 * I.length);
      I.forEach((i, j) => flat.set(sg.subarray ? sg.subarray(6 * i, 6 * i + 6) : sg.slice(6 * i, 6 * i + 6), 6 * j));
      const o = beadOffsets(flat, (j) => Math.round(flat[6 * j + 5] / 0.05));
      O = new Float32Array(2 * m);
      I.forEach((i, j) => ((O[2 * i] = o[2 * j]), (O[2 * i + 1] = o[2 * j + 1])));
      plateOffsCache.set(all, O);
    }
    const segs = [],
      offs = [];
    for (let i = 0; i < upTo; i++) {
      const nm = PATH_KINDS[kd[i]];
      if ((nm !== "wall" && nm !== "fill") || !show[nm]) continue;
      // above the slider's layer; the layer itself is drawn below
      if (sg[6 * i + 5] > zCut || (picked && sg[6 * i + 5] > zLow)) continue;
      for (let c = 0; c < 6; c++) segs.push(sg[6 * i + c]);
      offs.push(O[2 * i], O[2 * i + 1]);
    }
    litBeads(c, segs, (j) => Math.round(segs[6 * j + 5] / 0.05), offs);
  }
  for (const name of ["travel", "fill", "wall", "purge"]) {
    // one path per kind, in this order (walls over fill)
    if (!show[name] || (solid && (name === "fill" || name === "wall"))) continue;
    const [col, alpha, dash] = look[name];
    g.strokeStyle = col;
    g.globalAlpha = alpha;
    g.setLineDash(dash);
    g.lineWidth = name === "travel" ? lw * 0.8 : lw;
    g.beginPath();
    for (let i = 0; i < upTo; i++) {
      if (PATH_KINDS[kd[i]] !== name || sg[6 * i + 5] > zCut || (picked && name !== "travel" && sg[6 * i + 5] > zLow))
        continue;
      const q = 6 * i,
        [X0, Y0] = TP(sg[q], sg[q + 1], sg[q + 2]),
        [X1, Y1] = TP(sg[q + 3], sg[q + 4], sg[q + 5]);
      g.moveTo(X0, Y0);
      g.lineTo(X1, Y1);
    }
    g.stroke();
  }
  g.setLineDash([]);
  g.globalAlpha = 1;
  if (picked) {
    // the chosen layer, every copy
    const path = new Path2D();
    for (let i = 0; i < m; i++) {
      const nm = PATH_KINDS[kd[i]],
        q = 6 * i;
      if ((nm !== "wall" && nm !== "fill") || sg[q + 5] > zCut || sg[q + 5] <= zLow) continue;
      const [X0, Y0] = TP(sg[q], sg[q + 1], sg[q + 2]),
        [X1, Y1] = TP(sg[q + 3], sg[q + 4], sg[q + 5]);
      path.moveTo(X0, Y0);
      path.lineTo(X1, Y1);
    }
    mark(path);
  }
  if (anim && upTo > 0 && upTo < m) {
    const q = 6 * (upTo - 1);
    tip = TP(sg[q + 3], sg[q + 4], sg[q + 5]);
    note = ` · ${PATH_KINDS[kd[upTo - 1]] === "travel" ? "travelling" : PATH_KINDS[kd[upTo - 1]] === "purge" ? (kd[upTo - 1] === 3 ? "purge line" : "wipe") : "printing"}`;
  }
  const pl = placements(plateNow()),
    pc = !!st.layers.pieces;
  note = `${pl.length} ${pc ? "piece" : "cop"}${pl.length === 1 ? (pc ? "" : "y") : pc ? "s" : "ies"} on the plate, as the G-code prints them${note}`;
  return { tip, note };
}
// Each lap's points to draw: all of a small print; for a big one (a tall labyrinth vase: 800 000 points) the points a
// straight run doesn't need, dropped within a tolerance (0.02 mm, more until it fits the budget), so corners and every
// layer stay. Taking every few points instead cut a long lap's corners, so the vase looked angular and wrong though
// its G-code was right (12 November 2026). Kept per stack and budget.
const lapKeepCache = new WeakMap();
function lapKeep(S, budget) {
  let C = lapKeepCache.get(S);
  if (!C) lapKeepCache.set(S, (C = new Map()));
  if (C.has(budget)) return C.get(budget);
  let out = S.laps.map((lap) => {
    const I = [];
    for (let i = lap.from; i <= lap.to; i++) I.push(i);
    return I;
  });
  if (S.x.length > budget)
    for (const tol of [0.02, 0.05, 0.12, 0.3, 0.8]) {
      out = S.laps.map((lap) => dpKeep(S, lap.from, lap.to, tol));
      if (out.reduce((a, I) => a + I.length, 0) <= budget) break;
    }
  C.set(budget, out);
  return out;
}
// Douglas–Peucker on S's points a…b (3D): the indices kept
function dpKeep(S, a, b, tol) {
  if (b - a < 2) return a === b ? [a] : [a, b];
  const keep = new Uint8Array(b - a + 1),
    stack = [[a, b]],
    t2 = tol * tol;
  keep[0] = keep[b - a] = 1;
  while (stack.length) {
    const [p, q] = stack.pop(),
      dx = S.x[q] - S.x[p],
      dy = S.y[q] - S.y[p],
      dz = S.z[q] - S.z[p],
      L2 = dx * dx + dy * dy + dz * dz;
    let best = -1,
      bi = -1;
    for (let i = p + 1; i < q; i++) {
      const ex = S.x[i] - S.x[p],
        ey = S.y[i] - S.y[p],
        ez = S.z[i] - S.z[p],
        t = L2 ? (ex * dx + ey * dy + ez * dz) / L2 : 0,
        fx = ex - t * dx,
        fy = ey - t * dy,
        fz = ez - t * dz,
        d = fx * fx + fy * fy + fz * fz;
      if (d > best) {
        best = d;
        bi = i;
      }
    }
    if (best > t2) {
      keep[bi - a] = 1;
      stack.push([p, bi], [bi, q]);
    }
  }
  const I = [];
  for (let i = 0; i < keep.length; i++) if (keep[i]) I.push(a + i);
  return I;
}
// Each kept segment's offset from the lap below (beadOffsets), worked out once per copy's kept points (lapKeep):
// { off, base } with base[li] the index of lap li's first segment
const lapOffsCache = new WeakMap();
function lapOffsets(S, K) {
  let O = lapOffsCache.get(K);
  if (O) return O;
  const base = [],
    flat = [],
    lapOf = [];
  let n = 0;
  K.forEach((I, li) => {
    base[li] = n;
    for (let q = 0; q < I.length - 1; q++, n++) {
      const i = I[q],
        j = I[q + 1];
      flat.push(S.x[i], S.y[i], S.z[i], S.x[j], S.y[j], S.z[j]);
      lapOf.push(li);
    }
  });
  O = { off: beadOffsets(flat, (j) => lapOf[j]), base };
  lapOffsCache.set(K, O);
  return O;
}
// One copy: its layers (beads, or lines darker towards the top), the slider's layer marked
function drawLapStack(c) {
  const { g, S, n, anim, show, solid, choc, acc, lw, TP, cut, picked, mark } = c;
  let tip = null,
    note = "";
  const upTo = anim ? Math.max(1, Math.floor(st.t * (n - 1))) : n - 1,
    K = lapKeep(S, solid ? 80000 : 300000);
  if (solid) {
    // the chocolate as lit beads; the slider's layer is marked below
    const segs = [],
      lapOf = [],
      offs = [],
      O = lapOffsets(S, K);
    S.laps.forEach((lap, li) => {
      if (lap.from > upTo || li >= cut - (picked ? 1 : 0) || !show[lap.kind === "base" ? "fill" : "wall"]) return;
      const end = Math.min(lap.to, upTo),
        I = K[li];
      for (let q = 0; q < I.length - 1 && I[q] < end; q++) {
        const i = I[q],
          j = Math.min(end, I[q + 1]);
        segs.push(S.x[i], S.y[i], S.z[i], S.x[j], S.y[j], S.z[j]);
        lapOf.push(li);
        offs.push(O.off[2 * (O.base[li] + q)], O.off[2 * (O.base[li] + q) + 1]);
      }
    });
    litBeads(c, segs, (j) => lapOf[j], offs);
  }
  S.laps.forEach((lap, li) => {
    if (lap.from > upTo || li >= cut || !show[lap.kind === "base" ? "fill" : "wall"]) return;
    const end = Math.min(lap.to, upTo),
      path = new Path2D();
    const I = K[li];
    for (let q = 0; q < I.length && I[q] <= end; q++) {
      const i = I[q],
        [X, Y] = TP(S.x[i], S.y[i], S.z[i]);
      q ? path.lineTo(X, Y) : path.moveTo(X, Y);
    }
    if (end < lap.to) {
      const [X, Y] = TP(S.x[end], S.y[end], S.z[end]);
      path.lineTo(X, Y);
    }
    if (picked && li === cut - 1) {
      mark(path);
      return;
    }
    if (solid) return; // drawn above as lit beads
    g.strokeStyle = lap.kind === "base" ? acc : choc;
    g.globalAlpha = 0.35 + (0.65 * (li + 1)) / S.laps.length;
    g.lineWidth = lw;
    g.stroke(path);
  });
  g.globalAlpha = 1;
  if (anim && upTo < n - 1) {
    tip = TP(S.x[upTo], S.y[upTo], S.z[upTo]);
    note = `layer ${S.laps.findIndex((l) => l.to >= upTo) + 1} of ${S.laps.length}`;
  }
  return { tip, note };
}
// drag to turn (left–right about the vertical, up–down to tilt), double-click to go back to the starting angle
(() => {
  const cv = $("stackView");
  let drag = null;
  cv.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, y: e.clientY, az: stackTurn.az, el: stackTurn.el };
    cv.setPointerCapture(e.pointerId);
    cv.classList.add("turning");
  });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) return;
    stackTurn.az = drag.az + (e.clientX - drag.x) * 0.01;
    stackTurn.el = Math.min(Math.PI / 2, Math.max(0, drag.el + (e.clientY - drag.y) * 0.01));
    $("pvAbove").checked = false;
    drawStack();
  });
  for (const ev of ["pointerup", "pointercancel"])
    cv.addEventListener(ev, () => {
      drag = null;
      cv.classList.remove("turning");
    });
  cv.addEventListener("dblclick", () => {
    Object.assign(stackTurn, STACK_TURN0);
    $("pvAbove").checked = false;
    drawStack();
  });
})();
// From above: straight down on the plate (a turn or tilt by hand leaves it)
let pvAboveSet = false; // From above ticked or unticked by hand: the art no longer picks it
$("pvAbove").addEventListener("change", () => {
  pvAboveSet = true;
  Object.assign(stackTurn, $("pvAbove").checked ? { az: 0, el: Math.PI / 2 } : STACK_TURN0);
  drawStack();
});
// lettering is easiest to check from above: text starts there, everything else tilted (until you pick one yourself)
function pvAboveFollowArt(kind) {
  if (pvAboveSet) return;
  const above = kind === "text";
  if ($("pvAbove").checked === above) return;
  $("pvAbove").checked = above;
  Object.assign(stackTurn, above ? { az: 0, el: Math.PI / 2 } : STACK_TURN0);
  drawStack();
}
new ResizeObserver(() => drawStack()).observe($("stackView"));
lightLoad();
$("layerFixTime").addEventListener("click", () => {
  const el = $("layerTime");
  el.value = $("layerFixTime").dataset.sec;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
});
for (const id of ["gFeed", "gZ", "layerTime"])
  $(id).addEventListener("input", () => {
    showHeight();
    if (st.layers) layerReadout();
  });
// per copy: the whole stack moved to the copy's place on the plate (bed mm, y up)
async function layerPaths(pl) {
  layerExports++; // a newer layers run won't cancel the jobs this export is waiting on
  try {
    const L = await buildLayers();
    if (!L) return null;
    st.layers = L;
    return copyPaths(L, pl);
  } finally {
    layerExports--;
  }
}
function copyPaths(L, pl) {
  const feeds = new Map(); // each layer slowed to take the seconds per layer, worked out once per stack
  return pl.map((pos) => {
    const Q = pieceLayersOf(L, pos), // a text's pieces: the piece placed here
      S = Q.stack;
    if (!feeds.has(S)) feeds.set(S, stackFeeds(S).f);
    return {
      x: Float64Array.from(S.x, (v) => v + pos.x),
      y: Float64Array.from(S.y, (v) => v + pos.y),
      z: S.z,
      e: S.e,
      f: feeds.get(S),
      laps: S.laps,
    };
  });
}
// the layers printed at a placement: its piece's (a text printed as a piece per line, pieces.js), or the design's
const pieceLayersOf = (L, p) => (L.pieces && p && p.piece != null ? L.pieces[p.piece] || L : L);
// The whole print as the printer will make it: the G-code the export would write, read back (UNB.readGcode) into
// segments by kind (wall, fill, travel, purge, wipe), for the Whole plate views. Kept until something changes.
let printPathCache = null;
// (pl0: only these placements, e.g. one molecule's pieces)
function printPath(pl0) {
  const L = st.layers,
    lay = L && plateNow();
  if (!lay) return null;
  const pl = pl0 || placements(lay),
    g = gcodeSettings(),
    key = JSON.stringify([L.key, pl, g, layerTimeS(), CFG.printer.id]);
  if (printPathCache && printPathCache.key === key && printPathCache.L === L) return printPathCache.path;
  const path = UNB.readGcode(UNB.exportGcode(copyPaths(L, pl), g));
  let zTop = 0;
  for (let i = 2; i < path.seg.length; i += 3) zTop = Math.max(zTop, path.seg[i]);
  path.zTop = zTop;
  printPathCache = { key, L, path };
  return path;
}
baseUI();
showHeight();
for (const id of ["copies", "copyGap", "plateRot"])
  $(id).addEventListener("input", () => {
    cartridgeUI();
    readyUI();
  });
