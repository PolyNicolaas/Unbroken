// Unbroken · web app · spike.js
// The Spike card (Layers, a printer): a filled chocolate spike under the middle of a piece, printed flat with it, to
// stand it up in a cupcake (Nicolaas, 1 January 2027). The engine's UNB.spike joins it into each layer's line, so the
// print stays one line; the traced line, the Line step's drawing and the size of the design are left as they are. The
// plate, the box check and the pictures of the print take it in (views.js printLine).
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

const spikeOn = () => $("spike").checked && !artForPlot() && !isModel();
// a design or a piece that gets one: not a molecule's separate pieces, whose labels sit in their places round the bonds
const spikeFor = (D) => spikeOn() && !!D && !!D.final && !(D !== st && answer("piecesOn") && moleculeApart());
const moleculeApart = () => !st.text && !!st.art && st.art.kind === "molecule";

// the spike as set; how thick it is: its share of the print's height, in whole layers (at least one)
function spikeSettings(S) {
  const L = S || layerSettings();
  return {
    kind: $("spikeStraight").checked ? "straight" : "sharp",
    long: +$("spikeLong").value,
    wide: +$("spikeWide").value,
    thick: Math.max(1, Math.round(((L.N + L.M) * +$("spikeUp").value) / 100)) * L.h,
    solid: $("spikeSolid").checked,
    shift: +$("spikeShift").value,
    flare: $("spikeFlare").checked,
    root: $("spikeFlare").checked ? 0 : +$("spikeRoot").value,
    bead: lineWidthMM(),
  };
}

// a line (px, the trace's frame) with its spike, up mm above the plate. The last few are kept: layers that share a
// shape (every layer of a straight spike) get the same object back, so the layers turn it to mm once.
const spikeMade = new WeakMap(), // line → Map(settings → { final, spike })
  spikePlaces = new WeakMap(); // a design's own line → Map(width, shift, flare → its place): one for every layer
function spikeLine(f, D, up, o) {
  const k = D.outW / D.bw;
  if (!(k > 0)) return null;
  const key = JSON.stringify([{ ...o, thick: o.kind === "sharp" ? o.thick : 0 }, k, D.spacing, UNB.spikeBack(o, up)]);
  let m = spikeMade.get(f);
  if (!m) spikeMade.set(f, (m = new Map()));
  if (m.has(key)) return m.get(key);
  // the place, from the design's own line (not a filled layer's), so every layer's spike stands on the one below
  const mm = (a) => Float64Array.from(a, (v) => v * k),
    pk = JSON.stringify([o.wide, o.bead, o.shift, o.flare, k]);
  let P = spikePlaces.get(D.final);
  if (!P) spikePlaces.set(D.final, (P = new Map()));
  if (!P.has(pk))
    P.set(
      pk,
      UNB.spikePlace(mm(D.final.re), mm(D.final.im), !D.open, UNB.spikeWidth(o.wide, o.bead), o.shift, !o.flare)
    );
  const r = UNB.spike(mm(f.re), mm(f.im), !D.open, { ...o, spacing: D.spacing, up, place: P.get(pk) }),
    px = (a) => Float64Array.from(a, (v) => v / k),
    out = { final: r.ok ? { re: px(r.x), im: px(r.y) } : f, spike: r, k };
  m.set(key, out);
  if (m.size > 200) m.delete(m.keys().next().value); // (a tall sharpened spike: a shape a layer)
  return out;
}
// the design's first layer with its spike, or null
const spikeFirst = (D) => (spikeFor(D) ? spikeLine(D.final, D, 0, spikeSettings()) : null);

on("printLine", (D) => (spikeFirst(D) || {}).final || null); // views.js: the plate, the box, the pictures
on("printLineKey", () => (spikeOn() ? ["spike", spikeSettings()] : null));
on("layersKey", () => (spikeOn() ? ["spike", spikeSettings()] : null));
on("piecesPacked", () => spikeOn()); // pieces.js: a text's lines each need room for theirs
on("layerLine", (f, D, i, S) => {
  const o = spikeSettings(S);
  if (!spikeFor(D) || !UNB.spikeAt(o, i * S.h)) return null;
  return spikeLine(f, D, i * S.h, o).final;
});

