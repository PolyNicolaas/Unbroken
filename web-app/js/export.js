// Unbroken · web app · export.js
// Export: the 2D files (SVG for Saxi, flat DXF) and the 3D file (G-code), and saving them.
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

// ---------- export ----------

// Plunger (E) per mm of line: the volume of one line (line width = needle inside diameter × layer thickness) over the
// cartridge's cross-section, so the plunger speed follows the needle. Shown read-only in Fine-tuning.
function ePerMM() {
  const d = CFG.printer.cartridgeDiameter || 26.5,
    h = layerHmm();
  return ((lineWidthMM() * h) / ((Math.PI * d * d) / 4)) * (flowPct() / 100);
}
// the Flow box (Fine-tuning): % of the chocolate the needle and layer thickness work out; an empty or absurd box is 100
const flowPct = () => {
  const v = +$("gFlow").value;
  return $("gFlow").value !== "" && v >= 50 && v <= 200 ? v : 100;
};
function showE() {
  $("gE").value = ePerMM().toPrecision(3);
  $("fromE").textContent = "worked out"; // (line width × layer thickness ÷ the cartridge, × the Flow)
}
onPrintSettings(showE);

// ---------- Fine-tuning: layer thickness, speed, first-layer Z and lift ----------
// Each starts from the profiles in settings.js (layer thickness and speed from the chocolate, lift from the printer; Z
// follows the layer thickness) and can be changed for this print; a changed one says what the profile has.
function tuneProfile() {
  const c = chocolateById($("chocolate").value),
    P = CFG.printer,
    h = num(c.layerHeight, 0.05, 3) ? c.layerHeight : P.layerHeight;
  return {
    layerH: { v: h, from: c.layerHeight ? c.name : P.name },
    gFeed: { v: c.printSpeed || 20, from: c.printSpeed ? c.name : "default" },
    gZ: { v: +$("layerH").value || h, from: "layer thickness" },
    gLift: { v: P.lift, from: P.name },
    gFlow: { v: num(c.flow, 50, 200) ? c.flow : 100, from: num(c.flow, 50, 200) ? c.name : "default" },
  };
}
const TUNE_FROM = { layerH: "fromLayerH", gFeed: "fromFeed", gZ: "fromZ", gLift: "fromLift", gFlow: "fromFlow" };
let tuneH = null; // the layer thickness last seen: Z follows it while they're equal
function tuneUI() {
  const pr = tuneProfile();
  let n = 0;
  for (const [id, p] of Object.entries(pr)) {
    const off = Math.abs((+$(id).value || 0) - p.v) > 1e-6;
    n += off;
    $(id).closest("label").classList.toggle("changed", off);
    // the default always beside it; changed, which it was (the chocolate's, the printer's)
    $(TUNE_FROM[id]).textContent = `default ${+p.v.toFixed(3)}`;
    $(TUNE_FROM[id]).title = `${p.from}: ${+p.v.toFixed(3)}`;
  }
  $("tuneVal").textContent = n ? `${n} changed` : "as the profiles";
  $("tuneReset").disabled = !n;
  tuneH = +$("layerH").value;
}
$("layerH").addEventListener("input", () => {
  if (tuneH != null && Math.abs(+$("gZ").value - tuneH) < 1e-6) $("gZ").value = $("layerH").value;
  printSettingsChanged();
}); // the layer thickness's own box: Z follows, then everything that depends on it
for (const id of ["gFeed", "gZ", "gLift"]) $(id).addEventListener("input", tuneUI);
$("gFlow").addEventListener("input", () => {
  showE();
  tuneUI();
});
onPrintSettings(tuneUI);
$("tuneReset").addEventListener("click", () => {
  $("layerH").value = tuneProfile().layerH.v;
  $("layerH").dispatchEvent(new Event("input", { bubbles: true }));
  for (const id of ["gFeed", "gZ", "gLift", "gFlow"]) {
    $(id).value = tuneProfile()[id].v;
    $(id).dispatchEvent(new Event("input", { bubbles: true }));
  }
  tuneUI();
});

