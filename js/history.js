// Unbroken · web app · history.js
// Undo / redo and design files (save and open).
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

// ---------- undo / redo and design files ----------
// A design = the source (image, or typed text), every setting that shapes the line or the plate, and the
// hand edits (selection, erasing, start point, painted areas). View options (line view, box, …) are not part of it.
// (a feature adds the controls it owns to this list itself: state.js addSaved)
addSaved(
  "designName",
  "srcImage",
  "srcText",
  "srcPattern",
  "artForPrint",
  "artForPlot",
  "lineOne",
  "lineStrokes",
  "traceOn",
  "levelGreys",
  "levelColours",
  "srcModel",
  "textIn",
  "font",
  "capH",
  "txtSpacing",
  "letterGap",
  "wordGap",
  "lineGap",
  "txtJoin",
  "txtSnap",
  "txtNoDots",
  "txtMeasured",
  "alLeft",
  "alCenter",
  "alRight",
  "modeCenter",
  "modeOutline",
  "loopClosed",
  "loopOpen",
  "sens",
  "blur",
  "minLen",
  "far",
  "loose",
  "invert",
  "fillNarrow",
  "bright",
  "contrast",
  "bgTol",
  "flatten",
  "levels",
  "levelSmooth",
  "levelModes",
  "levelFills",
  "lineW",
  "needle",
  "lineGapMM",
  "corner",
  "endTurn",
  "infillMin",
  "fillMin",
  "basePattern",
  "baseCover",
  "baseDensity",
  "baseAngle",
  "baseTurn",
  "fillDensity",
  "fillPattern",
  "fillAngle",
  "fillTurn",
  "uncross",
  "overlaps",
  "smooth",
  "chocolate",
  "copies",
  "fillPlate",
  "copyGap",
  "plateRot",
  "textPieces",
  "gOx",
  "gOy",
  "gZ",
  "gLift",
  "gFlow",
  "gOver",
  "support",
  "gFeed",
  "layerTime",
  "limitPlate",
  "baseLayers",
  "wallLayers",
  "layerH",
  "printer",
  "wallCount"
);
function designState() {
  const v = {};
  for (const id of DESIGN_IDS) {
    const el = $(id);
    // (one copy centred on the plate: its position follows the design's size, so it's no change of its own: an
    // undo step otherwise, after any change that resizes the print)
    if (!posManual && (id === "gOx" || id === "gOy")) continue;
    if (el) v[id] = el.type === "checkbox" || el.type === "radio" ? el.checked : el.value;
  }
  return {
    v,
    s: {
      outW: st.outW,
      sizeUser: !!st.sizeUser,
      spacing: st.spacing,
      simplify: st.simplify,
      N: st.N,
      sel: st.sel || null,
      erase: st.erase || [],
      start: st.start || null,
      bgAt: st.bgAt || null,
      lineChosen: !!st.lineChosen,
      zones: st.zones,
      srcLabel: st.srcLabel,
      art: artSaved(), // art.js: the layers (their pictures are kept apart)
      feedUnit: "mm/s",
      posManual,
      ...Object.assign({}, ...ask("save")), // what a feature keeps with the design (the pen plotter's fill pens)
    },
  };
}
const stateKey = (d, src) => JSON.stringify(d) + "|" + (d.v.srcText ? "text" : src && src.__id);
function snapshot() {
  const d = structuredClone(designState());
  return {
    d,
    src: st.text ? null : st.source,
    imageSource: st.text ? st.imageSource : null,
    pics: artCanvas(), // art.js: the picture's canvas (kept while another input is in use)
    picMore: artPicMore(), // art.js: the picture as loaded and its photo, so its turn and Photo card come back
    key: stateKey(d, st.text ? null : st.source),
  };
}
let hist = [],
  hi = -1,
  recTimer = null,
  restoring = false;
