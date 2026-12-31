// Unbroken · web app · agent.js
// window.unbroken: the app driven from outside, by an agent, a script or a test, the way a person drives it, without
// reaching into the app's own functions and fields. Every call works through the same controls a person uses (so the
// app reacts exactly as it would to a click), waits until the app is ready, and answers with plain data. AGENT.md lists
// the calls; docs/AGENT-PLAYBOOK.md says how an agent uses them. Loaded after main.js (which keeps body[data-state]).
// Plain script (not a module) so the app also works opened straight from disk.
//
// How every call answers (since v210):
// - calls run one at a time, in the order they were made: a second call waits for the first to finish;
// - every call is awaited (snapshot() too) and answers an object with ok: true, or ok: false and an error
//   ({ code, message }) when the app couldn't do it (a picture that won't load, a file with red lines);
// - a call made wrongly (an unknown setting, a value out of range, two sizes at once) throws an Error with a code,
//   before anything changes.
"use strict";

// a call made wrongly: thrown, with a code an agent can act on
function agentError(code, message) {
  const e = new Error(message);
  e.code = code;
  return e;
}
// the app couldn't do it: answered, not thrown
const agentFail = (code, message, more = {}) => ({ ok: false, error: { code, message }, ...more });
// The calls that changed the design, in order, with their exact arguments: kept with the design and every export
// (history.js designFile, export.js exportBundle), so what an agent did can be read back and the design made again
// with a change (replay). Reading calls (status, snapshot, parts …) aren't kept. A new picture starts it again.
// They belong to the design they made: a new picture or text (history.js sourceOf: what the design on screen started
// from), made by an agent or a person, starts them again, so they never land in another design's steps.
let agentCalls = [],
  agentCallsFor = null;
const agentSourceNow = () => (typeof hi !== "undefined" && hi >= 0 ? sourceOf(hist[hi]) : null);
const agentCallsNow = () => (agentCallsFor === agentSourceNow() ? structuredClone(agentCalls) : []);
function agentCallsFrom(list) {
  agentCalls = Array.isArray(list) ? structuredClone(list) : [];
  agentCallsFor = agentSourceNow();
}
function agentNote(call, ...args) {
  if (agentCallsFor !== agentSourceNow()) agentCallsFrom([]);
  agentCalls.push({ call, args: JSON.parse(JSON.stringify(args)) });
}
// one call at a time: each waits for the one before (a failed one doesn't stop the next)
let agentQueue = Promise.resolve();
function agentQueued(fn) {
  return function (...a) {
    const run = agentQueue.then(() => fn.apply(this, a));
    agentQueue = run.catch(() => {});
    return run;
  };
}

// a control set as a person would: its value, then the events its listeners wait for
function agentSet(id, v) {
  const el = $(id);
  if (!el) throw new Error(`no control #${id}`);
  if (el.type === "checkbox" || el.type === "radio") el.checked = !!v;
  else el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}
// a <select> by its value, or by part of an option's text ("18G", "0.84", "Dark")
function agentPick(id, v) {
  const o = agentOption(id, v);
  if (!o) throw agentError("bad-value", `#${id} has no option "${v}"`);
  agentSet(id, o.value);
}
const agentReady = (ms) => window.unbroken.whenReady(ms);

// Checks for set()'s values, made before anything changes: each answers null when the value will do, or what's wrong.
const agentNum =
  (id, scale = 1) =>
  (v) => {
    if (typeof v !== "number" || !Number.isFinite(v)) return "a number";
    const el = $(id);
    if (!el) return null;
    const lo = el.min !== "" ? +el.min / scale : -Infinity,
      hi = el.max !== "" ? +el.max / scale : Infinity;
    return v < lo - 1e-9 || v > hi + 1e-9
      ? `${Number.isFinite(lo) ? lo : "…"} … ${Number.isFinite(hi) ? hi : "…"}`
      : null;
  };
const agentPos = (v) => (typeof v === "number" && v > 0 && Number.isFinite(v) ? null : "a number of mm above 0");
const agentBool = (v) => (typeof v === "boolean" ? null : "true or false");
const agentText = (v) => (typeof v === "string" ? null : "text");
const agentOneOf =
  (...words) =>
  (v) =>
    typeof v === "string" && words.some((w) => new RegExp(w, "i").test(v)) ? null : `one of: ${words.join(", ")}`;
// a <select>'s option for a value: by its value, or by part of its text ("18G", "0.84", "Dark")
function agentOption(id, v) {
  const el = $(id),
    s = String(v).toLowerCase();
  return (
    [...el.options].find((o) => o.value === String(v)) ||
    [...el.options].find((o) => o.textContent.toLowerCase().includes(s)) ||
    null
  );
}
const agentPickable = (id) => (v) =>
  agentOption(id, v) ? null : `one of: ${[...$(id).options].map((o) => o.textContent.trim()).join(", ")}`;

// The settings unbroken.set() knows, in the order they're applied (what the design is before how it's traced, the
// size last, since the size follows the trace). Values are what a person would pick; numbers in mm where they're mm.
// Each: [name, apply, check, read]. check(v) is null when v will do; read() is what the app has after applying (to
// say when the app changed what was asked, as a person would see the box change).
const agentVal =
  (id, scale = 1) =>
  () =>
    +$(id).value / scale;
