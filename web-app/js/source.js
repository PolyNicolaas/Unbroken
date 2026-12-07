// Unbroken · web app · source.js
// The source the trace starts from, as the Art step hands it over (useSource): built-in samples, reading the settings,
// setting the source image, and the Text source (fonts, layout, line limits).
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

// the source is a 3D model (model.js), not a picture or text (never, with that feature off)
const isModel = () => !!$("srcModel") && $("srcModel").checked;

// The still-life sample: a vase, fruit and a cloth on a table in five flat greys, for grey levels and fills (640 × 480)
function stillLife(g) {
  const G = ["#2e2e2e", "#6a6a6a", "#9c9c9c", "#cacaca", "#f2f2f2"]; // darkest to lightest
  const shape = (fill, draw) => {
    g.fillStyle = fill;
    g.beginPath();
    draw();
    g.fill();
  };
  shape(G[4], () => g.rect(0, 0, 640, 480)); // the wall
  shape(G[3], () => g.rect(0, 330, 640, 150)); // the table top
  shape(G[1], () => g.rect(0, 448, 640, 32)); // its front edge
  // a white cloth, draped over the table's front on the right
  shape(G[4], () => {
    g.moveTo(330, 345);
    g.bezierCurveTo(420, 330, 520, 338, 610, 350);
    g.lineTo(625, 480);
    g.lineTo(560, 480);
    g.bezierCurveTo(545, 450, 520, 452, 505, 480);
    g.lineTo(380, 480);
    g.bezierCurveTo(360, 430, 345, 390, 330, 345);
  });
  shape(G[3], () => {
    // its folds
    g.moveTo(455, 352);
    g.bezierCurveTo(470, 400, 470, 440, 455, 480);
    g.lineTo(482, 480);
    g.bezierCurveTo(492, 430, 480, 390, 455, 352);
  });
  // shadows on the table
  shape(G[2], () => g.ellipse(250, 352, 120, 16, 0, 0, 7));
  shape(G[2], () => g.ellipse(445, 382, 70, 12, 0, 0, 7));
  // the vase: a body, a neck and a lip, dark, with a lighter side
  const vase = () => {
    g.moveTo(205, 350);
    g.bezierCurveTo(140, 300, 150, 200, 215, 160);
    g.bezierCurveTo(230, 150, 228, 120, 218, 95);
    g.lineTo(282, 95);
    g.bezierCurveTo(272, 120, 270, 150, 285, 160);
    g.bezierCurveTo(350, 200, 360, 300, 295, 350);
    g.closePath();
  };
  shape(G[0], vase);
  shape(G[1], () => {
    g.moveTo(190, 300);
    g.bezierCurveTo(170, 260, 175, 210, 215, 178);
    g.bezierCurveTo(200, 220, 198, 265, 215, 330);
    g.closePath();
  });
  shape(G[1], () => g.ellipse(250, 95, 34, 9, 0, 0, 7)); // the lip
  shape(G[0], () => g.ellipse(250, 95, 22, 5, 0, 0, 7)); // its opening
  // a round fruit (mid grey, a highlight) and a pear (light, its shaded side mid)
  shape(G[1], () => g.arc(405, 335, 52, 0, 7));
  shape(G[2], () => g.ellipse(390, 318, 16, 11, -0.6, 0, 7));
  shape(G[0], () => g.rect(403, 278, 5, 12)); // its stalk
  const pear = () => {
    g.moveTo(500, 382);
    g.bezierCurveTo(455, 382, 450, 330, 480, 312);
    g.bezierCurveTo(492, 304, 490, 280, 505, 272);
    g.bezierCurveTo(522, 280, 518, 304, 530, 312);
    g.bezierCurveTo(560, 330, 555, 382, 510, 382);
    g.closePath();
  };
  shape(G[3], pear);
  shape(G[2], () => {
    g.moveTo(518, 300);
    g.bezierCurveTo(550, 320, 556, 372, 512, 381);
    g.bezierCurveTo(535, 360, 538, 330, 518, 300);
  });
  shape(G[0], () => {
    g.moveTo(504, 274);
    g.lineTo(512, 252);
    g.lineTo(516, 254);
    g.lineTo(509, 275);
  });
  // a window's light on the wall
  shape(G[3], () => g.rect(40, 40, 110, 150));
  shape(G[4], () => g.rect(52, 52, 40, 60));
  shape(G[4], () => g.rect(98, 52, 40, 60));
  shape(G[4], () => g.rect(52, 118, 40, 60));
  shape(G[4], () => g.rect(98, 118, 40, 60));
}