function record() {
  clearTimeout(recTimer);
  recTimer = null;
  if (restoring || !st.source) return;
  const snap = snapshot();
  if (hi >= 0 && hist[hi].key === snap.key) return;
  hist = hist.slice(0, hi + 1);
  hist.push(snap);
  if (hist.length > CFG.rules.undoSteps) hist.shift();
  hi = hist.length - 1;
  histButtons();
}
function amendHistory() {
  // automatic follow-ups (the term count picked after a trace) belong to the change that caused them
  if (recTimer || restoring || hi < 0) return; // a user change is about to be recorded anyway
  const snap = snapshot();
  if (hist[hi].key !== snap.key) hist[hi] = snap;
}
function recordSoon() {
  if (restoring) return;
  clearTimeout(recTimer);
  recTimer = setTimeout(record, 400);
}
function histButtons() {
  $("undoBtn").disabled = hi <= 0;
  $("redoBtn").disabled = hi >= hist.length - 1;
}
function syncDesignUI() {
  const t = textMode();
  st.needleCustom = false; // (lineUI shows Custom… again if the width matches no needle)
  if (typeof letteringShown === "function") letteringShown(); // source.js: the Text card's printer-only switches
  if (typeof fontMenu === "function") fontMenu(); // config.js: fonts that can't write the text set apart
  document.body.dataset.src = isModel() ? "model" : t ? "text" : "image";
  document.body.dataset.art = st.art.kind;
  textSizeUI(t);
  if (!t) syncSizeUI();
  if ($("fillPlate")) $("copies").disabled = fillPlateOn(); // (Fill the plate: Copies waits)
  lineUI();
  showSize();
  infillUI();
  baseUI();
  applyPrinter(false);
  forgetHeightGoal();
  showHeight();
  tuneUI();
  syncSpacingUI();
  labels();
  updateToolLabels();
  ask("designUI"); // a feature's own controls follow the design (the pen plotter's page and pens, the test matrix)
  artUI(); // art.js: the layer list and the chosen layer's cards
  if (typeof mapPartsSync === "function") mapPartsSync(); // map.js: an open tool shows the restored design's parts
}
// Returns a note when part of the design couldn't come back (a 3D model that isn't the one loaded), else "".
function applyDesign(d, src, imageSource, pics, picMore) {
  let note = "",
    fontGone = "";
  restoring = true;
  try {
    laterCancel("text");
    clearTimeout(recTimer);
    ask("sourceChanged"); // (a running Optimize is for the design that's going)
    if (st.tool) exitTool();
    const s = d.s || {};
    // As drawn (the Line card's third choice until v112) is Trace off now
    if (d.v && d.v.lineDrawn !== undefined && d.v.traceOn === undefined) {
      d.v = { ...d.v, traceOn: !d.v.lineDrawn };
      if (d.v.lineDrawn) d.v.lineStrokes = true;
    }
    // controls added after a design was saved come back as the app was before them (v131: lettering for a printer
    // off; v136: no name; v164: narrow gaps not filled), not as they happen to be now; an undo step always has them all
    const BEFORE = {
      designName: "",
      txtJoin: false,
      txtSnap: false,
      txtNoDots: false,
      txtMeasured: false,
      fillNarrow: false,
    };
    const saved = { ...BEFORE, ...(d.v || {}) };
    for (let [id, val] of Object.entries(saved)) {
      const el = $(id);
      if (!el) continue;
      if (id === "support" && val === "wall") val = "thin"; // Straight wall became Thin wall (v88)
      // the Speed box was mm/min until v92
      if (id === "gFeed" && s.feedUnit !== "mm/s" && val !== "") val = String(Math.round((+val / 60) * 10) / 10);
      if (el.type === "checkbox" || el.type === "radio") el.checked = !!val;
      else if (el.tagName === "SELECT" && ![...el.options].some((o) => o.value === String(val))) {
        // a font this version doesn't have (v138 removed seven that printed hard to read): Sans, and say so
        if (id === "font" && $("font").querySelector('option[value="sans"]')) {
          el.value = "sans";
          fontGone = String(val);
        }
        continue;
      } else el.value = val;
    }
    for (const k of ["outW", "spacing", "simplify", "N"]) if (s[k] !== undefined) st[k] = s[k];
    // older design files: keep the width they were saved at
    st.sizeUser = s.sizeUser !== undefined ? !!s.sizeUser : true;
    if (s.unit === "px") {
      st.outW *= PX_MM;
      st.spacing *= PX_MM;
      st.simplify *= PX_MM;
    } // older design files could be in pixels; everything is mm now
    st.sel = structuredClone(s.sel || null);
    st.erase = structuredClone(s.erase || []);
    st.start = structuredClone(s.start || null);
    st.bgAt = structuredClone(s.bgAt || null);
    st.lineChosen = !!s.lineChosen;
    st.zones = structuredClone(s.zones || { cross: [], lane: [] });
    st.zoneVer = (st.zoneVer || 0) + 1;
    st.zm = {};
    st.wk = null;
    posManual = !!s.posManual;
    ask("restore", s); // what a feature kept with the design
    // the Art step's input (art.js); a design from before the Art step comes back as its source was
    if (s.art) artRestore(s.art, pics || null, picMore || null);
    else artFromOld(isModel() ? "model" : textMode() ? "text" : "picture", src, s.srcLabel, s.pattern);
    if (isModel()) {
      // a 3D model (model.js): what it kept comes back; the image to go back to from the model
      note = answer("modelRestore", s) || "";
      st.imageSource = imageSource || (src ? { canvas: src, label: s.srcLabel } : st.imageSource);
      st.text = null;
      syncDesignUI();
      ask("modelEnter");
      return note;
    }
    if (textMode()) {
      st.imageSource = imageSource || st.imageSource || null;
      const c = buildText();
      if (c) {
        c.__id = ++srcCounter;
        st.source = c;
        st.srcLabel = `${UNB_FONTS[$("font").value].label.split(" (")[0]} · ${fmt(st.text.cap, 1)} mm`;
      }
    } else {
      st.text = null;
      st.imageSource = null;
      if (src) st.source = src;
      st.srcLabel = s.srcLabel || st.srcLabel;
    }
    ask("restoredSource", s); // what a feature kept that belongs to the source now in place (the cut-out)
    $("srcinfo").textContent = st.srcLabel || "";
    if (![...$("chocolate").options].some((o) => o.value === $("chocolate").value))
      $("chocolate").value = CFG.defaults.chocolate;
    applyChocolateLook();
    syncDesignUI();
    st.autoPending = false; // keep the saved number of terms
    launch(extract);
    if (fontGone && textMode()) note = `its font (${fontGone}) isn't in this version: set in Sans`;
    return note;
  } finally {
    restoring = false;
    printSettingsChanged();
  } // E per mm, Fine-tuning and the test print follow the restored settings
}
function undo() {
  if (recTimer) record();
  if (hi <= 0) return;
  hi--;
  const h = hist[hi];
  const note = applyDesign(h.d, h.src, h.imageSource, h.pics, h.picMore);
  histButtons();
  toast(note ? `Undone · ${note}` : "Undone", !!note);
}
function redo() {
  if (recTimer) record();
  if (hi >= hist.length - 1) return;
  hi++;
  const h = hist[hi];
  const note = applyDesign(h.d, h.src, h.imageSource, h.pics, h.picMore);
  histButtons();
  toast(note ? `Redone · ${note}` : "Redone", !!note);
}
$("undoBtn").addEventListener("click", undo);
$("redoBtn").addEventListener("click", redo);
document.addEventListener("keydown", (e) => {
  if (!(e.metaKey || e.ctrlKey) || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k !== "z" && k !== "y") return;
  const a = document.activeElement; // typing in a text box keeps the browser's own undo
  if (a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && /^(text|number|search)$/.test(a.type)))) return;
  e.preventDefault();
  if (k === "y" || e.shiftKey) redo();
  else undo();
});
for (const ev of ["input", "change"])
  document.addEventListener(
    ev,
    (e) => {
      if (e.target && DESIGN_IDS.includes(e.target.id)) recordSoon();
    },
    true
  );