// the inputs: a picture, the text and what the features added
const artKinds = () => ["picture", "text", ...Object.keys(ART_KINDS)];
const AGENT_SETTINGS = [
  [
    "madeFor",
    (v) => agentSet(/plot/i.test(v) ? "artForPlot" : "artForPrint", true),
    (v) => (typeof v === "string" && /print|plot/i.test(v) ? null : '"printer" or "plotter"'),
  ],
  // (the one in use already: left alone, so a starting point that names it doesn't load it again)
  ["input", (v) => v !== st.art.kind && artUse(v), (v) => agentOneOf(...artKinds())(v)],
  ["text", (v) => agentSet("textIn", v), agentText],
  ["font", (v) => agentPick("font", v), agentPickable("font")],
  ["needle", (v) => agentPick("needle", v), agentPickable("needle")],
  ["chocolate", (v) => agentPick("chocolate", v), agentPickable("chocolate")],
  // every tracing setting back to the input's standard (trace.js), before any set with it
  ["tracing", () => traceReset(), agentOneOf("standard")],
  [
    "style",
    (v) => agentSet(/outline|edge/i.test(v) ? "modeOutline" : "modeCenter", true),
    agentOneOf("center", "outline", "edge"),
  ],
  // −60 … 60: higher takes in lighter parts
  ["threshold", (v) => agentSet("sens", v), agentNum("sens"), agentVal("sens")],
  ["smoothing", (v) => agentSet("blur", v), agentNum("blur"), agentVal("blur")], // the Smoothing slider, 0 … 30
  ["ignoreSpecks", (v) => agentSet("minLen", v), agentNum("minLen"), agentVal("minLen")], // 0 … 200
  ["fillNarrowGaps", (v) => agentSet("fillNarrow", v), agentBool], // an outline for a printer: narrow gaps filled
  ["dropFarAway", (v) => agentSet("far", v), agentNum("far"), agentVal("far")], // 0 … 40 (% of the picture)
  ["looseEnds", (v) => agentPick("loose", v), agentPickable("loose")],
  ["cornersMM", (v) => agentSet("corner", Math.round(+v * 10)), agentNum("corner", 10), agentVal("corner", 10)],
  ["crossings", (v) => agentPick("uncross", v), agentPickable("uncross")],
  ["allowOverlaps", (v) => agentSet("overlaps", v), agentBool],
  ["lineGapMM", (v) => agentSet("lineGapMM", v), agentNum("lineGapMM"), agentVal("lineGapMM")],
  // (the drawing's width, as it always was; the Width box shows the size as printed since v171)
  ["widthMM", (v) => (st.text ? scaleText(+v / st.outW) : setSize(+v, true)), agentPos, () => +st.outW.toFixed(1)],
  [
    "pieces",
    (v) => agentSet("picPieces", v === true || /piece/i.test(v) ? "pieces" : "one"),
    (v) => (typeof v === "boolean" || typeof v === "string" ? null : "true or false"),
  ],
  // pieces: split at gaps of (mm)
  ["splitMM", (v) => agentSet("picSplit", v), agentNum("picSplit"), agentVal("picSplit")],
  [
    "heightMM",
    (v) => {
      const W = st.bh ? (+v * st.bw) / st.bh : +v;
      if (st.text) scaleText(W / st.outW);
      else setSize(W, true);
    },
    agentPos,
    () => +(st.bw ? (st.outW * st.bh) / st.bw : 0).toFixed(1),
  ],
  ["letterHeightMM", (v) => agentSet("capH", v), agentPos, agentVal("capH")],
  [
    "fitInside",
    ([w, h]) => {
      $("fitW").value = w;
      $("fitH").value = h;
      $("fitBtn").click();
    },
    (v) => (Array.isArray(v) && v.length === 2 && v.every((x) => !agentPos(x)) ? null : "[width, height] in mm"),
    // (the print as printed, to say when it can't come down to the box: a text's smallest readable letters)
    () => (st.final ? [+printedW(st.outW).toFixed(1), +printedH(st.outW).toFixed(1)] : null),
  ],
  [
    "terms",
    (v) => (v === "auto" ? $("auto").click() : agentSet("terms", agentTermsSlider(+v))),
    (v) => (v === "auto" || (Number.isInteger(v) && v >= 2) ? null : 'a whole number from 2, or "auto"'),
    () => st.N,
  ],
  ["copies", (v) => agentSet("copies", v), agentNum("copies"), agentVal("copies")],
  ["fillPlate", (v) => agentSet("fillPlate", v), agentBool], // as many copies as fit the plate
  ["printHeightMM", (v) => agentSet("printHeightMM", v), agentNum("printHeightMM"), agentVal("printHeightMM")],
  // a base under the walls (Layers: Base)
  ["baseLayers", (v) => agentSet("baseLayers", v), agentNum("baseLayers"), agentVal("baseLayers")], // 0: none
  ["baseDensity", (v) => agentSet("baseDensity", v), agentNum("baseDensity"), agentVal("baseDensity")], // %, 0 … 125
  ["basePattern", (v) => agentPick("basePattern", v), agentPickable("basePattern")], // "lines" or "rings"
  ["baseCover", (v) => agentPick("baseCover", v), agentPickable("baseCover")], // "outline" or "inside"
  ["baseTurn", (v) => agentSet("baseTurn", v), agentNum("baseTurn"), agentVal("baseTurn")], // turn 90° every … layers
  // ties: struts across the gaps between parts, for a large print (Layers: Ties)
  ["ties", (v) => agentSet("ties", v), agentBool],
  ["tieMaxMM", (v) => agentSet("tieMax", v), agentNum("tieMax"), agentVal("tieMax")], // the longest tie, 2 … 20
  ["tieEveryMM", (v) => agentSet("tieEvery", v), agentNum("tieEvery"), agentVal("tieEvery")], // at least … apart
  ["tiesInsideLetters", (v) => agentSet("tieInside", v), agentBool], // across a letter's own notch or opening too
  ["tiesStandUp", (v) => agentSet("tieStand", v), agentBool], // a piece that stands up: ties row to row first
  ["name", (v) => agentSet("designName", v), agentText],
];
// the ways of setting the size: one at a time, or the last would quietly win
const AGENT_SIZES = ["widthMM", "heightMM", "fitInside", "letterHeightMM"];
// every setting set() knows: the core's, then the features' (addAgentSetting, state.js: a vase's after the line's), the
// name last (a feature's early setting, such as the molecule, comes right after the font: it's what the design is, so
// the trace and the size follow it)
const agentSettingsAll = () => {
  const core = AGENT_SETTINGS.filter(([n]) => n !== "name"),
    at = core.findIndex(([n]) => n === "needle"),
    when = (e) => AGENT_MORE.settings.filter((x) => ((x[4] && x[4].early) || false) === e),
    k = at + 2; // (the needle and the chocolate)
  return [
    ...core.slice(0, at),
    ...when(true),
    ...core.slice(at, k),
    ...when("needle"),
    ...core.slice(k),
    ...when(false),
    ...AGENT_SETTINGS.filter(([n]) => n === "name"),
  ];
};
// the Complexity slider's position for a term count (controls.js maps it back the same way)
const agentTermsSlider = (n) =>
  Math.max(0, Math.min(1000, Math.round((1000 * Math.log(Math.max(2, n) / 2)) / Math.log(st.Nmax / 2))));