// 2D (plot.js): SVG for Saxi and flat DXF, from the pen version of the line.
// 3D (layers.js): G-code, from the layers stacked for every copy on the plate.
// the G-code settings: the Print step's fields and the printer's profile (also used by the print preview, layers.js)
// The Fine-tuning numbers as the printer gets them: an empty, negative or absurd box never reaches the G-code (an
// empty First-layer Z would print into the plate). machineIssues() names any box that was replaced, for the ready list.
const layerHmm = () => {
  const h = +$("layerH").value;
  return h >= 0.05 && h <= 3 ? h : CFG.printer.layerHeight || 0.3;
};
const firstZ = () => {
  const z = +$("gZ").value;
  return $("gZ").value !== "" && z >= 0.05 && z <= 50 ? z : layerHmm();
};
// How far a layer may step out past the one below (mm): the Fine-tuning box, or a third of the line width
const overhangMM = () => {
  const v = +$("gOver").value;
  return $("gOver").value !== "" && v >= 0.05 && v <= 2 ? v : Math.round((lineWidthMM() / 3) * 100) / 100;
};
const liftMM = () => {
  const l = +$("gLift").value;
  return $("gLift").value !== "" && l >= 0.5 && l <= 100 ? l : Math.max(0.5, CFG.printer.lift || 5);
};
// the Speed box is mm/s (as settings.js and the choc OS manual give it); G-code feeds are mm/min
const feedMMs = () => {
  const f = +$("gFeed").value;
  return $("gFeed").value !== "" && f >= 0.5 && f <= 1000 ? f : 20;
};
const feedMMmin = () => feedMMs() * 60;
function machineIssues() {
  const out = [];
  if (firstZ() !== +$("gZ").value || $("gZ").value === "")
    out.push(`First layer Z "${$("gZ").value}" → ${fmt(firstZ(), 2)} mm`);
  if (flowPct() !== +$("gFlow").value || $("gFlow").value === "")
    out.push(`Flow "${$("gFlow").value}" → ${fmt(flowPct(), 0)}%`);
  if (liftMM() !== +$("gLift").value || $("gLift").value === "")
    out.push(`Lift "${$("gLift").value}" → ${fmt(liftMM(), 1)} mm`);
  if (feedMMs() !== +$("gFeed").value || $("gFeed").value === "")
    out.push(`Speed "${$("gFeed").value}" → ${fmt(feedMMs(), 1)} mm/s`);
  if (layerHmm() !== +$("layerH").value) out.push(`Layer thickness "${$("layerH").value}" → ${fmt(layerHmm(), 2)} mm`);
  return out;
}
function gcodeSettings() {
  const P = CFG.printer;
  return {
    ox: 0,
    oy: 0,
    z: firstZ(),
    lift: liftMM(),
    feed: feedMMmin(),
    e: ePerMM(),
    needle: lineWidthMM(),
    start: P.startGcode || [],
    end: P.endGcode || [],
    layer: P.layerGcode || [],
    copyStart: P.copyStartGcode || [],
    copyEnd: P.copyEndGcode || [],
    retract: P.retraction,
    retractSpeed: P.retractSpeed,
    wipeTime: P.wipeTime,
    firstUnretractExtra: P.firstUnretractExtra,
    unretractPause: P.unretractPause,
    travelSpeed: P.travelSpeed,
    zTravelSpeed: P.zTravelSpeed,
    zApproachSpeed: P.zApproachSpeed,
    name: ($("designName").value || "").trim() || autoName(), // (a comment at the top of the G-code)
    nameAscii: asciiName(($("designName").value || "").trim() || autoName()),
  };
}
// File names say what's in them: the design's name, and for G-code the needle and the copies, e.g.
// welcome_084_2x-gcode.zip (0.84 mm needle, 2 copies). Letters, numbers and dashes only, for printer screens and USB
// sticks. A project number joins them once designs are kept in a database (ROADMAP.md, Later).
// The print's name (the box at the top) names every file; empty, the design's own name does.
// name: what to name it after instead of the traced source (the art plotted as drawn)
function designSlug(max = 20, name) {
  const own = ($("designName").value || "").trim();
  return slugOf(own || autoName(name), own ? Math.max(max, 40) : max);
}
// the name a design has without one typed: its text's first line, the pattern, the molecule or the picture
function autoName(name) {
  // (the art as drawn is never traced, so the traced source's name may be an earlier one's: the art names it)
  const k = st.art.kind;
  return (
    name ||
    (k === "model" && st.model && st.model.name) || // a 3D model, a vase or a relief: its own name
    (k === "text"
      ? $("textIn").value.split("\n")[0] || "text"
      : (ART_KINDS[k] && k !== "model" && ART_KINDS[k].name()) ||
        (st.srcLabel || "").replace(/\.[a-z0-9]{2,4}$/i, "") ||
        "design")
  );
}
// Cyrillic and Greek letters spelled in Latin ones for file names (Шоколад → shokolad), so a name in either still
// names the file instead of leaving it "design"
const TRANSLIT = Object.fromEntries([
  ..."абвгдезийклмнопрстуфыэ".split("").map((c, i) => [c, "abvgdeziyklmnoprstufye"[i]]),
  ["ё", "yo"],
  ["ж", "zh"],
  ["х", "kh"],
  ["ц", "ts"],
  ["ч", "ch"],
  ["ш", "sh"],
  ["щ", "shch"],
  ["ъ", ""],
  ["ь", ""],
  ["ю", "yu"],
  ["я", "ya"],
  ["є", "ye"],
  ["і", "i"],
  ["ї", "yi"],
  ["ґ", "g"],
  ["ў", "u"],
  ..."αβγδεζηθικλμνξοπρστυφχψω"
    .split("")
    .map((c, i) => [
      c,
      [
        "a",
        "v",
        "g",
        "d",
        "e",
        "z",
        "i",
        "th",
        "i",
        "k",
        "l",
        "m",
        "n",
        "x",
        "o",
        "p",
        "r",
        "s",
        "t",
        "y",
        "f",
        "ch",
        "ps",
        "o",
      ][i],
    ]),
  ["ς", "s"],
]);
const translit = (t) =>
  t.replace(/[\u0370-\u03ff\u0400-\u04ff]/g, (c) => {
    const l = c.toLowerCase(),
      r = TRANSLIT[l];
    return r === undefined ? c : c === l ? r : r.charAt(0).toUpperCase() + r.slice(1);
  });