// ---------- the Line view: the spike's outline under the drawing ----------
const spikeShown = () => (answer("piecesOn") ? null : spikeFirst(st)); // (pieces: each has its own, on the plate)
on("lineRoom", () => {
  const s = spikeShown();
  if (!s || !s.spike.outline) return null;
  const b = UNB._u.bbox(
      s.spike.outline.map((p) => p[0] / s.k),
      s.spike.outline.map((p) => p[1] / s.k)
    ),
    p = lineWidthMM() / s.k;
  return { x0: b.x0 - p, y0: b.y0 - p, x1: b.x1 + p, y1: b.y1 + p };
});
on("lineUnder", ({ g, k, ox, oy }) => {
  const s = spikeShown();
  if (!s || !s.spike.outline) return;
  g.save();
  g.beginPath();
  s.spike.outline.forEach((p, i) => g[i ? "lineTo" : "moveTo"](ox + (p[0] / s.k) * k, oy + (p[1] / s.k) * k));
  g.closePath();
  g.globalAlpha = 0.35;
  g.fillStyle = g.strokeStyle = css("--choc");
  g.lineJoin = "round";
  g.lineWidth = (lineWidthMM() / s.k) * k;
  g.stroke();
  if ($("spikeSolid").checked) g.fill();
  g.restore();
});

// ---------- the card ----------
// what's wrong with the spike of the print, or null: { why } when it can't be joined, { thin } when it's likely to snap
const SPIKE_THIN = 3; // mm, width or thickness: under this it's said to be thin (no print has measured it yet)
function spikeFault() {
  if (!spikeOn()) return null;
  const P = st.pieces && answer("piecesOn") ? st.pieces.list : [st];
  for (const D of P) {
    const s = spikeFirst(D);
    if (s && !s.spike.ok) return { why: s.spike.why, name: D.name || null };
  }
  const o = spikeSettings();
  const W = UNB.spikeWidth(o.wide, o.bead),
    thin = Math.min(W, o.thick);
  return thin < SPIKE_THIN - 1e-6 ? { thin, way: W < o.thick ? "wide" : "thick" } : null;
}
function spikeUI() {
  const on_ = $("spike").checked,
    mm = (v) => `${fmt(v, v % 1 ? 1 : 0)} mm`,
    o = spikeSettings(),
    W = UNB.spikeWidth(o.wide, o.bead),
    x = +$("spikeShift").value;
  for (const el of document.querySelectorAll("[data-spike]")) el.hidden = !on_;
  $("spikeLongVal").textContent = mm(o.long);
  // (as it prints: whole line pairs)
  $("spikeWideVal").textContent = `${Math.round(W / o.bead)} lines · ${fmt(W, 1)} mm`;
  $("spikeUpVal").textContent = `${$("spikeUp").value}% · ${fmt(o.thick, 1)} mm`;
  $("spikeRootRow").hidden = !on_ || $("spikeFlare").checked;
  $("spikeRootVal").textContent = +$("spikeRoot").value ? mm(+$("spikeRoot").value) : "none";
  $("spikeShiftVal").textContent = x ? `${fmt(Math.abs(x), 1)} mm ${x < 0 ? "left" : "right"}` : "middle";
  $("spikeVal").textContent = !on_
    ? "off"
    : !spikeOn()
      ? "not for this print"
      : `${$("spikeStraight").checked ? "straight" : "sharpened"} · ${fmt(o.long, 0)} mm`;
  if (!spikeOn() || !st.final) return void ($("spikeInfo").textContent = "");
  const bad = spikeFault(),
    s = answer("piecesOn") ? null : printedSize();
  $("spikeInfo").className = bad ? "hint warn" : "hint";
  $("spikeInfo").textContent =
    bad && bad.why
      ? "The spike can't be joined to the piece here. Move it left or right, or change its width."
      : (s ? `With the spike: ${fmt(s[0], 1)} × ${fmt(s[1], 1)} mm.` : "A spike on each piece.") +
        (bad
          ? ` ${fmt(bad.thin, 1)} mm ${bad.way} is thin for a spike: ${bad.way === "wide" ? "make it wider" : "take it further up the wall, or make the print taller"}.`
          : "");
}
const spikeIds = [
  "spike",
  "spikeStraight",
  "spikeSharp",
  "spikeLong",
  "spikeWide",
  "spikeUp",
  "spikeShift",
  "spikeSolid",
  "spikeFlare",
  "spikeRoot",
];
for (const id of spikeIds) {
  const pick = $(id).type !== "range";
  $(id).addEventListener(pick ? "change" : "input", () => {
    spikeUI();
    ask("plateUI"); // (pieces.js: packed with a spike, in place without)
    drawPlate();
    drawMini();
    render();
    readyUI();
    layersSoon(pick ? 0 : 250);
  });
}
addSaved(...spikeIds);
on("designUI", spikeUI); // a design restored
on("layersReady", spikeUI);
onPrintSettings(() => spikeUI());