// (the picture's parts: parts.js pictureParts)

// The printed line seen from above, drawn at a fixed scale (pxPerMM), as a PNG data URL: what a person would see if
// the print were laid on paper. A text printed as a piece per line shows its pieces as laid out. For option sheets:
// two snapshots at the same pxPerMM compare sizes truly.
function agentSnapshot(o = {}) {
  if (isModel() || o.view === "3d") return agentSnapshot3D(o);
  const ppm = +o.pxPerMM || 8,
    margin = (o.marginMM ?? 2) * ppm,
    lw = lineWidthMM() * ppm,
    lines = [];
  const lay = plateNow();
  if (lay && lay.pieces) {
    const set = lay.placed.slice(0, lay.pieces.length);
    for (const p of set) {
      const q = lay.pieces[p.piece].local;
      lines.push({ x: Array.from(q.x, (v) => v + p.x), y: Array.from(q.y, (v) => v + p.y) });
    }
  } else {
    const d = designMM();
    if (!d) return agentFail("nothing-traced", "nothing traced yet");
    const f = st.final,
      x = [],
      y = [];
    for (let i = 0; i < f.re.length; i++) {
      x.push((f.re[i] - d.b.x0) * d.k);
      y.push((d.b.y1 - f.im[i]) * d.k);
    }
    lines.push({ x, y, closed: !st.open });
  }
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const L of lines)
    for (let i = 0; i < L.x.length; i++) {
      x0 = Math.min(x0, L.x[i]);
      x1 = Math.max(x1, L.x[i]);
      y0 = Math.min(y0, L.y[i]);
      y1 = Math.max(y1, L.y[i]);
    }
  const c = document.createElement("canvas");
  c.width = Math.ceil((x1 - x0) * ppm + lw + 2 * margin);
  c.height = Math.ceil((y1 - y0) * ppm + lw + 2 * margin);
  const g = c.getContext("2d");
  g.fillStyle = o.background || "#f6f4f0";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = o.color || "#5b3a29";
  g.lineWidth = lw;
  g.lineJoin = g.lineCap = "round";
  const X = (v) => margin + lw / 2 + (v - x0) * ppm,
    Y = (v) => margin + lw / 2 + (y1 - v) * ppm; // y up in mm, down on the canvas
  for (const L of lines) {
    g.beginPath();
    L.x.forEach((v, i) => (i ? g.lineTo(X(v), Y(L.y[i])) : g.moveTo(X(v), Y(L.y[i]))));
    if (L.closed) g.closePath();
    g.stroke();
  }
  return {
    ok: true,
    png: c.toDataURL("image/png"),
    widthMM: +(x1 - x0 + lineWidthMM()).toFixed(1),
    heightMM: +(y1 - y0 + lineWidthMM()).toFixed(1),
    pxPerMM: ppm,
  };
}