// a name in plain ASCII for the G-code's comment: Cyrillic and Greek spelled, accents off, anything else dropped
const asciiName = (t) =>
  translit(
    translit(String(t).normalize("NFC"))
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
  )
    .replace(/[^\x20-\x7e]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
// the name box shows the name the files get when it's left empty
function namePlaceholder() {
  try {
    $("designName").placeholder = `Name this print (now: ${slugOf(autoName())})`;
  } catch (e) {
    $("designName").placeholder = "Name this print";
  }
}
const NAME_TIP = $("designName").title;
$("designName").addEventListener("input", () => {
  const box = $("designName");
  box.title = box.value.trim() ? `Files: ${designSlug()}…` : NAME_TIP;
});
function slugOf(raw, max = 20) {
  // Cyrillic first, letters whole (й, ё); then accents come off (é → e, ά → α) and Greek is spelled too
  const t = translit(
    translit(raw.normalize("NFC"))
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
  );
  return (
    t
      .replace(/\./g, " ")
      .normalize("NFKD")
      .replace(/[^\w\- ]+/g, "")
      .replace(/_/g, "-")
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase()
      .slice(0, max)
      .replace(/-+$/, "") || "design"
  );
}
// the needle as three digits (0.84 mm → 084, 1.6 → 160); a custom line width names the width
function needleTag() {
  const v = $("needle").value,
    w = v !== "custom" && +v > 0 ? +v : lineWidthMM();
  return String(Math.round(w * 100)).padStart(3, "0");
}
async function buildFile(fmtName) {
  // a format a feature makes (the pen plotter's SVG, the line drawing of a model's view): on("buildFile")
  for (const file of ask("buildFile", fmtName)) if (file) return file;
  if (fmtName === "chocdxf") return chocDXF();
  const g = gcodeSettings();
  // every copy prints all its layers (base and walls stacked into one 3D path), then the needle lifts above
  // everything printed and travels to the next copy
  const lay = plateNow();
  if (!lay) throw new Error("nothing is on the plate yet");
  const pl = placements(lay),
    cpaths = await layerPaths(pl);
  if (!cpaths || !st.layers) throw new Error("the layers aren't ready yet");
  const S = st.layers.S,
    ok = plateFits(lay, pl),
    n = S.N + S.M;
  const tall = S.h + st.layers.stack.height,
    tooTall = CFG.printer.buildHeight && tall > CFG.printer.buildHeight;
  const what = lay.pieces
    ? `${pl.length} pieces (${lay.sets > 1 ? `${lay.sets} × ` : ""}${lay.pieces.length} lines, each its own piece)`
    : `${pl.length} cop${pl.length === 1 ? "y" : "ies"} of ${fmt(lay.w, 1)} × ${fmt(lay.h, 1)} mm`;
  const info = `${what}${lay.angle ? `, rotated ${fmt(lay.angle, 0)}°` : ""}, ${n} layer${n === 1 ? "" : "s"}${S.N ? ` (${S.N} filled)` : ""}, ${fmt(tall, 1)} mm tall, for the ${CFG.printer.name}${ok ? "" : ", NOT all on the plate"}${tooTall ? ", TALLER than the printer" : ""}`;
  // a picture in pieces (pieces.js): a G-code file for each piece, its copies only, zipped together
  if (lay.pieces && answer("piecesApart")) {
    const k = lay.pieces.length,
      per = Math.max(1, Math.round(pl.length / k)),
      files = lay.pieces.map((_, i) => {
        const idx = pl.map((p, j) => (p.piece === i ? j : -1)).filter((j) => j >= 0);
        return {
          name: `${designSlug()}-${i + 1}_${needleTag()}_${idx.length}x.gcode`,
          text: UNB.exportGcode(
            idx.map((j) => cpaths[j]),
            g
          ),
        };
      });
    return {
      name: `${designSlug()}_${needleTag()}_${k}pc_${per}x-gcode.zip`,
      files,
      info: `${k} pieces, a G-code file each (${per} cop${per === 1 ? "y" : "ies"} of each), ${n} layer${n === 1 ? "" : "s"}, ${fmt(tall, 1)} mm tall, for the ${CFG.printer.name}${ok ? "" : ", NOT all on the plate"}`,
    };
  }
  const base = `${designSlug()}_${needleTag()}_${pl.length}x`;
  return { name: base + "-gcode.zip", inner: base + ".gcode", text: UNB.exportGcode(cpaths, g), info };
}
// The printed line as one flat curve (mm), for choc OS's "Upload 2D curve": a fallback while the tracer's own G-code
// is being proven on the printer.
function chocDXF() {
  const d = designMM();
  if (!d) throw new Error("nothing traced yet");
  const f = st.final,
    n = f.re.length,
    x = new Float64Array(n),
    y = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    x[i] = (f.re[i] - d.b.x0) * d.k;
    y[i] = (f.im[i] - d.b.y0) * d.k;
  }
  const s = UNB.simplify(x, y, st.simplify, !st.open);
  return {
    name: designSlug() + "-dxf.zip",
    inner: designSlug() + ".dxf",
    text: UNB.exportDXF([{ x: s.x, y: s.y, closed: !st.open }], d.H),
    info: `${fmt(d.W, 1)} × ${fmt(d.H, 1)} mm, ${st.open ? "open" : "one closed curve"}, ${s.x.length} points, for choc OS`,
  };
}
$("dxfBtn").addEventListener("click", () => exportAs("chocdxf", $("gcodeMsg")));
$("gcodeBtn").addEventListener("click", () => {
  const bad = readyUI().filter((r) => r.lvl === "bad");
  if (printTraceOff()) {
    // no export anyway: the line left from the last trace isn't what the art now is
    readyOverride = false;
    setStatus($("gcodeMsg"), "bad", TRACE_OFF_PRINT);
    return;
  }
  if (bad.length && !readyOverride) {
    // a red line: say so first; a second click exports anyway
    readyOverride = true;
    setStatus(
      $("gcodeMsg"),
      "bad",
      `Not ready: ${bad.map((r) => r.text).join("; ")}. Click Export G-code again to export anyway.`
    );
    return;
  }
  readyOverride = false;
  exportAs("gcode", $("gcodeMsg"));
});

