// Unbroken · web app · state.js
// Shared state and two tiny helpers used everywhere: $ (element by id), PX_MM, and st (the current design and its
// trace); and where features join in (the lists and moments the core offers).
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

const $ = (id) => document.getElementById(id);
const PX_MM = 25.4 / 96;
// a control's value, or a fallback when it isn't on the page (it belongs to a feature that's off)
const valOf = (id, or = "") => ($(id) ? $(id).value : or);
// The browser's own storage (the folded cards, the map on or off): keys are "unbroken-…". They
// were "flt-…" until v94, so anything saved under the old name is moved across the first time it's asked for.
function storeKey(name) {
  const key = "unbroken-" + name,
    old = "flt-" + name;
  try {
    const v = localStorage.getItem(old);
    if (v !== null) {
      if (localStorage.getItem(key) === null) localStorage.setItem(key, v);
      localStorage.removeItem(old);
    }
  } catch {}
  return key;
}
// Print settings changed: the printer, the chocolate, the needle or line width, or the layer thickness has just been
// applied (or a design restored). What depends on them (E per mm, the Fine-tuning notes, the test print) subscribes
// here and runs after the change is in place, instead of listening to those controls and relying on listener order.
const printSettingsSubs = [];
function onPrintSettings(fn) {
  printSettingsSubs.push(fn);
}
function printSettingsChanged() {
  for (const fn of printSettingsSubs) fn();
}

// ---------- features on and off ----------
// A feature is a module: its scripts (index.html loads them with feature(name, file)) and the parts of the page marked
// data-feature="name". Switched off, its scripts aren't loaded and its parts are taken off the page, so the app is as
// if it had never been built. What's off: settings.js (features: { vase: false }), and the page's address for trying
// things (?off=vase,plotter turns some off, ?on=vase turns one on that settings.js has off). A feature that needs
// another goes with it.
const FEATURE_NEEDS = { vase: ["model"], relief: ["vase", "model"], morph: ["vase", "model"] };
const FEATURES_OFF = (() => {
  const off = new Set(),
    set = (window.UNB_SETTINGS && window.UNB_SETTINGS.features) || {},
    q = new URLSearchParams(location.search),
    list = (k) => (q.get(k) || "").split(",").filter(Boolean);
  for (const k in set) if (set[k] === false) off.add(k);
  for (const k of list("off")) off.add(k);
  for (const k of list("on")) off.delete(k);
  for (const k in FEATURE_NEEDS) if (FEATURE_NEEDS[k].some((n) => off.has(n))) off.add(k);
  return off;
})();
const featureOn = (name) => !FEATURES_OFF.has(name);
function feature(name, src) {
  if (featureOn(name)) document.write(`<script src="${src}"><\/script>`);
}
// (state.js loads after the page's markup: an off feature's parts go before any other script looks for them)
for (const el of document.querySelectorAll("[data-feature]")) if (!featureOn(el.dataset.feature)) el.remove();