// A 3D shape (or a flat print with view: "3d") seen as the Print step's 3D layers view shows it: solid, as printed,
// each line a lit bead of chocolate. Not to a fixed scale like a line's snapshot: the view fits the shape, so compare
// shapes by the sizes given with it. The view, its angle and the step are put back afterwards, whatever happens.
async function agentSnapshot3D(o = {}) {
  const was = $("viewChoc").checked ? null : document.querySelector('input[name="view"]:checked'),
    keep = {
      az: stackTurn.az,
      el: stackTurn.el,
      above: $("pvAbove").checked,
      solid: $("pvSolid").checked,
      plate: wholePlate,
    };
  try {
    // one copy, facing front, whatever way the plate packs the copies (zoom.js wholePlate: One copy / Whole plate), so
    // every option on a sheet faces the same way
    wholePlate = false;
    setStage("layers");
    await agentReady();
    // (the solid beads come once the layers are built: agentReady waits for the layers job, this for its result)
    for (let i = 0; i < 600 && !st.layers; i++) await new Promise((r) => setTimeout(r, 100));
    if (!st.layers) return agentFail("no-layers", "the layers couldn't be built");
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // the angle: turn (degrees about the vertical) and tilt (0 side on, 90 straight down). A flat print (a picture or
    // text in layers) starts at a slight angle, so its depth shows (Nicolaas, 1 December 2026: 65°, kept 20 December);
    // one 15 mm or taller (a cake topper, as it will stand on the cake) lower, from the side and a little above (25°),
    // so its height reads; a 3D shape at the view's own.
    const flat = !isModel(),
      tall = flat && (+$("printHeightMM").value || 0) >= 15,
      deg = Math.PI / 180;
    // (the copy shown keeps the turn the plate packs it at, lay.angle: 180° when the copies fit best upside down;
    // turning the view by it faces the print's front, the way it reads from above. turn is from there.)
    const lay = flat ? plateNow() : null,
      packed = lay && lay.angle ? -lay.angle * deg : 0;
    stackTurn.az = flat
      ? (o.turn != null ? +o.turn * deg : 0) + packed
      : o.turn != null
        ? +o.turn * deg
        : STACK_TURN0.az;
    stackTurn.el =
      o.tilt != null ? Math.max(0, Math.min(90, +o.tilt)) * deg : tall ? 25 * deg : flat ? 65 * deg : STACK_TURN0.el;
    $("pvAbove").checked = o.tilt >= 90;
    $("pvSolid").checked = true;
    drawStack();
    const c = $("stackView"), // (the 3D layers view's own canvas, over the line's)
      s =
        st.model && st.model.om
          ? st.model.om.size
          : st.final
            ? [printedW(st.outW), printedH(st.outW), +$("printHeightMM").value || 0]
            : null;
    // (on a plain ground: the view's own is see-through)
    const g = document.createElement("canvas");
    g.width = c.width;
    g.height = c.height;
    const x = g.getContext("2d");
    x.fillStyle = o.background || "#f6f4f0";
    x.fillRect(0, 0, g.width, g.height);
    x.drawImage(c, 0, 0);
    return {
      ok: true,
      png: g.toDataURL("image/png"),
      view: "3d",
      sizeMM: s ? s.map((v) => +v.toFixed(1)) : null, // width, depth, height
    };
  } finally {
    wholePlate = keep.plate;
    Object.assign(stackTurn, { az: keep.az, el: keep.el });
    $("pvAbove").checked = keep.above;
    $("pvSolid").checked = keep.solid;
    drawStack();
    if (o.back !== false && was) {
      was.checked = true;
      was.dispatchEvent(new Event("change", { bubbles: true }));
    }
  }
}
// an STL's (or any model's no feature describes): its name and size
const agentModelStatus = () =>
  st.model
    ? {
        kind: "model",
        name: st.model.name || null,
        sizeMM: st.model.om ? st.model.om.size.map((v) => +v.toFixed(1)) : null,
      }
    : null;
// the Print step's layers as numbers (layers.js keeps them with the readout), with the readout's own words
// (null while the layers on hand are for an older design: off the Print step they're built only when shown, so after
// a change they'd describe the print as it was; view("layers") or export() builds them)
const agentLayersStale = () => typeof layerSig !== "undefined" && layerSig !== layerSigNow();
function agentLayers() {
  if (!st.layers || artForPlot() || agentLayersStale()) return null;
  const F = layerFacts,
    c = typeof cartridgeUse === "function" ? cartridgeUse() : null;
  return {
    ...(F || {}),
    // one copy: a set of pieces counts as one (the plate holds copies × pieces)
    chocolateML: c ? +(c.pieces ? (c.total - c.purge) / Math.max(1, +$("copies").value || 1) : c.per).toFixed(1) : null,
    withPurgeML: c ? +c.total.toFixed(1) : null, // everything on the plate, with the purge line
    text: $("layerInfo").textContent.trim() || null,
  };
}