// ---------- the ready list ----------
addReadyCheck("spike", "ok", "The spike is joined into the print's line.", "");
addReadyCheck(
  "spike-no-join",
  "bad",
  "The spike can't be joined to the piece where it is.",
  "Move it left or right, or change its width."
);
addReadyCheck(
  "spike-thin",
  "warn",
  "The spike is under 3 mm thick or wide, so it may snap going in.",
  "Wider, further up the wall (Spike), or a taller print."
);
on("readyDesign", (add) => {
  if (!spikeOn() || !st.final) return;
  const bad = spikeFault(),
    o = spikeSettings();
  if (bad && bad.why)
    add(
      "bad",
      `The spike can't be joined${bad.name ? ` (${bad.name})` : ""}: ${bad.why}`,
      "h-spike",
      "spike-no-join",
      bad
    );
  else if (bad)
    add("warn", `The spike is only ${fmt(bad.thin, 1)} mm ${bad.way}: it may snap`, "h-spike", "spike-thin", {
      thinMM: +bad.thin.toFixed(2),
    });
  else add("ok", `A ${fmt(o.long, 0)} mm spike, part of the one line`, "h-spike", "spike");
});

// ---------- for an agent (window.unbroken, AGENT.md) ----------
// set({ spike }): false, true, or what to change: { kind ("sharpened" or "straight"), longMM, wideMM, heightPercent,
// solid, shiftMM (left is less than 0), flare (false: no wider at the top, straight off the nearest flat), rootMM
// (flare off:
// how far up inside the piece it's rooted, 0 for none) }
const SPIKE_KEYS = {
  longMM: "spikeLong",
  wideMM: "spikeWide",
  heightPercent: "spikeUp",
  shiftMM: "spikeShift",
  rootMM: "spikeRoot",
};
function spikeCheck(v) {
  if (typeof v === "boolean") return null;
  if (!v || typeof v !== "object" || Array.isArray(v))
    return "true, false or { kind, longMM, wideMM, heightPercent, solid, shiftMM, flare, rootMM }";
  for (const [k, x] of Object.entries(v)) {
    if (k === "kind") {
      if (!["straight", "sharpened"].includes(x)) return 'kind: "sharpened" or "straight"';
    } else if (k === "solid" || k === "flare") {
      if (typeof x !== "boolean") return `${k}: true or false`;
    } else if (SPIKE_KEYS[k]) {
      const el = $(SPIKE_KEYS[k]);
      if (typeof x !== "number" || !(x >= +el.min && x <= +el.max)) return `${k}: a number from ${el.min} to ${el.max}`;
    } else return `no spike setting "${k}": kind, longMM, wideMM, heightPercent, solid, shiftMM, flare, rootMM`;
  }
  return null;
}
function spikeSet(v) {
  if (v && typeof v === "object") {
    if (v.kind) agentSet(v.kind === "straight" ? "spikeStraight" : "spikeSharp", true);
    if (v.solid != null) agentSet("spikeSolid", v.solid);
    if (v.flare != null) agentSet("spikeFlare", v.flare);
    for (const k in SPIKE_KEYS) if (v[k] != null) agentSet(SPIKE_KEYS[k], v[k]);
  }
  agentSet("spike", v !== false);
}
// a spike to stand the piece in a cupcake: true, false or { kind, longMM, wideMM, heightPercent, solid, shiftMM, flare,
// rootMM }
addAgentSetting("spike", spikeSet, { check: spikeCheck });
on("agentStatusMore", () => {
  if (!spikeOn() || !st.final) return { spike: null };
  const o = spikeSettings(),
    s = answer("piecesOn") ? null : printedSize();
  return {
    spike: {
      kind: o.kind === "sharp" ? "sharpened" : "straight",
      longMM: o.long,
      wideMM: +UNB.spikeWidth(o.wide, o.bead).toFixed(2),
      lines: Math.round(UNB.spikeWidth(o.wide, o.bead) / o.bead), // side by side across it, at least 2
      heightPercent: +$("spikeUp").value, // how far up the print's wall it goes
      thickMM: +o.thick.toFixed(2),
      solid: o.solid,
      shiftMM: o.shift,
      flare: o.flare,
      rootMM: o.root, // (0 with the flare on)
      withSpikeMM: s && s.map((v) => +v.toFixed(1)), // the print's outside, spike included (null: a spike a piece)
    },
  };
});

// the map: a Spike chip under the Print step (quiet while off)
addMapNode("spike", { cap: "Spike", step: "choc", cards: ["h-spike"], quiet: () => !$("spike").checked });
MAP_SHAPERS.push((S) => {
  MAP_ICONS.spike ||= "M4 3h16v6H4z M9 9v6l3 6 3-6V9";
  if (!artForPlot() && !isModel()) S.down.print = [...(S.down.print || []), "spike"];
});