// ---------- where features join in ----------
// The core never names a feature. A feature adds itself when its script loads: an entry in a list the core reads
// (an example, a step of the map, something it's made for), or a function for a moment the core announces
// (on("save", fn): asked with ask("save")). A feature whose script isn't loaded simply isn't in the lists: test A61
// leaves each one out and checks the app still opens, traces and exports.
const EXAMPLES = []; // { order, key, name, what, use, blank, dim }: the Examples tray (map.js), in order
// dim: "3d" for a full shape (the tray groups them apart when the dims module is on); a line otherwise
// icon: its tile's icon, a name in map.js MAP_ICONS or an SVG path of its own on a 24 × 24 grid (a feature's)
function addExample(order, key, name, what, use, blank = false, dim = "", icon = "") {
  EXAMPLES.push({ order, key, name, what, use, blank, dim, icon });
  EXAMPLES.sort((a, b) => a.order - b.order);
}
// The map of the steps (map.js). A step or chip: id → { cap, step, cards, rows, holds, quiet, val } (map.js says what
// each is); added again, a node's cards join the ones it has (the Tests chip holds the test print's card and the
// test matrix's, each added by its own script).
const MAP_NODES = {};
function addMapNode(id, node) {
  const had = MAP_NODES[id];
  MAP_NODES[id] = had ? { ...had, ...node, cards: [...(had.cards || []), ...(node.cards || [])] } : node;
}
// What the line is made for: key → { name: its chip, icon: its icon (map.js MAP_ICONS), radio: the input that holds the
// choice, before: the steps before Art, step: its last step, up / down: the chips over and under that step }. The map
// draws the For chips from these.
const OUTPUTS = {};
function addOutput(key, output) {
  OUTPUTS[key] = output;
}
// The map's shape for the design in hand can be changed by a feature: each of these gets the shape { spine, up, down }
// and may add its chips (a vase's Profile, Texture and Movement under Art).
const MAP_SHAPERS = [];
// What the art can be beyond a picture and a text (the Art step's Input switch, art.js): key → { radio: its input,
// name(): its label now, note(): the Art card's line about it, apply(A): hand it to the trace, drawnOK: its exact
// lines can go to the page untraced, vectors(pen): those lines, nothing(): what to say when it draws nothing,
// sized(W): its width set by hand, keepsPicture(): it draws from the Art step's picture, so a new picture stays it,
// label: its name on the page ("Molecule"), trace(): the standard tracing settings it pushes, by trace.js's names (only
// those that differ from the app's; none: it shares the picture's), doubleAll: every stroke traced out and back,
// original(): what it was made from, as text, for the export's zip, icon: its icon on the map (a name in map.js
// MAP_ICONS or a path; none: its key), smallest(): it's drawn again at every size instead of stretched, and this is the
// smallest it can be with this needle: { W (the line's width, mm), … } or null, maybe later (async) }. apply also gets the names of the tracing
// settings it was just given.
const ART_KINDS = {};
function addArtKind(key, kind) {
  ART_KINDS[key] = kind;
}
const artKind = () => ART_KINDS[st.art.kind];
// The controls a design keeps (history.js saves and restores their values): each script adds the ones it owns
const DESIGN_IDS = [];
function addSaved(...ids) {
  DESIGN_IDS.push(...ids);
}
// What a feature adds to window.unbroken (agent.js, AGENT.md): settings unbroken.set() knows by name, applied after the
// core's in the order added (apply(v) works the feature's own controls, and may be async), and calls of its own. Its
// part of status() answers on("agentStatus"). o: { check (v → null, or what the value should be: checked before
// anything changes), read (() → what the app has after, to report a value it changed), early (applied with what the
// design is, before the needle, the trace and the size: a molecule; "needle": right after the needle, for one fitted to
// it: a badge) }.
const AGENT_MORE = { settings: [], calls: {} };
// The ready list's checks (export.js readyItems, and a feature's on("ready") / on("readyDesign")): each line has a
// code an agent reads (status().ready) instead of its words, so the words can change. Every code is registered here
// with its level ("bad" stops a G-code export, "warn" is a note, "ok" is fine; "warn/bad" when it can be either),
// what it means and the usual fix: the manual's table of checks is built from these calls (source/tools/manual.js),
// one call to a line, in plain double quotes. A line added with a code that isn't registered says so in the console.
const READY_CHECKS = {};
function addReadyCheck(code, level, what, fix) {
  READY_CHECKS[code] = { level, what, fix };
}
function addAgentSetting(name, apply, o = {}) {
  AGENT_MORE.settings.push([name, apply, o.check, o.read, o]);
}
function addAgentCall(name, fn) {
  AGENT_MORE.calls[name] = fn;
}
const joined = {}; // moment → the functions given for it
function on(moment, fn) {
  (joined[moment] ||= []).push(fn);
}
// every answer to a moment (a list, empty when no feature joined it)
const ask = (moment, ...args) => (joined[moment] || []).map((fn) => fn(...args));
// whether any feature answers a moment
const heard = (moment) => !!joined[moment];
// the first answer to a moment that says something (null when no feature does)
const answer = (moment, ...args) => ask(moment, ...args).find((x) => x != null && x !== false) ?? null;
// what the line is made for (the For chips, map.js): a printer or a pen plotter
const artForPlot = () => $("artForPlot").checked;

const st = { finalVer: 0, outW: 100, spacing: 0, simplify: 0.05, N: 300, autoPending: true, playing: false, t: 0 };