// ---------- ready to print: a checklist above Export G-code ----------
// Each line: ok (✓), warn (⚠, prints but check it) or bad (✗, likely to fail); a click opens the card to fix it.
let readyOverride = false;
// a printer with Trace off: there's no line to print (st.final is the last trace's, not the art's now)
const printTraceOff = () => !isModel() && !artForPlot() && ["drawn", "none"].includes(lineModeNow());
const TRACE_OFF_PRINT = "Trace is off: turn it on to print.";
addReadyCheck("trace-off", "bad", "Trace is off, so there's no line to print.", "Turn Trace on.");
addReadyCheck(
  "nothing-traced",
  "bad",
  "Nothing has been traced yet.",
  "Open a picture, type a text, or pick an example."
);
addReadyCheck("traced", "ok", "The line is traced: its terms and its error.", "");
addReadyCheck(
  "size-picked",
  "ok",
  "The app picked the size (inside 40 × 40 mm, settings.js defaults.size, or the smallest that fits when that's bigger).",
  "Type a size: for lettering the app's pick is usually too small."
);
addReadyCheck(
  "far-parts",
  "warn",
  "Small parts far from the rest of the picture were left out.",
  "Lower Drop far-away parts (Tracing) to keep them."
);
addReadyCheck(
  "coverage",
  "warn",
  "The line misses part of the picture's dark parts: thin or light parts may be missing.",
  "Optimize tracing (Line, Fit), a higher threshold, or a bigger size."
);
addReadyCheck(
  "drift",
  "warn",
  "Part of the line is pushed off the drawing to keep the lines a needle apart.",
  "Make it bigger."
);
addReadyCheck(
  "lines-close",
  "warn",
  "Lines come closer than the needle wants: they may run together.",
  "Make it bigger, or a finer needle."
);
addReadyCheck(
  "line-crosses",
  "warn",
  "The line crosses itself: two strands land on each other there.",
  "Crossings: remove all (Line), or Allow overlaps if it's meant to."
);
addReadyCheck(
  "small-lettering",
  "warn",
  "Part of the picture is smaller than the needle prints well: under 12 needle widths tall, or (in Outline) strokes under 3 (10 mm and 2.5 mm on the 0.84 mm needle).",
  "Bigger, a finer needle, Outline, or drop or retype the small text."
);
addReadyCheck("lines-apart", "ok", "Every line is kept a needle apart.", "");
addReadyCheck("plate", "ok", "Every copy (or piece) fits the plate.", "");
addReadyCheck(
  "copies-dont-fit",
  "warn",
  "Not every copy fits one plate: they need more than one plate.",
  "Print the plate more than once, or fewer copies."
);
addReadyCheck(
  "pieces-dont-fit",
  "warn",
  "Not every piece fits one plate: they need more than one plate.",
  "Print the plate more than once, or fewer copies."
);
addReadyCheck(
  "too-big-for-plate",
  "bad",
  "One copy is too big for the plate, or sits off it.",
  "Make it smaller, or Center on plate."
);
addReadyCheck(
  "machine-range",
  "warn",
  "A Fine-tuning box is out of range; the app uses the nearest allowed value.",
  "Change the box (Machine)."
);
addReadyCheck("layers-pending", "warn", "The layers are still being worked out.", "Wait: whenReady() does.");
addReadyCheck("too-tall", "bad", "Taller than the printer can reach.", "Fewer layers, or a lower height.");
addReadyCheck(
  "layer-time",
  "warn",
  "Some layers are too short to take their seconds to set, even at the slowest speed.",
  "A wider piece, a base, or a test print first."
);
addReadyCheck("layer-time-ok", "ok", "Every layer takes long enough to set.", "");
addReadyCheck("cartridge", "ok", "Everything on the plate fits one cartridge.", "");
addReadyCheck(
  "cartridges",
  "warn",
  "The copies need more than one cartridge.",
  "Fewer copies, or refill between them."
);
addReadyCheck(
  "cartridge-one-copy",
  "bad",
  "One copy needs more chocolate than a cartridge holds.",
  "Smaller, fewer layers, or centerline in place of outline."
);
// the ready list's lines: { lvl, text, card (the setting's card), code (READY_CHECKS), data (its numbers) }
function readyItems() {
  const out = [],
    add = (lvl, text, card, code, data) => {
      if (!READY_CHECKS[code]) console.error(`ready list: "${text}" has no registered code (${code})`);
      out.push({ lvl, text, card, code, data: data || null });
    };
  if (printTraceOff()) {
    add("bad", TRACE_OFF_PRINT, "h-fit", "trace-off");
    return out;
  }
  if (isModel() ? !st.model : !st.final) {
    add("bad", "Nothing traced yet", "h-src", "nothing-traced");
    return out;
  }
  if (!isModel()) {
    const sc = scale(),
      d = st.spacing,
      gap = st.gap * sc;
    add("ok", `Traced: ${st.N} terms, error ${fmt(st.err ? st.err.score * sc : 0)} mm`, "h-fit", "traced", {
      terms: st.N,
      errorMM: +(st.err ? st.err.score * sc : 0).toFixed(3),
    });
    if (sizePicked && Math.abs(sizePicked.widthMM - st.outW) < 0.2)
      add(
        "ok",
        `Size picked for you: ${sizePicked.mark}, ${fmt(printedW(sizePicked.widthMM), 1)} mm wide. Bigger keeps more detail (Size)`,
        "h-size",
        "size-picked",
        { widthMM: +printedW(sizePicked.widthMM).toFixed(1) }
      );
    // what the trace left out of the picture
    const far = st.walk && st.walk.dropped;
    if (far)
      add(
        "warn",
        `${far} far-away part${far === 1 ? "" : "s"} of the picture left out (Drop far-away parts, under Tracing)`,
        "h-trace",
        "far-parts",
        { parts: far }
      );
    const cv = coverageNow();
    if (cv && cv.share >= COVER_WARN)
      add(
        "warn",
        `About ${fmt(100 * cv.share, 0)}% of the picture's dark parts are more than ${fmt(st.spacing, 1)} mm from the line: thin or light parts may be missing. Try Optimize tracing (Line, Fit)`,
        "h-fit",
        "coverage",
        { share: +cv.share.toFixed(3) }
      );
    // lettering against the needle, before anyone prints it (parts.js letteringCheck)
    const lc = typeof letteringCheck === "function" ? letteringCheck() : null;
    if (lc)
      add(
        "warn",
        `${lc.parts === 1 ? "A part" : `${lc.parts} parts`} of the picture as small as ${fmt(lc.heightMM, 1)} mm tall, strokes as thin as ${fmt(lc.strokeMM, 1)} mm: the ${fmt(lineWidthMM(), 2)} mm needle wants about ${fmt(lc.minHeightMM, 0)} mm and ${fmt(lc.minStrokeMM, 1)} mm (bigger, or Outline)`,
        "h-size",
        "small-lettering",
        lc
      );
    const drift = (st.problems && st.problems.driftShare) || 0;
    if (drift >= 0.025)
      add(
        "warn",
        `${fmt(100 * drift, 0)}% of the line is pushed off the drawing to keep the spacing (bigger keeps it)`,
        "h-size",
        "drift",
        { share: +drift.toFixed(3) }
      );
    if (d > 0 && Number.isFinite(st.gap) && gap < d * 0.8)
      // (a line that crosses itself is a note, not a red line: Nicolaas, 20 December 2026)
      add(
        "warn",
        st.gap < 0.05
          ? "The line crosses itself"
          : `Lines as close as ${fmt(gap, 2)} mm (the needle wants ${fmt(d, 2)})`,
        "h-line",
        st.gap < 0.05 ? "line-crosses" : "lines-close",
        st.gap < 0.05 ? null : { closestMM: +gap.toFixed(2), wantMM: +d.toFixed(2) }
      );
    else add("ok", `Lines kept apart for the ${fmt(lineWidthMM(), 2)} mm needle`, "h-line", "lines-apart");
  }
  const lay = plateNow();
  if (lay) {
    const pl = placements(lay),
      ok = plateFits(lay, pl);
    // Not every copy fitting one plate is a note, not a red line: the plate can be printed again (Nicolaas,
    // 20 December 2026). One copy that doesn't fit at all stays red.
    const plates = (fit, n) => Math.ceil(n / Math.max(1, fit));
    if (lay.pieces)
      // a text printed as a piece per line
      ok
        ? add(
            "ok",
            `${pl.length} pieces on the plate, ${answer("piecesApart") ? "a G-code file for each part of the picture" : st.text ? "one for each line" : "one for each part"}`,
            "h-plate",
            "plate",
            { onPlate: pl.length }
          )
        : lay.fits
          ? add(
              "warn",
              `Only ${lay.fits} of ${lay.copies} pieces fit a plate: they need ${plates(lay.fits, lay.copies)} plates`,
              "h-plate",
              "pieces-dont-fit",
              { fit: lay.fits, asked: lay.copies, plates: plates(lay.fits, lay.copies) }
            )
          : add("bad", "Too big for the plate", "h-plate", "too-big-for-plate");
    else if (ok && lay.asked)
      // more copies than a plate takes, shared evenly over the plates (views.js plateNow)
      add(
        "warn",
        `${lay.asked} copies need ${lay.plates} plates: ${pl.length} on each, so print the file ${lay.plates} times`,
        "h-plate",
        "copies-dont-fit",
        { asked: lay.asked, plates: lay.plates, perPlate: pl.length, fit: pl.length }
      );
    else if (ok)
      add(
        "ok",
        `${pl.length} cop${pl.length === 1 ? "y" : "ies"} on the plate${lay.filled ? " (the plate filled)" : ""}`,
        "h-plate",
        "plate",
        {
          onPlate: pl.length,
          filled: !!lay.filled,
        }
      );
    else if (lay.fits && lay.copies > 1)
      add(
        "warn",
        `Only ${lay.fits} of ${lay.copies} copies fit a plate: they need ${plates(lay.fits, lay.copies)} plates (the file has ${lay.fits})`,
        "h-plate",
        "copies-dont-fit",
        { fit: lay.fits, asked: lay.copies, plates: plates(lay.fits, lay.copies) }
      );
    else add("bad", lay.fits ? "Off the plate" : "Too big for the plate", "h-plate", "too-big-for-plate");
  }
  ask("readyDesign", add); // what a feature checks about the design itself (features/boxes: which box it fits)
  const mi = machineIssues();
  if (mi.length)
    add(
      "warn",
      `Fine-tuning box${mi.length > 1 ? "es" : ""} out of range, using: ${mi.join(", ")}`,
      "h-machine",
      "machine-range"
    );
  const L = st.layers;
  if (!L) {
    add("warn", "Layers still being worked out", "h-layers", "layers-pending");
    return out;
  }
  const tall = L.S.h + L.stack.height,
    P = CFG.printer;
  if (P.buildHeight && tall > P.buildHeight)
    add("bad", `${fmt(tall, 1)} mm tall: more than the printer's ${P.buildHeight} mm`, "h-layers", "too-tall", {
      heightMM: +tall.toFixed(1),
      maxMM: P.buildHeight,
    });
  // (a text's pieces: the piece with the most layers too short to set)
  const lf = (L.pieces || [L])
      .map((Q) => stackFeeds(Q.stack))
      .reduce((a, f) => ((f.short || 0) > (a.short || 0) ? f : a)),
    need = layerTimeS();
  if (lf.short)
    add(
      "warn",
      `${lf.short} layer${lf.short === 1 ? "" : "s"} can't take ${need} s even at the slowest speed`,
      "h-layers",
      "layer-time",
      { layers: lf.short, seconds: need }
    );
  else add("ok", `Every layer takes at least ${need} s to set`, "h-layers", "layer-time-ok", { seconds: need });
  ask("ready", L, add); // what a feature checks about its own layers (a vase's laps, a model's overhangs)
  const c = cartridgeUse();
  if (c)
    add(
      c.ok ? "ok" : c.fit ? "warn" : "bad",
      c.ok
        ? `One cartridge (${fmt(c.total, c.total < 10 ? 1 : 0)} of ${fmt(c.V, 0)} ml)`
        : c.fit
          ? `Needs more than one cartridge: ${c.fit} of ${c.n} ${c.pieces ? "pieces" : "copies"} fit`
          : c.pieces
            ? "The first piece needs more than a cartridge"
            : "One copy needs more than a cartridge",
      c.fit && !c.ok ? "h-plate" : "h-layers",
      c.ok ? "cartridge" : c.fit ? "cartridges" : "cartridge-one-copy",
      { totalML: +c.total.toFixed(1), cartridgeML: +c.V.toFixed(0), fit: c.fit, of: c.n }
    );
  return out;
}
// How much of the picture the line reaches: the picture's dark parts read the neutral way Optimize tracing scores
// against (its inkReference: threshold 0, light smoothing), and the share of them more than one line spacing from the
// line. The error readout can't tell: it measures the line against the strokes that were traced, not against the
// picture, so a light or thin part the threshold missed doesn't count there. Worked out once per trace, after it's on
// screen.
const COVER_WARN = 0.08;
let cover = { ver: -1, share: 0 },
  coverJob = null;