// ---------- sample images ----------
function makeSample(kind) {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 480;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, 640, 480);
  g.strokeStyle = "#000";
  g.fillStyle = "#000";
  g.lineCap = "round";
  g.lineJoin = "round";
  if (kind === "face") {
    // a soft portrait in greys, for the patterns drawn from a picture (light and dark, not lines)
    c.width = 480;
    c.height = 640;
    g.fillStyle = "#f2f2f2";
    g.fillRect(0, 0, 480, 640);
    const r = g.createRadialGradient(225, 270, 30, 240, 300, 210);
    r.addColorStop(0, "#e6e6e6");
    r.addColorStop(1, "#4d4d4d");
    g.fillStyle = r;
    g.beginPath();
    g.ellipse(240, 305, 160, 205, 0, 0, 7);
    g.fill();
    g.fillStyle = "#1a1a1a";
    for (const x of [176, 304]) {
      g.beginPath();
      g.ellipse(x, 255, 30, 14, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = "#3a3a3a";
    g.beginPath();
    g.moveTo(240, 280);
    g.lineTo(212, 370);
    g.lineTo(258, 370);
    g.fill();
    g.beginPath();
    g.ellipse(240, 435, 62, 18, 0, 0, 7);
    g.fill();
    g.fillStyle = "#222";
    g.beginPath();
    g.ellipse(240, 115, 180, 85, 0, Math.PI, 2 * Math.PI);
    g.fill();
    g.fillRect(60, 110, 40, 260);
    g.fillRect(380, 110, 40, 260);
  } else if (kind === "still") stillLife(g);
  else if (kind === "smiley") {
    g.lineWidth = 9;
    g.beginPath();
    g.arc(320, 220, 170, 0, 7);
    g.stroke();
    g.beginPath();
    g.arc(255, 170, 22, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(385, 170, 22, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(320, 230, 95, 0.25 * Math.PI, 0.75 * Math.PI);
    g.stroke();
    g.font = "bold 64px Georgia, serif";
    g.textAlign = "center";
    g.fillText("Hi", 320, 460);
  } else if (kind === "shapes") {
    g.font = "bold 110px Georgia, serif";
    g.fillText("Fourier", 60, 140);
    for (let i = 0; i < 6; i++) {
      g.lineWidth = 5;
      g.beginPath();
      g.arc(80 + i * 96, 270, 26 + i * 4, 0, 7);
      g.stroke();
    }
    g.lineWidth = 5;
    g.strokeRect(50, 370, 540, 60);
    g.beginPath();
    g.moveTo(50, 370);
    g.lineTo(590, 430);
    g.stroke();
  } else {
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(140, 400);
    g.bezierCurveTo(150, 220, 330, 80, 520, 70);
    g.bezierCurveTo(500, 260, 340, 400, 140, 400);
    g.stroke();
    g.beginPath();
    g.moveTo(140, 400);
    g.quadraticCurveTo(320, 240, 500, 90);
    g.stroke();
    g.lineWidth = 4;
    for (const [x0, y0, x1, y1] of [
      [230, 318, 225, 245],
      [290, 266, 305, 180],
      [350, 214, 380, 140],
      [410, 163, 445, 110],
      [260, 292, 330, 330],
      [325, 240, 400, 270],
      [390, 186, 460, 200],
    ]) {
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2 + 10, (y0 + y1) / 2, x1, y1);
      g.stroke();
    }
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(140, 400);
    g.quadraticCurveTo(110, 430, 90, 450);
    g.stroke();
  }
  return c;
}

// ---------- pipeline ----------
function settings() {
  return {
    mode: document.querySelector('input[name="mode"]:checked').value,
    open: document.querySelector('input[name="loop"]:checked').value === "open",
    sens: +$("sens").value,
    blur: +$("blur").value / 10,
    minLen: +$("minLen").value,
    far: +$("far").value,
    res: workRes(),
    invert: $("invert").checked,
    loose: +$("loose").value,
    prep: {
      brightness: +$("bright").value,
      contrast: +$("contrast").value,
      bgTol: +$("bgTol").value,
      flatten: $("flatten").checked,
      bgAt: st.bgAt || null, // (source-normalised; working() turns it into px)
    },
    levels: answer("levelSettings"), // (levels.js: grey levels, or null)
  };
}

// a new source: forget what was painted, erased or placed by hand on the old one (keepCut: the cut-out stays, as it
// belongs to the picture coming in, or to the picture to go back to)
function resetHandEdits(keepCut) {
  st.erase = [];
  st.start = null;
  st.bgAt = null;
  if (!keepCut) st.cutout = null;
  ask("handEditsReset"); // (cutout.js: its card follows)
  st.zones = { cross: [], lane: [] };
  st.zoneVer = (st.zoneVer || 0) + 1;
  st.zm = {};
}
let srcCounter = 0;
function setSource(canvas, label) {
  clearTimeout(textTimer);
  ask("sourceChanged"); // a new picture: pending text and a running Optimize are for the old one
  if (document.body.dataset.src === "text") {
    document.body.dataset.src = "image";
    st.text = null;
    st.imageSource = null;
    $("sizeRow").hidden = false;
  }
  // (the same canvas back keeps its tag: undo steps and the cut-out know it by it)
  if (!canvas.__id) canvas.__id = ++srcCounter;
  st.source = canvas;
  st.rr = 0;
  st.sizeUser = false;
  st.sel = null; // a new image: proportions unknown, size back to the starting mark
  resetHandEdits(!!answer("keepCut", canvas)); // (cutout.js: the same picture again keeps its cut-out)
  if (st.penFill) st.penFill.areas = [];
  st.srcLabel = label;
  $("srcinfo").textContent = label;
  if (st.tool) exitTool();
  updateToolLabels();
  st.autoPending = true;
  launch(extract);
}

// ---------- text source ----------
// Text's size: the letter size lays the words out; the width and height boxes (and Fit inside a box) scale the letter
// height, so the print size leads and the letter size follows. The size slider is for images.
function textSizeUI(t) {
  $("sizeRow").hidden = t;
  if (t) {
    $("sizeHint").className = "hint";
    $("sizeHint").textContent =
      "Type a size, or fit it inside a box: the letter size follows (and the other way round).";
  }
}
let textWant = null; // (scaleText → buildText: the layout's width asked for)
function scaleText(f) {
  // the print f times as big: the letter size (and set gaps) with it
  if (!(f > 0) || !st.text) return;
  textWant = st.text.layout ? { w: st.text.layout.width * f, w0: st.text.layout.width, cap0: st.text.cap } : null;
  $("capH").value = +(st.text.cap * f).toFixed(2);
  for (const id of ["letterGap", "wordGap"]) if ($(id).value !== "") $(id).value = +(+$(id).value * f).toFixed(2);
  recordSoon();
  textChanged();
}
const textMode = () => $("srcText").checked;
// letter size ≥ ratio × line width to stay readable (settings.js rules)
const MIN_CAP_RATIO = CFG.rules.minLetterHeight;
function spacingMM() {
  return st.spacing;
}
// Line width in mm (Line step, Line card): the needle's inside diameter, set by the needle picked on the Print step
function lineWidthMM() {
  return Math.min(5, Math.max(0.05, +$("lineW").value || 0.84));
}
// The Text card's lettering-for-a-printer toggles, as they apply now: all off when making it for a pen plotter (the
// pen lifts between strokes, so the letters stay as the font draws them); the Chocolate font's letters are already
// the printed line, so it keeps its fixed smallest height
function textLettering() {
  const font = UNB_FONTS[$("font").value],
    on = !artForPlot();
  return {
    join: on && $("txtJoin").checked,
    snap: on && $("txtSnap").checked,
    dots: on && $("txtNoDots").checked ? "none" : "keep",
    measured: on && $("txtMeasured").checked && !font.hairline,
  };
}
// what the toggles did to this text, under them
function letteringHint(lay) {
  const el = $("letteringHint"),
    bits = [];
  if (lay.joins) bits.push(`${lay.joins} letter join${lay.joins > 1 ? "s" : ""} along the baseline`);
  if (lay.snaps) bits.push(`${lay.snaps} near-miss${lay.snaps > 1 ? "es" : ""} closed`);
  if (lay.dots) bits.push(`${lay.dots} dot${lay.dots > 1 ? "s" : ""} left out`);
  el.textContent = bits.length ? bits.join(" · ") : "";
}
let textRaisedTo = 0; // the letter size last raised to (one note per new size)
function buildText() {
  const font = UNB_FONTS[$("font").value],
    lw = spacingMM() || 1,
    ratio = MIN_CAP_RATIO[$("font").value] || MIN_CAP_RATIO.default;
  // Readability is about the printed stroke. Each letter stroke is drawn out and back as a narrow loop: two lines one
  // spacing apart, so the stroke is line width + spacing wide (2 × needle + gap). Without a spacing it's one line.
  const lineW = lineWidthMM(),
    band = spacingMM() > 0 ? lineW + spacingMM() : lineW;
  // Lettering for a printer (the Text card's toggles; a pen plotter draws the letters as the font has them)
  const L = textLettering(),
    text = ($("textIn").value || " ").split("\n").slice(0, MAX_LINES).join("\n");
  // the smallest letter size: measured from the typed letters (the size where none of their holes fills in and no
  // dot runs into its stem, each stroke as wide as the printed stroke plus the gap it needs), or a fixed number of
  // stroke widths per font (settings.js rules)
  let minCap = ratio * band,
    limit = null;
  if (L.measured) {
    const thick = band + (spacingMM() || lineW);
    let worst = 0;
    for (const ch of new Set(text))
      if (!/\s/.test(ch) && font.glyphs[ch]) {
        const r = UNB.glyphShapeMin(font, ch, L.dots);
        if (r > worst) ((worst = r), (limit = ch));
      }
    minCap = Math.max(CFG.rules.minLetterStrokes * band, worst * thick);
    if (minCap === CFG.rules.minLetterStrokes * band) limit = null;
  }
  // (a font with a smallest height of its own, mm: Desert's outlines, made as a morph's letters are)
  if (font.minCap && !artForPlot() && font.minCap > minCap) ((minCap = font.minCap), (limit = null));
  let cap = +$("capH").value || 15;
  const hint = $("capHint"),
    what =
      spacingMM() > 0
        ? `${fmt(band, 2)} mm letter stroke (two ${fmt(lineW, 2)} mm lines ${fmt(spacingMM(), 2)} mm apart)`
        : `${fmt(lineW, 2)} mm line`,
    why = L.measured
      ? limit
        ? `below it the ${limit} loses its shape (a hole fills in, or a dot runs into its stem)`
        : `as small as letters go: ${CFG.rules.minLetterStrokes} stroke widths`
      : `${ratio} stroke widths`;
  if (cap < minCap + 0.005) {
    // at (or pushed up to) the smallest: the boxes say so, and what the print really is. Pushed up by a font or text
    // change (not just sitting at the smallest), a note says so, once per new size
    if (cap < minCap - 0.5 && Math.abs(minCap - textRaisedTo) > 0.05) {
      textRaisedTo = minCap;
      toast(
        `Letters made bigger, ${fmt(cap, 1)} → ${fmt(minCap, 1)} mm tall: the smallest readable size ${L.measured ? "for these letters" : "in this font"} with this needle`,
        false,
        4500
      );
    }
    cap = minCap;
    $("capH").value = +minCap.toFixed(2);
    hint.className = "hint warn";
    hint.textContent = `At the smallest: ${fmt(minCap, 1)} mm is the smallest readable letter size ${L.measured ? "for these letters" : "in this font"} for a ${what}; ${why}. A smaller letter size, width or height comes back to this.`;
    $("sizeHint").className = "hint warn";
    $("sizeHint").textContent =
      `As small as this lettering goes with this needle (letters ${fmt(minCap, 1)} mm tall): a smaller size comes back to this. A finer needle or a plainer font goes smaller.`;
  } else {
    hint.className = "hint";
    hint.textContent = `Smallest readable letter size ${L.measured ? "for these letters" : "in this font"} for a ${what}: ${fmt(minCap, 1)} mm${L.measured && limit ? ` (the ${limit} sets it)` : ""}.`;
    textSizeUI(true);
  }
  const mode = $("txtSpacing").value === "auto" ? (font.joined ? "font" : "even") : $("txtSpacing").value;
  const TR = CFG.rules,
    gapIn = $("letterGap").value === "" ? TR.letterGapShare * cap : +$("letterGap").value;
  // letters never closer than the line spacing; made from their strokes (features/textline), two spacings
  const ribbon = !artForPlot() ? answer("textGap", font) || 0 : 0;
  const gap = Math.max(gapIn, TR.minLetterGap * lw, ribbon);
  const wordIn = $("wordGap").value === "" ? TR.wordGapShare * cap : +$("wordGap").value;
  const layAt = (cap) =>
    UNB.textLayout(text, font, {
      cap,
      spacing: mode,
      gap,
      track: 0,
      word: Math.max(wordIn, TR.minWordGap * lw, 1.5 * ribbon),
      lineGap: Math.max(1, +$("lineGap").value || 1.7),
      align: document.querySelector('input[name="align"]:checked').value,
      // (made from its letters' outlines, a font like the Chocolate lettering is joined as a morph's letters are)
      join: L.join && !(font.outlined && !artForPlot() && heard("textWalk")),
      snap: L.snap ? band : 0, // an end within a stroke's width would run into it in chocolate anyway
      dots: L.dots,
    });
  let lay = layAt(cap);
  // a size typed or fitted (scaleText): the gaps that are set in mm (a line spacing or two) don't grow with the
  // letters,
  // so the letter size is found again for the width asked for (width = a × letter size + the fixed gaps)
  const want = textWant;
  textWant = null;
  if (want && want.cap0 !== cap && lay.width > 0) {
    const a = (lay.width - want.w0) / (cap - want.cap0);
    if (a > 0) {
      const c2 = Math.max(minCap, cap + (want.w - lay.width) / a);
      if (Math.abs(c2 - cap) > 0.01) {
        cap = c2;
        $("capH").value = +cap.toFixed(2);
        lay = layAt(cap);
      }
    }
  }
  letteringHint(lay);
  if (!lay.strokes.length) {
    setChip("Type some text to trace");
    return null;
  }
  // (made from its strokes, features/textline: no picture to trace, the letters shown sharp and thin, as the font's
  // strokes are; else the picture the trace reads)
  const vec = !artForPlot() && !!answer("textVector", font);
  const ppm = Math.min(Math.max(vec ? 12 : 4, 60 / cap), 1600 / Math.max(lay.width, lay.height, 1)),
    margin = Math.max(3, 3 * lw);
  const R = UNB.rasterText(lay, ppm, margin);
  const c = document.createElement("canvas");
  c.width = R.w;
  c.height = R.h; // preview background: the letters
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, R.w, R.h);
  g.strokeStyle = "#000";
  g.lineWidth = vec ? Math.max(1, 0.25 * lw * ppm) : Math.max(1.5, 0.8 * lw * ppm);
  g.lineCap = g.lineJoin = "round";
  g.beginPath();
  for (const s2 of lay.strokes) {
    for (let i = 0; i < s2.length; i += 2) {
      const x = s2[i] * ppm + margin * ppm,
        y = s2[i + 1] * ppm + margin * ppm;
      i ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    if (s2.length === 2) g.lineTo(s2[0] * ppm + margin * ppm + 0.1, s2[1] * ppm + margin * ppm);
  }
  g.stroke();
  // each line with letters, by its text (a piece per line on the Print step, pieces.js)
  const typed = ($("textIn").value || " ").split("\n");
  const lineNames = [...new Set(lay.lineOf)].sort((a, b) => a - b).map((i) => (typed[i] || "").trim());
  st.text = { ...R, cap, layout: lay, lineNames };
  return c;
}
let textTimer = null;
function textChanged() {
  fontMenu(); // config.js: the font list follows the text (fonts missing one of its letters set apart)
  clearTimeout(textTimer);
  textTimer = setTimeout(() => {
    if (!textMode()) return artTextChanged(); // art.js: the text is one of several layers, drawn into the art
    const c = buildText();
    if (!c) return lineGone(); // (no text: the old one's line goes, buildText says what to do)
    c.__id = ++srcCounter;
    st.source = c;
    st.sel = null;
    st.wk = null;
    st.srcLabel = `${UNB_FONTS[$("font").value].label.split(" (")[0]} · ${fmt(st.text.cap, 1)} mm`;
    $("srcinfo").textContent = st.srcLabel;
    st.autoPending = true;
    schedule(extract);
  }, 150);
}
// What the trace starts from, as the Art step's Input switch decides it (art.js sets the switch first): "picture" (a
// picture to trace: an image, or a pattern drawn as one), "text" (traced from its font strokes) or "model" (a 3D model,
// sliced on the Print step)
function useSource(kind, canvas, label) {
  clearTimeout(textTimer);
  ask("sourceChanged"); // a text change or an Optimize run still going is for the old source
  if (st.tool) exitTool();
  if (kind === "model") {
    st.text = null;
    textSizeUI(false);
    ask("modelEnter"); // (model.js)
    return;
  }
  if (kind === "text") {
    const was = document.body.dataset.src === "text";
    document.body.dataset.src = "text";
    if (!was) resetHandEdits(true); // (a cut-out is the picture's: unused by the text, there when it's back)
    textSizeUI(true);
    textChanged();
    return;
  }
  document.body.dataset.src = "image";
  st.text = null;
  textSizeUI(false);
  setSource(canvas, label);
  syncSizeUI();
}
// The text drawn as a picture: the canvas, and its strokes in canvas px (for
// plotting the art as drawn). The text on screen (st.text) is left as it was.
function textPicture() {
  const keep = st.text,
    c = buildText(),
    T = st.text;
  st.text = keep;
  if (!c || !T) return null;
  const k = T.ppm,
    m = T.margin;
  return {
    canvas: c,
    strokes: T.layout.strokes.map((s2) => s2.map((v) => (v + m) * k)),
    lw: Math.max(1.5, 0.8 * (spacingMM() || 1) * k), // as buildText draws them
  };
}
const MAX_LINES = CFG.rules.maxTextLines;
$("textIn").setAttribute("aria-label", `Text to trace (up to ${MAX_LINES} lines)`);
function limitLines() {
  // text is limited to rules.maxTextLines lines (settings.js, 12); extra line breaks are dropped
  const el = $("textIn"),
    lines = el.value.split("\n");
  if (lines.length > MAX_LINES) {
    const pos = el.selectionStart,
      keep = lines.slice(0, MAX_LINES - 1).concat([lines.slice(MAX_LINES - 1).join(" ")]);
    el.value = keep.join("\n");
    el.selectionStart = el.selectionEnd = Math.min(pos, el.value.length);
  }
  const n = el.value.split("\n").length;
  $("lineCount").textContent =
    `${n} of ${MAX_LINES} lines` + (n > 1 && $("textPieces").value !== "one" ? ` · ${n} pieces` : "");
  $("lineCount").title =
    n > 1
      ? "On the Print step each line prints as a piece of its own, or joined into one (Plate card, Lines of text)"
      : "";
  $("lineCount").style.color = n >= MAX_LINES ? "var(--warn)" : "";
}
$("textIn").addEventListener("keydown", (e) => {
  if (e.key === "Enter" && $("textIn").value.split("\n").length >= MAX_LINES) e.preventDefault();
});
$("textIn").addEventListener("input", limitLines);
for (const id of ["textIn", "capH", "letterGap", "wordGap", "lineGap"]) $(id).addEventListener("input", textChanged);
for (const id of ["font", "txtSpacing"]) $(id).addEventListener("change", textChanged);
// config.js
// a style tab tapped: the list narrows to it, and if the font in use isn't one, the first that is (and can write the
// text) takes its place
document.querySelectorAll('input[name="fontStyle"]').forEach((r) =>
  r.addEventListener("change", () => {
    fontMenu();
    const want = r.value,
      sel = $("font");
    if (want === "all" || !UNB_FONTS[sel.value] || UNB_FONTS[sel.value].style === want) return;
    const first = [...sel.options].find((o) => !o.disabled && UNB_FONTS[o.value] && UNB_FONTS[o.value].style === want);
    if (!first) return;
    sel.value = first.value;
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  })
);
for (const id of ["txtJoin", "txtSnap", "txtMeasured", "txtNoDots"]) $(id).addEventListener("change", textChanged);
// the lettering toggles are for a printer: hidden (and not applied) when making it for a pen plotter
// (artForPlot is defined later, in patterns.js)
const letteringShown = () => ($("txtPrintOpts").hidden = $("artForPlot").checked);
document.querySelectorAll('input[name="artFor"]').forEach((r) =>
  r.addEventListener("change", () => {
    letteringShown();
    if (st.text && textMode()) textChanged(); // only typed text changes with them
  })
);
letteringShown();
document.querySelectorAll('input[name="align"]').forEach((r) => r.addEventListener("change", textChanged));

// source-normalized (u,v) <-> working pixels
const toWork = ([u, v], c = st.crop) => {
  return [(u * st.source.width - c.sx) * c.kx, (v * st.source.height - c.sy) * c.ky];
};
const fromWork = (x, y, c = st.crop) => {
  return [(c.sx + x / c.kx) / st.source.width, (c.sy + y / c.ky) / st.source.height];
};