$("plateCenter").addEventListener("click", recordSoon);

// Design file: one JSON file with the settings and the image itself (as a PNG, or JPEG for large photos)
const DESIGN_APP = "unbroken-design";
function sourceImageURL(c) {
  if (!c || !c.toDataURL) return null;
  const png = c.toDataURL("image/png");
  return png.length < 4e6 ? png : c.toDataURL("image/jpeg", 0.92);
}
// ---------- what made the design: the original, and the steps (kept with the design and every export) ----------
// The picture file as it came in, from the canvas it became (controls.js originalOf): the picture as loaded, or the
// photo it was cleaned from. null for a text, a pattern, a molecule or a model (their design holds them), or a
// sample picture.
function designOriginal() {
  const P = st.art.picture;
  if (!P || isModel() || st.text) return null;
  for (const c of [P.orig, P.canvas, P.photo && P.photo.raw]) if (c && c.__original) return c.__original;
  return null;
}
// A control's name and value as a person reads them ("Needle (inside diameter)", "18G · 0.84 mm")
// (controls with no label of their own)
const STEP_LABELS = { wallLayers: "Layers above the base" };
function stepLabel(id) {
  const el = $(id);
  if (STEP_LABELS[id] || !el) return STEP_LABELS[id] || id;
  const l = document.querySelector(`label[for="${id}"]`),
    span = el.closest("label") && el.closest("label").querySelector("span");
  // (a label's own words, not the hint inside it: "Outline", not "Outline double line along edges")
  const own = (x) =>
    [...x.childNodes]
      .filter((n) => n.nodeType === 3)
      .map((n) => n.textContent)
      .join(" ")
      .trim() || x.textContent;
  const t = (l && own(l)) || (span && span.textContent) || el.getAttribute("aria-label") || el.title || id;
  return t.replace(/\s+/g, " ").trim().slice(0, 60);
}
function stepValue(id, v) {
  const el = $(id);
  if (el && el.tagName === "SELECT") {
    const o = [...el.options].find((o) => o.value === String(v));
    return o ? o.textContent.trim() : String(v);
  }
  if (typeof v === "boolean") return v ? "on" : "off";
  const s = String(v);
  return s.length > 60 ? JSON.stringify(s.slice(0, 57) + "…") : /\n/.test(s) ? JSON.stringify(s) : s;
}
// Steps from an opened design file: they come before this session's own (while its picture or text is the one in use)
let stepsBefore = [],
  stepsBeforeAt = null; // the undo step the design was opened at