// Export a file: "gcode" (the Print step's G-code, zipped), "dxf" (DXF for choc OS) or "svg" (the pen plotter's page).
// download: false gives the file's contents instead of saving it (G-code as text). A ready list with a red line isn't
// exported: an agent never exports past one (docs/RULES.md, Nicolaas 20 December 2026). It fixes it, or tells the
// person why it can't; a person can still export past it on the screen (Export G-code asks for a second click).
async function agentExport(kind = "gcode", o = {}) {
  const fmtName = { gcode: "gcode", dxf: "chocdxf", svg: "svg" }[kind];
  if (!fmtName) throw agentError("bad-value", `export: "${kind}" isn't gcode, dxf or svg`);
  if (o.anyway)
    throw agentError(
      "not-allowed",
      "export: an agent doesn't export past a red line (docs/RULES.md); fix it, or tell the person why it can't be"
    );
  if (fmtName !== "svg" && !layersWanted()) setStage("plate"); // the G-code needs the layers
  await agentReady();
  if (fmtName === "gcode") {
    const bad = readyUI().filter((r) => r.lvl === "bad");
    if (bad.length)
      return agentFail("not-ready", `the ready list has ${bad.length} red line${bad.length > 1 ? "s" : ""}`, {
        notReady: bad.map((r) => ({ code: r.code || null, text: r.text, data: r.data || null })),
      });
  }
  if (o.download === false) {
    let f;
    try {
      f = await buildFile(fmtName);
    } catch (e) {
      return agentFail(
        e === CANCELLED ? "cancelled" : "export-failed",
        e === CANCELLED ? "a newer change cancelled it" : (e && e.message) || "the file couldn't be made"
      );
    }
    // the zip a person would get (export.js exportBundle): the file(s), the design, the original, the steps; the
    // original picture as a data URL
    const B = exportBundle(f, readyItems(), fmtName),
      bundle = {
        name: B.name,
        files: B.files.map((x) => (x.data ? { name: x.name, dataURL: x.dataURL } : x)),
      };
    // a picture in pieces: a file each
    if (f.files) return { ok: true, name: f.name, info: f.info, files: f.files, bundle };
    return {
      ok: true,
      name: f.text ? f.inner : f.name,
      info: f.info,
      text: f.text || (typeof f.data === "string" ? f.data : null),
      bundle,
    };
  }
  const msg = fmtName === "svg" ? $("exportMsg") : $("gcodeMsg");
  await exportAs(fmtName, msg);
  const t = (msg.textContent || "").trim();
  return /^Exported/.test(t) ? { ok: true, message: t } : agentFail("export-failed", t || "nothing was exported");
}

// set(): every name and value checked first, so a mistake changes nothing; then applied in order, each settled
// before the next; then what the app made of them: adjusted lists each value the app changed from what was asked
// (a letter height raised to the smallest readable, a size grown to fit the line's spacing …)
async function agentSetAll(s = {}) {
  if (!s || typeof s !== "object" || Array.isArray(s)) throw agentError("bad-value", "set({ name: value, … })");
  const all = agentSettingsAll(),
    names = Object.keys(s),
    unknown = names.filter((k) => !all.some(([n]) => n === k));
  if (unknown.length)
    throw agentError("unknown-setting", `unknown setting${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}`);
  const sizes = names.filter((k) => AGENT_SIZES.includes(k));
  if (sizes.length > 1)
    throw agentError("conflict", `${sizes.join(" and ")} both set the size: give one (the other follows)`);
  const bad = [];
  for (const [n, , check] of all)
    if (n in s && check) {
      const why = check(s[n]);
      if (why) bad.push(`${n}: ${JSON.stringify(s[n])} (wants ${why})`);
    }
  if (bad.length) throw agentError("bad-value", bad.join("; "));
  const adjusted = [];
  for (const [n, fn, , read] of all)
    if (n in s) {
      try {
        await fn(s[n]);
      } catch (e) {
        // (a feature's own refusal, such as a texture it doesn't have: the settings before it in this call stay)
        throw e && e.code ? e : agentError("bad-value", `${n}: ${(e && e.message) || e}`);
      }
      ask("runNow"); // a change held for a press (features/live) is run: an agent's settings are meant to apply
      await agentReady(); // each step settled before the next (a new input, a new trace, a new size)
      if (read && Array.isArray(s[n])) {
        // a box asked for (fitInside): adjusted when the print doesn't come down inside it, either way round
        const got = read(),
          [a, b] = [Math.max(...s[n]), Math.min(...s[n])];
        if (got && (Math.max(...got) > a + 0.5 || Math.min(...got) > b + 0.5))
          adjusted.push({ name: n, asked: s[n], got });
      } else if (read && typeof s[n] === "number") {
        const got = read();
        if (Number.isFinite(got) && Math.abs(got - s[n]) > Math.max(0.05, Math.abs(s[n]) * 0.002))
          adjusted.push({ name: n, asked: s[n], got: +got.toFixed(2) });
      }
    }
  const status = await agentReady();
  return { ...status, adjusted };
}

