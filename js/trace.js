// Unbroken · web app · trace.js
// The tracing settings (the Line panel) and where they start from. An input can push its own standard settings (state.js
// addArtKind, trace()): they're filled in when it comes into use, nothing is locked, and they stay with it, so a picture's
// settings are as they were left when it's back. Back to standard puts the tracing settings back, and only those: the
// needle and spacing, the size, the copies, the material and the drawing stay (Nicolaas, 24 December 2026).
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

// name (as trace() gives it) → its control: a pair of radios by value, or one control
const TRACE_SETTINGS = {
  style: { centerline: "modeCenter", outline: "modeOutline" },
  threshold: "sens",
  smoothing: "blur",
  ignoreSpecks: "minLen",
  dropFarAway: "far",
  invert: "invert",
  fillNarrowGaps: "fillNarrow",
  path: { closed: "loopClosed", open: "loopOpen" },
  looseEnds: "loose",
  strokeEnds: "endTurn",
  corners: "corner",
  simplify: "simplify",
  crossings: "uncross",
  allowOverlaps: "overlaps",
};
function traceGet(name) {
  const c = TRACE_SETTINGS[name];
  if (typeof c === "object") return Object.keys(c).find((v) => $(c[v]).checked);
  if (name === "simplify") return st.simplify; // (mm: finer than its slider's steps)
  return $(c).type === "checkbox" ? $(c).checked : $(c).value;
}
function tracePut(name, v) {
  const c = TRACE_SETTINGS[name];
  if (typeof c === "object") $(c[v]).checked = true;
  else if (name === "simplify")
    simplifyIs(v); // controls.js
  else if ($(c).type === "checkbox") $(c).checked = !!v;
  else $(c).value = String(v);
}
const traceNow = () => Object.fromEntries(Object.keys(TRACE_SETTINGS).map((k) => [k, traceGet(k)]));

// the app's own standard settings: settings.js defaults, as they are at the start (main.js asks again after a starting
// point named there)
let traceApp = traceNow();
function traceAppIsNow() {
  traceApp = traceNow();
}
// a picture and the text share the app's; an input with trace() of its own keeps its own set
const traceSetOf = (kind) => (ART_KINDS[kind] && ART_KINDS[kind].trace ? kind : "app");
const traceStandard = (kind = st.art.kind) => ({
  ...traceApp,
  ...(traceSetOf(kind) === "app" ? {} : ART_KINDS[kind].trace()),
});
let traceIn = { set: "app", pushed: null, kept: {} }; // the set on the controls, the standards it last had pushed, and
// the settings of the sets not in use
// The input in use is now this one: its settings on the controls. Answers the names of the standards it was given now
// (all it differs in when it's new; later, only a standard that has changed, such as a pattern's new style that's open)
function traceUse(kind) {
  const set = traceSetOf(kind),
    std = traceStandard(kind);
  let give = {};
  if (set !== traceIn.set) {
    traceIn.kept[traceIn.set] = { now: traceNow(), pushed: traceIn.pushed };
    const back = traceIn.kept[set];
    delete traceIn.kept[set];
    traceIn.set = set;
    traceIn.pushed = back ? back.pushed : null;
    give = back ? back.now : std;
  }
  const was = traceIn.pushed;
  if (was) for (const k in std) if (std[k] !== was[k]) give = { ...give, [k]: std[k] };
  traceIn.pushed = std;
  const given = Object.keys(give).filter((k) => give[k] !== traceGet(k));
  for (const k of given) tracePut(k, give[k]);
  return given;
}
// kept with a design and with undo (art.js); a design from before this has none: its settings are the input's own
const traceSaved = () => structuredClone(traceIn);
function traceRestore(saved) {
  traceIn = saved
    ? structuredClone(saved)
    : { set: traceSetOf(st.art.kind), pushed: traceStandard(st.art.kind), kept: {} };
}

// ---------- back to standard ----------
// the settings that differ from the standard of the input in use
function traceChanged() {
  const std = traceStandard();
  return Object.keys(TRACE_SETTINGS).filter((k) => String(traceGet(k)) !== String(std[k]));
}
// one setting (its ↺), or all of them, the number of terms picked again too
function traceReset(name) {
  const std = traceStandard();
  for (const k of name ? [name] : Object.keys(TRACE_SETTINGS)) tracePut(k, std[k]);
  labels();
  retrace(); // controls.js
  recordSoon();
}
// a ↺ in each setting's row, beside its name (style and the ticks: beside their words)
const TRACE_BACK = {};
for (const [name, c] of Object.entries(TRACE_SETTINGS)) {
  const el = $(typeof c === "object" ? Object.values(c)[0] : c),
    row = el.type === "checkbox" ? el.closest("label") : el.closest(".row") || el.closest(".seg").parentElement,
    at = el.type === "checkbox" ? row : row.querySelector(".lab .name, .lab label") || row,
    b = document.createElement("button");
  b.type = "button";
  b.className = "trace-back";
  b.textContent = "↺";
  b.title = "Back to the standard setting";
  b.setAttribute("aria-label", b.title);
  b.hidden = true;
  b.addEventListener("click", (e) => {
    e.preventDefault(); // (in a tick's own label: it isn't ticked)
    traceReset(name);
  });
  if (el.type === "checkbox") row.append(b);
  else if (at === row) row.prepend(b);
  else at.after(b);
  TRACE_BACK[name] = b;
}
$("traceReset").addEventListener("click", () => traceReset());
const traceWord = () => (artKind() && artKind().trace ? artKind().label : "");
function traceUI() {
  const changed = traceChanged(),
    n = changed.length;
  for (const k in TRACE_BACK) TRACE_BACK[k].hidden = !changed.includes(k);
  $("traceStdName").textContent = traceWord() ? `${traceWord()} settings` : "Tracing settings";
  $("traceStdNote").textContent = n ? `${n} changed` : "standard";
  $("traceReset").disabled = !n;
}
for (const ev of ["input", "change"])
  document.addEventListener(ev, (e) => {
    if (e.target.closest && e.target.closest("section.card")) traceUI();
  });