// where the design on screen began: the last undo step whose picture (or text) differs from the one before
const sourceOf = (h) => (h.d.v.srcText ? "text" : h.src); // (a text's own changes are steps of it)
function designStart() {
  let j = hi;
  while (j > 0 && sourceOf(hist[j - 1]) === sourceOf(hist[j])) j--;
  return j;
}
// The steps that made the design, as a person reads them: each undo step since it started (history: hist[0 … hi]),
// what it changed. [{ text, changes: [{ id, label, from, to }] }]. Steps older than the undo history keeps
// (settings.js rules.undoSteps) are gone; the design itself still holds every setting.
function designSteps() {
  if (hi < 0) return [...stepsBefore];
  const j0 = designStart(),
    opened = stepsBeforeAt && hist.indexOf(stepsBeforeAt) >= j0 && hist.indexOf(stepsBeforeAt) <= hi,
    out = opened ? [...stepsBefore] : [];
  const first = hist[j0].d;
  if (!opened)
    out.push({
      text: `Started from ${first.s.srcLabel || (first.v.textIn ? `the text ${JSON.stringify(first.v.textIn)}` : "the app's start")}`,
      changes: [],
    });
  for (let i = (opened ? hist.indexOf(stepsBeforeAt) : j0) + 1; i <= hi; i++) {
    const a = hist[i - 1].d,
      b = hist[i].d,
      changes = [];
    for (const id of new Set([...Object.keys(a.v), ...Object.keys(b.v)])) {
      if (a.v[id] === b.v[id]) continue;
      const el = $(id);
      // (a radio: only the one picked says so)
      if (el && el.type === "radio") {
        if (b.v[id] === true) changes.push({ id, label: stepLabel(id), from: null, to: "chosen" });
        continue;
      }
      changes.push({ id, label: stepLabel(id), from: stepValue(id, a.v[id]), to: stepValue(id, b.v[id]) });
    }
    if (a.s.srcLabel !== b.s.srcLabel)
      changes.push({ id: "source", label: "Picture", from: a.s.srcLabel, to: b.s.srcLabel });
    if (Math.abs((a.s.outW || 0) - (b.s.outW || 0)) > 0.05)
      changes.push({
        id: "outW",
        label: "Size (the line's width)",
        from: `${fmt(a.s.outW, 1)} mm`,
        to: `${fmt(b.s.outW, 1)} mm`,
      });
    if (!changes.length) continue;
    const say = (c) => (c.to === "chosen" ? c.label : `${c.label}: ${c.from} → ${c.to}`);
    out.push({ text: changes.map(say).join("; "), changes });
  }
  return out;
}
// the design file's contents (File → Save design, and window.unbroken.save()); null with nothing to save
function designFile() {
  if (!st.source) return null;
  if (recTimer) record();
  const d = designState(),
    imgCanvas = st.text ? st.imageSource && st.imageSource.canvas : st.source,
    pic = artCanvas(), // the Art step's picture, kept while a pattern, the text or a model is in use
    artImage = !pic ? null : pic === st.source ? "source" : sourceImageURL(pic);
  const file = {
    app: DESIGN_APP,
    version: 1,
    saved: new Date().toISOString(),
    design: d,
    image: sourceImageURL(imgCanvas),
    imageLabel: st.text ? (st.imageSource && st.imageSource.label) || null : st.srcLabel,
    artImage,
    // what made it (v215): the file as it came in, and the steps (a person's on screen, an agent's calls)
    original: designOriginal(),
    steps: {
      list: designSteps(),
      calls: typeof agentCallsNow === "function" ? agentCallsNow() : [],
    },
  };
  return file;
}
async function saveDesign() {
  const file = designFile();
  if (!file) return;
  const name = `${designSlug(40)}.unbroken.json`,
    data = JSON.stringify(file);
  try {
    await saveFile(name, data, "application/json");
    toast(`Saved ${name} · ${(data.length / 1048576).toFixed(data.length > 1048576 ? 1 : 2)} MB`);
  } catch (e) {
    toast(saveError(e, "Save"), true);
  }
}
function loadImageURL(url) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0);
      res(c);
    };
    img.onerror = () => rej(new Error("the image inside couldn't be read"));
    img.src = url;
  });
}
async function openDesign(f) {
  if (!f) return;
  let file;
  try {
    file = JSON.parse(await f.text());
  } catch (e) {
    return toast(`Couldn't open ${f.name}: ${e.message}`, true);
  }
  return openDesignData(file, f.name);
}
// a design file's contents on screen (Open design…, and window.unbroken.load()): true when it opened
// (o.asIs: put back as it was, its steps with no "Opened" step of their own: an agent's compare() restoring the design)
async function openDesignData(file, fname, o = {}) {
  try {
    if (!file || file.app !== DESIGN_APP || !file.design || !file.design.v)
      throw new Error("this isn't an Unbroken design file");
    // checked before anything changes, so a file that can't open leaves the design as it was
    const ds = file.design.s;
    // (a v101 file keeps its art as layers, with no kind: artRestore takes those)
    if (ds && ds.art && !ds.art.layers && ds.art.kind !== undefined && !kindRadio(ds.art.kind))
      throw new Error("its art is of a kind this app doesn't know");
    if (ds && ["outW", "spacing", "simplify", "N"].some((k) => ds[k] !== undefined && !Number.isFinite(ds[k])))
      throw new Error("its size or line settings aren't numbers");
    let canvas = null;
    if (file.image) {
      canvas = await loadImageURL(file.image);
      canvas.__id = ++srcCounter;
    }
    const d = file.design,
      text = !!d.v.srcText;
    if (!text && !canvas) throw new Error("the file has no image");
    if (d.s) {
      d.s.sample = "user";
      if (!d.s.art && file.pattern) d.s.pattern = file.pattern; // v100: a pattern made on the Line step
    }
    // the Art step's picture (art.js); a v101 file has one per layer, by layer id
    let pics = null;
    if (file.artImage) pics = file.artImage === "source" ? canvas : await loadImageURL(file.artImage);
    else if (file.artImages) {
      pics = new Map();
      for (const [id, url] of Object.entries(file.artImages))
        pics.set(+id, url === "source" ? canvas : await loadImageURL(url));
    }
    if (recTimer) record(); // keep the state before opening as its own undo step
    const note = applyDesign(
      d,
      text ? null : canvas,
      text && canvas ? { canvas, label: file.imageLabel || "image" } : null,
      pics
    );
    record(); // opening is one undoable step
    // what made it comes with it: the original file (saved again with the design) and its steps so far
    const P = st.art.picture;
    if (file.original && P) (P.orig || P.canvas).__original = file.original;
    stepsBefore = [
      ...((file.steps && file.steps.list) || []),
      ...(o.asIs ? [] : [{ text: `Opened ${fname} (${String(file.saved || "").slice(0, 10)})`, changes: [] }]),
    ];
    stepsBeforeAt = hist[hi] || null;
    if (typeof agentCallsFrom === "function") agentCallsFrom((file.steps && file.steps.calls) || []);
    toast(note ? `Opened ${fname} · ${note}` : `Opened ${fname}`, !!note);
    return true;
  } catch (e) {
    toast(`Couldn't open ${fname}: ${e.message}`, true);
    return false;
  }
}
$("saveDesign").addEventListener("click", saveDesign);
$("openDesign").addEventListener("click", () => $("designFile").click());
$("designFile").addEventListener("change", () => {
  openDesign($("designFile").files[0]);
  $("designFile").value = "";
});