function coverageNow() {
  if (!st.final || st.text || isModel() || !st.art || st.art.kind !== "picture" || !heard("inkReference")) return null;
  if (cover.ver === st.finalVer) return cover;
  if (!coverJob) coverJob = setTimeout(coverageRun, 60);
  return null;
}
async function coverageRun() {
  const ver = st.finalVer;
  try {
    const W = await working(),
      ref = answer("inkReference", W), // (optimize.js: the picture read the way Optimize tracing scores it)
      w = W.w,
      h = W.h,
      f = st.final,
      n = f.re.length,
      line = new Uint8Array(w * h);
    if (ver !== st.finalVer) return;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        x0 = f.re[i],
        y0 = f.im[i],
        steps = Math.max(1, Math.ceil(2 * Math.hypot(f.re[j] - x0, f.im[j] - y0)));
      for (let k = 0; k < steps; k++) {
        const x = Math.round(x0 + ((f.re[j] - x0) * k) / steps),
          y = Math.round(y0 + ((f.im[j] - y0) * k) / steps);
        if (x >= 0 && y >= 0 && x < w && y < h) line[y * w + x] = 1;
      }
    }
    const dist = UNB.edt(line, w, h).dist,
      far = Math.max(1.5, st.spacing / scale());
    let ink = 0,
      out = 0;
    for (let i = 0; i < w * h; i++)
      if (ref.mask[i]) {
        ink++;
        if (dist[i] > far) out++;
      }
    cover = { ver, share: ink ? out / ink : 0 };
  } catch (e) {
    cover = { ver, share: 0 };
  } finally {
    coverJob = null;
  }
  if (ver === st.finalVer && st.layers) readyUI(); // (before the layers are built, they'll call it themselves)
}
// Show a card: the step of the map that holds it (map.js)
function showCard(card) {
  const id = mapNodeOf(card.querySelector("h2").id);
  if (id) mapOpen(id);
}
// An export's message says which file was made; once the design changes it no longer describes what's on screen
const exportedFor = new Map(); // message element → the design it was made from
const exportKey = () =>
  [
    st.finalVer,
    $("designName").value,
    $("copies").value,
    $("outW").value,
    lineWidthMM(),
    isModel() && st.model ? st.model.__id || st.srcLabel : "",
  ].join("|");