// where an agent starts (llms.txt, written by source/tools/manual.js): the playbook, the calls, the manual
const AGENT_GUIDE = {
  start: "llms.txt",
  rules: "manual/RULES.md", // docs/RULES.md: the one place for the rules and guidelines
  playbook: "manual/AGENT-PLAYBOOK.md",
  calls: "manual/AGENT.md",
  manual: "manual/MANUAL.md",
  note: "Read the rules, then the playbook, before making anything for a person. Never send a file to a printer: export it for them to check.",
};
window.unbroken = {
  // where to read how to use the app: links beside this page (the playbook first)
  guide() {
    const abs = (f) => new URL(f, location.href).href;
    return { ...Object.fromEntries(Object.entries(AGENT_GUIDE).map(([k, v]) => [k, k === "note" ? v : abs(v)])) };
  },
  // what's on screen, as data (not queued: it only reads)
  status() {
    const e = st.err,
      sc = st.final ? scale() : 0,
      lifted = answer("lineLifts"),
      ready = st.final || isModel() ? readyItems() : [];
    return {
      ok: true,
      guide: "window.unbroken.guide(): the agent playbook and calls",
      state: document.body.dataset.state,
      waiting: +(document.body.dataset.waiting || 0), // changes held for ▶ Update (Live off)
      version: $("appVersion").textContent,
      madeFor: artForPlot() ? "pen plotter" : "printer",
      input: st.art ? st.art.kind : null,
      source: st.srcLabel || null,
      selection: st.sel ? true : false,
      name: $("designName").value.trim() || null,
      trace: st.final
        ? {
            style: $("modeOutline").checked ? "outline" : "centerline",
            changed: traceChanged(), // the tracing settings that aren't the input's standard (trace.js)
            terms: st.N,
            errorMM: e ? +(e.score * sc).toFixed(3) : null,
            connectors: Math.max(0, (st.connRuns || 0) - (lifted ? lifted.n : 0)),
            threshold: +$("sens").value,
            smoothing: $("blurVal").textContent,
            smoothingSlider: +$("blur").value,
          }
        : null,
      size: st.final
        ? {
            widthMM: +st.outW.toFixed(1),
            heightMM: +(st.bw ? (st.outW * st.bh) / st.bw : 0).toFixed(1),
            asPrintedMM: [+printedW(st.outW).toFixed(1), +printedH(st.outW).toFixed(1)],
            pickedByApp: sizePicked && Math.abs(sizePicked.widthMM - st.outW) < 0.2 ? sizePicked : null,
          }
        : null,
      // which box it fits (features/boxes, the boxes in settings.js), or null with the feature off
      box: answer("boxFit"),
      line: {
        widthMM: lineWidthMM(),
        spacingMM: st.spacing,
        needle: $("needle").selectedOptions[0]?.textContent.trim() || null,
      },
      pieces:
        heard("piecesOn") && answer("piecesOn") && st.pieces
          ? st.pieces.list.map((D) => ({
              name: D.name,
              widthMM: +(D.outW || 0).toFixed(1),
              terms: D.N,
              open: D.open,
            }))
          : null,
      // the print's layers, as last built (the Print step), and what changed the walls' line (ties)
      layers: agentLayers(),
      ties:
        st.layers && st.layers.wallChange && !agentLayersStale()
          ? {
              count: st.layers.wallChange.count,
              addedMMPerLayer: Math.round(st.layers.wallChange.addedMM),
              leftOut: (st.layers.wallChange.skipped || []).length,
            }
          : null,
      // a 3D shape (a vase, a morph, a relief, an STL): what it is and its size, from the feature that made it
      shape: isModel() ? answer("agentStatus") || agentModelStatus() : null,
      // each line with its code (READY_CHECKS, state.js; the manual's table of checks) and its numbers: read the code,
      // not the words, which may change
      ready: ready.map((r) => ({ level: r.lvl, code: r.code || null, text: r.text, data: r.data || null })),
      // what a feature adds of its own (on("agentStatusMore"): a text's pieces say how its lines print)
      ...Object.assign({}, ...ask("agentStatusMore").filter(Boolean)),
      // the last file exported for the design on screen: G-code or DXF (Print), or the plotter's SVG
      lastExport: ($("gcodeMsg").textContent || "").trim() || ($("exportMsg").textContent || "").trim() || null,
    };
  },
  // resolves with status() once the app is ready (or empty); rejects after ms (not queued: the calls use it)
  whenReady(ms = 120000) {
    const t0 = Date.now();
    return new Promise((res, rej) => {
      const go = () =>
        ["ready", "empty"].includes(document.body.dataset.state)
          ? res(window.unbroken.status())
          : Date.now() - t0 > ms
            ? rej(agentError("timeout", "still working after " + ms + " ms"))
            : setTimeout(go, 150);
      setTimeout(go, 300);
    });
  },
  // a picture from a link (the site must let other pages load it)
  open: agentQueued(async (url) => {
    if (typeof url !== "string" || !/^(https?:|data:|blob:)/i.test(url))
      throw agentError("bad-value", "open(url): an https:// link to a picture, or a data: picture");
    const ok = await loadURL(url);
    if (ok) agentCallsFrom([{ call: "open", args: [url] }]); // (a new picture: a new design)
    return ok ? agentReady() : agentFail("open-failed", $("chip").textContent.trim() || "the picture didn't load");
  }),
  // settings by name (AGENT.md lists them), checked first, applied in a sensible order, then waits for the app
  set: agentQueued(async (s) => {
    const r = await agentSetAll(s);
    agentNote("set", s);
    return r;
  }),
  // trace only part of the picture: [x0, y0, x1, y1] as fractions of it (parts() gives boxes like that), or null for
  // the whole picture
  select: agentQueued(async (box) => {
    if (box && (!Array.isArray(box) || box.length !== 4 || box.some((v) => !(v >= 0 && v <= 1))))
      throw agentError("bad-value", "select: a box is [x0, y0, x1, y1], each 0 … 1");
    agentNote("select", box || null);
    applySel(
      box
        ? [
            [box[0], box[1]],
            [box[2], box[1]],
            [box[2], box[3]],
            [box[0], box[3]],
          ]
        : null
    );
    return agentReady();
  }),
  parts: agentQueued(async (o) => {
    await agentReady();
    return pictureParts(o);
  }),
  // Optimize tracing; keep: false puts the settings back after seeing what it would change
  optimize: agentQueued(async (o = {}) => {
    if (!heard("optimize")) return agentFail("off", "Optimize tracing is switched off");
    await agentReady();
    const r = await answer("optimize", o);
    if (r && r.kept) agentNote("optimize", o);
    return { ...r, status: await agentReady() };
  }),
  export: agentQueued((kind, o) => agentExport(kind, o)),
  // the design as data: the same as File → Save design's file (keep it to come back to an option)
  save: agentQueued(async () => {
    await agentReady();
    return designFile();
  }),
  // a design from save() (or a .unbroken.json file's contents) back on screen; one undoable step, as Open design
  load: agentQueued(async (file) => {
    let data = file;
    if (typeof file === "string")
      try {
        data = JSON.parse(file);
      } catch {
        throw agentError("bad-value", "load: the design isn't JSON");
      }
    const ok = await openDesignData(data, "the design");
    if (!ok) return agentFail("load-failed", ($("toast") && $("toast").textContent) || "the design didn't open");
    return agentReady();
  }),
  // An option sheet (docs/RULES.md: compare like with like): several saved options on one picture, for the owners to
  // choose from. Each option: its name, from above (every option at one scale) and at an angle (as snapshot({ view:
  // "3d" }) shows it), its size and the box it fits, its time and chocolate (one copy), and the ready list's notes.
  // options: [{ design (from save()), label }] or designs. The design on screen is put back after. Answers { ok, png,
  // options: [{ label, sizeMM, box, minutes, chocolateML, notes }] }.
  compare: agentQueued(async (options = []) => {
    if (!Array.isArray(options) || !options.length)
      throw agentError("bad-value", "compare([{ design, label }, …]): the saved options");
    const list = options.map((x, i) => (x && x.design ? x : { design: x, label: null })),
      back = designFile(),
      rows = [];
    try {
      for (const [i, x] of list.entries()) {
        const d = typeof x.design === "string" ? JSON.parse(x.design) : x.design;
        if (!(await openDesignData(d, "the option")))
          throw agentError("bad-value", `compare: option ${i + 1} isn't a design from save()`);
        setStage("layers");
        const s = await agentReady(),
          above = await agentSnapshot({ pxPerMM: 8 }),
          angle = await agentSnapshot3D({}),
          L = s.layers;
        rows.push({
          label: x.label || s.name || `option ${i + 1}`,
          sizeMM: angle.sizeMM || (s.size && s.size.asPrintedMM) || null,
          box: s.box ? (s.box.fits ? s.box.box.name : "over every box") : null,
          minutes: L ? L.minutes : null,
          chocolateML: L ? L.chocolateML : null,
          notes: s.ready.filter((r) => r.level !== "ok").map((r) => (r.level === "bad" ? "RED: " : "") + r.text),
          above: above.ok ? above : null,
          angle: angle.ok ? angle : null,
        });
      }
    } finally {
      if (back) await openDesignData(back, "the design", { asIs: true });
      await agentReady();
    }
    // the sheet: a row per option, the words on the left, from above (one scale for all) and at an angle
    const img = (u) =>
      new Promise((res) => {
        const im = new Image();
        im.onload = () => res(im);
        im.onerror = () => res(null);
        im.src = u;
      });
    for (const r of rows) {
      r.aboveImg = r.above && (await img(r.above.png));
      r.angleImg = r.angle && (await img(r.angle.png));
    }
    const RH = 300,
      TW = 380,
      PW = 420,
      maxW = Math.max(1, ...rows.map((r) => (r.aboveImg ? r.aboveImg.width : 1))),
      maxH = Math.max(1, ...rows.map((r) => (r.aboveImg ? r.aboveImg.height : 1))),
      k = Math.min((PW - 20) / maxW, (RH - 20) / maxH), // (one scale for every option from above)
      c = document.createElement("canvas");
    c.width = TW + 2 * PW;
    c.height = RH * rows.length;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff";
    g.fillRect(0, 0, c.width, c.height);
    const fit = (im, x, y, w, h) => {
      const q = Math.min(w / im.width, h / im.height);
      g.drawImage(im, x + (w - im.width * q) / 2, y + (h - im.height * q) / 2, im.width * q, im.height * q);
    };
    rows.forEach((r, i) => {
      const y = i * RH;
      if (i) {
        g.fillStyle = "#e4ded5";
        g.fillRect(0, y, c.width, 1);
      }
      g.fillStyle = "#2b1d16";
      g.font = "bold 18px sans-serif";
      g.fillText(r.label, 16, y + 32);
      g.font = "14px sans-serif";
      const lines = [
        r.sizeMM ? `${r.sizeMM.map((v) => fmt(v, 0)).join(" × ")} mm` : "",
        r.box ? (r.box === "over every box" ? "over the box: needs extra handling" : `fits the ${r.box}`) : "",
        r.minutes != null ? `${fmt(r.minutes, 0)} min · ${fmt(r.chocolateML, 1)} ml a copy` : "",
      ].filter(Boolean);
      lines.forEach((t, j) => g.fillText(t, 16, y + 60 + 20 * j));
      g.font = "13px sans-serif";
      g.fillStyle = "#8a4b1c";
      let ty = y + 60 + 20 * lines.length + 10;
      for (const n of r.notes.slice(0, 6)) {
        const words = n.split(" ");
        let line = "· ";
        for (const w of words) {
          if (g.measureText(line + w).width > TW - 32) {
            g.fillText(line, 16, ty);
            ty += 17;
            line = "  ";
          }
          line += w + " ";
        }
        g.fillText(line, 16, ty);
        ty += 19;
        if (ty > y + RH - 12) break;
      }
      if (r.aboveImg) {
        const w = r.aboveImg.width * k,
          h = r.aboveImg.height * k;
        g.drawImage(r.aboveImg, TW + (PW - w) / 2, y + (RH - h) / 2, w, h);
      }
      if (r.angleImg) fit(r.angleImg, TW + PW + 10, y + 10, PW - 20, RH - 20);
    });
    return {
      ok: true,
      png: c.toDataURL("image/png"),
      options: rows.map((r) => ({
        label: r.label,
        sizeMM: r.sizeMM,
        box: r.box,
        minutes: r.minutes,
        chocolateML: r.chocolateML,
        notes: r.notes,
      })),
    };
  }),
  // A kind of piece's starting point (settings.js starts; docs/RULES.md, Recommendations): its settings applied (a 3D
  // shape made first when it is one), then more if given, as set() takes them. Answers status() with adjusted and
  // start: { id, name, start (what to aim for, the size included: the size is left to the agent), why }.
  start: agentQueued(async (kind, more = {}) => {
    const all = CFG.starts || [],
      S = all.find((x) => x.id === kind);
    if (!S)
      throw agentError(
        "bad-value",
        `start: "${kind}" isn't a starting point (one of: ${all.map((x) => x.id).join(", ")})`
      );
    if (S.make) {
      const m = await AGENT_MORE.calls.make(S.make);
      if (m && m.ok === false) return m;
    }
    const r = await agentSetAll({ ...S.settings, ...more });
    agentNote("start", kind, more);
    return { ...r, start: { id: S.id, name: S.name, start: S.start, why: S.why || "" } };
  }),
  // A design made again with a change: the saved design (from save(), or the .unbroken.json in an export's zip) back
  // on screen, then the change set, as set() takes it: replay(design, { needle: "1.19" }). It starts from the design's
  // own settings rather than re-running each step, so it comes out the same as the design did, with only the change.
  replay: agentQueued(async (file, changes = {}) => {
    let data = file;
    if (typeof file === "string")
      try {
        data = JSON.parse(file);
      } catch {
        throw agentError("bad-value", "replay: the design isn't JSON");
      }
    if (!data || typeof data !== "object")
      throw agentError("bad-value", "replay(design, changes): a design from save()");
    const ok = await openDesignData(data, "the design");
    if (!ok) return agentFail("load-failed", ($("toast") && $("toast").textContent) || "the design didn't open");
    await agentReady();
    agentNote("replay", changes);
    return Object.keys(changes).length ? agentSetAll(changes) : agentReady();
  }),
  // the print as a picture: from above at a fixed scale, or { view: "3d" } solid at an angle (always awaited)
  snapshot: agentQueued(async (o = {}) => {
    await agentReady();
    return agentSnapshot(o);
  }),
  // which view the Print step shows: "line", "plate", "layers" (or "page" for the plotter)
  view: agentQueued(async (v) => {
    setStage(v);
    return agentReady();
  }),
};
// the features' own calls (addAgentCall, state.js): make() from the 3D menu, …, queued like the rest
for (const [n, fn] of Object.entries(AGENT_MORE.calls))
  window.unbroken[n] = agentQueued(async (...a) => {
    const r = await fn(...a);
    agentNote(n, ...a);
    return r;
  });
// (an agent driving the page in a browser often reads the console: say where the guide is)
console.info("Unbroken: AI agents, start with window.unbroken.guide() (llms.txt: the agent playbook and the calls).");