function clearStaleExports() {
  for (const [el, k] of exportedFor)
    if (k !== exportKey()) {
      setStatus(el, "", "");
      exportedFor.delete(el);
    }
}
function readyUI() {
  clearStaleExports();
  const items = readyItems(),
    ul = $("readyList");
  ul.textContent = "";
  for (const r of items) {
    const li = document.createElement("li");
    li.className = r.lvl;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = r.text;
    b.title = "Go to the setting";
    b.addEventListener("click", () => {
      const card = $(r.card) && $(r.card).closest("section.card");
      if (card) showCard(card);
    });
    li.appendChild(b);
    ul.appendChild(li);
  }
  const bad = items.filter((r) => r.lvl === "bad").length,
    warn = items.filter((r) => r.lvl === "warn").length;
  $("readyVal").textContent = bad ? `${bad} to fix` : warn ? `ready · ${warn} to check` : "ready";
  $("readyVal").className = "hval " + (bad ? "bad" : warn ? "warn" : "ok");
  return items;
}
// ---------- every export keeps what made it (Nicolaas, 20 December 2026) ----------
// "When you export … capture 1) the gcode, 2) the original images or text or design, 3) the instructions that made
// the gcode, that way we can always go back and fix or update something instead of having to start over."
// Every export (G-code, DXF for choc OS, the plotter's SVG, a model's view) is one zip: the file(s) first, then the
// design (.unbroken.json: every setting, the original and the steps, so it opens in the app as it was), the original
// as it came in (the picture file, or the text or molecule), and the steps as a readable file.
const dataURLBytes = (u) => Uint8Array.from(atob(String(u).split(",")[1] || ""), (c) => c.charCodeAt(0));
// (fmtName: the kind of file; a feature adds its own with on("exportFiles"): { name, text or data + dataURL, what })
function exportBundle(f, items, fmtName) {
  const main = f.files ? f.files : [{ name: f.text ? f.inner : f.name, text: f.text != null ? f.text : f.data }],
    design = designFile(),
    slug = designSlug(),
    extra = ask("exportFiles", fmtName).flat().filter(Boolean),
    files = [...main, ...extra];
  if (design) files.push({ name: `${slug}.unbroken.json`, text: JSON.stringify(design) });
  const o = design && design.original,
    K = artKind(),
    origText = st.text ? $("textIn").value : (K && K.original && K.original()) || null;
  if (o)
    files.push({
      name: "original-" + o.name.replace(/[^\w. -]+/g, "_"),
      data: dataURLBytes(o.dataURL),
      dataURL: o.dataURL,
    });
  else if (origText != null) files.push({ name: "original.txt", text: origText });
  files.push({ name: `${slug}-steps.md`, text: stepsMarkdown(design, f, main, files, items || [], extra) });
  const name = /\.zip$/i.test(f.name) ? f.name : f.name.replace(/\.[a-z0-9]+$/i, "") + ".zip";
  return { name, files };
}
// the steps as a person (or an agent) reads them: what's in the zip, the original, each step, an agent's calls as
// code, the ready list at export, and how to change something
function stepsMarkdown(design, f, main, files, items, extra) {
  const name = $("designName").value.trim() || designSlug(),
    steps = design ? design.steps.list : designSteps(),
    calls = design ? design.steps.calls : typeof agentCallsNow === "function" ? agentCallsNow() : [],
    json = files.find((x) => /\.unbroken\.json$/.test(x.name)),
    orig = files.find((x) => /^original/.test(x.name));
  let md = `# How ${name} was made\n\nExported ${new Date().toISOString().slice(0, 16).replace("T", " ")} from Unbroken ${$("appVersion").textContent}: ${f.info || ""}.\n\n## In this zip\n\n`;
  md += main.map((m) => `- \`${m.name}\`: the file to ${/\.svg$/.test(m.name) ? "plot" : "print"}`).join("\n") + "\n";
  md += extra.map((x) => `- \`${x.name}\`: ${x.what}\n`).join("");
  if (json)
    md += `- \`${json.name}\`: the design, every setting: open it in Unbroken (File → Open design…) to change it and export again\n`;
  if (orig)
    md += `- \`${orig.name}\`: ${orig.data ? "the picture exactly as it came in" : "the text or molecule it was made from"}\n`;
  md += "- this file: the steps that made it\n\n## Steps\n\n";
  md += steps.length ? steps.map((x, i) => `${i + 1}. ${x.text}`).join("\n") + "\n" : "(none kept)\n";
  if (calls.length) {
    md += "\n## Calls (made by an agent)\n\n```js\n";
    md += calls
      .map((c) => `await unbroken.${c.call}(${(c.args || []).map((a) => JSON.stringify(a)).join(", ")});`)
      .join("\n");
    md += "\n```\n";
  }
  const notes = items.filter((r) => r.lvl !== "ok");
  md += "\n## The ready list at export\n\n";
  md += notes.length
    ? notes.map((r) => `- ${r.lvl === "bad" ? "**red**" : "note"}: ${r.text} (\`${r.code}\`)`).join("\n") + "\n"
    : "All green.\n";
  md += `\n## To change something\n\nIn the app: File → Open design… with \`${json ? json.name : "the design"}\`, change it, and export again. An agent: \`await unbroken.replay(design, { needle: "1.19" })\` (the design file's contents, and the change).\n`;
  return md;
}
async function exportAs(fmtName, msg) {
  if (fmtName === "viewsvg" && !st.model) {
    setStatus(msg, "bad", "Load a model first.");
    return;
  }
  // (plot.js: the art's lines as drawn, no trace needed)
  const asDrawn = fmtName === "svg" && ask("drawnAsIs").some(Boolean);
  if (isModel() && fmtName === "svg" && !asDrawn) {
    setStatus(
      msg,
      "bad",
      "For 2D files of a model, use Draw this view on the Art step first (it adds a line drawing of the view to the art). The Print step exports the layers."
    );
    return;
  }
  if ((fmtName === "gcode" || fmtName === "chocdxf") && printTraceOff()) {
    setStatus(msg, "bad", TRACE_OFF_PRINT);
    return;
  }
  if (isModel() && fmtName === "chocdxf") {
    setStatus(msg, "bad", "A DXF for choc OS is one flat curve; a model prints from its G-code.");
    return;
  }
  if (!st.final && !isModel() && fmtName !== "viewsvg" && !asDrawn) {
    setStatus(msg, "bad", "Nothing to export yet. Load an image with visible lines first.");
    return;
  }
  let f;
  setStatus(msg, "busy", "Making the file… (many copies, a filled base or a solid model can take a while)");
  try {
    f = await buildFile(fmtName);
  } catch (e) {
    if (e === CANCELLED) {
      setStatus(msg, "", "");
      return;
    }
    setStatus(msg, "bad", `Export failed: ${(e && e.message) || "unknown error"}`);
    return;
  }
  const B = exportBundle(f, readyItems(), fmtName),
    data = UNB.zip(B.files);
  f = { ...f, name: B.name };
  try {
    await saveFile(f.name, data);
    setStatus(msg, "ok", `Exported ${f.name} · ${f.info}`);
    exportedFor.set(msg, exportKey());
  } catch (e) {
    setStatus(msg, "bad", saveError(e, "Export") + ".");
  }
}
