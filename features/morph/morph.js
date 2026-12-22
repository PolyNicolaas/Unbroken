// Unbroken · web app · morph.js
// A morph: a shape at the bottom that changes into another at the top as the wall rises. Both ends are drawn on one
// canvas, seen from above (Nicolaas, 28 November 2026: "get rid of the predrawn outlines and make it so you can draw
// your own … a draw or letter for the bottom and draw and letter for the top. You just set the size of the canvas";
// "drop all shapes, let's keep it simple and just follow the walls"; "rotation is still good").
// Each end is a drawing (strokes, made one printable outline: UNB.morphDrawing — a closed stroke is a shape, an open
// one a line made a wall's width, pieces joined, holes slit open) or letters (UNB.morphLetter, filling the canvas).
// Both are kept where and how big they were drawn: the canvas's middle is the morph's axis, and its size (mm) is the
// piece's. The walls go straight from each point of the bottom to its partner at the top (no profile, no rim).
// Its tools: Bottom, Top (each Draw or Letters), Size (the canvas and the height), Change (where the change happens,
// how the ends pair, the turn: Auto finds the smallest that prints; twist and lean). The check (UNB.morphCheck, in its
// own background engine) says whether it prints, and how tall it would need to be.
// The design keeps the canvas as vaseCur.pad: { size (mm), font, solid, bottom, top }, each end { mode: "draw" |
// "letters", strokes ([x0, y0, x1, y1, …] in canvas units: −0.5…0.5 across, y up), text }.
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

const MORPH_TURNS_HINT = "no turn, then 20°, 45°, 90° and 180°";
// its own background engine: the shared ones' jobs are cancelled when the trace or the step changes
const MORPH_ENG = makeEngine("morph");
on("engines", () => MORPH_ENG); // main.js: busy while a morph is checked
let morphRes = null, // the last check: { key, r (UNB.morphCheck's answer) }
  morphRun = 0;
const morphD = () => Math.max(lineWidthMM(), spacingMM() || 0);
// a hint's class set, keeping the rail's part-off (a tool showing one part of a card hides the rest with it)
const hintClass = (el, cls) => {
  const off = el.classList.contains("part-off");
  el.className = cls;
  if (off) el.classList.add("part-off");
};

// ---------- a morph is its own design ----------
// in use: the 3D model input, a vase with a shape at the top
const morphOn = () => !!(st.art.kind === "model" && st.model && st.model.vase && st.model.vase.planTop);
on("artKind", () => (morphOn() ? { kind: "morph", cap: "Morph" } : null));
// its name (the print's name until one is typed, the file's, the preview's label): "morph A to B", "morph A", "morph"
on("vaseName", (V) => {
  if (!V.planTop) return null;
  const P = V.pad,
    t = (E) => (E && E.mode === "letters" && E.text ? E.text.replace("/", "") : "");
  if (!P) return V.planTop.letter ? `morph ${V.planTop.letter}` : "morph";
  const a = t(P.bottom),
    b = t(P.top);
  return a && b ? `morph ${a} to ${b}` : b ? `morph ${b}` : a ? `morph ${a}` : "morph";
});
// the vase's own shape at the rim (Same, Circle, …) is a morph's job now: never on a vase's tools
{
  const lab = $("vaseTopVal").closest(".lab"),
    end = document.querySelector("#vaseBox .vr-round");
  for (let el = lab; el; el = el.nextElementSibling) {
    el.dataset.part = "vtop-off";
    if (el === end) break;
  }
}
const padWords = (E) =>
  !E
    ? ""
    : E.mode === "letters"
      ? E.text
        ? `${E.text.replace("/", "").length > 1 ? "the letters" : "the letter"} ${E.text}`
        : "letters: type some"
      : E.strokes && E.strokes.length
        ? "a drawing"
        : "draw it";
addMapNode("mbottom", {
  icon: "shape",
  cap: "Bottom",
  step: "art",
  cards: ["h-morph"],
  part: "mbottom",
  val: () => padWords(padOf() && padOf().bottom),
});
addMapNode("mtop", {
  icon: "text",
  cap: "Top",
  step: "art",
  cards: ["h-morph"],
  part: "mtop",
  val: () => padWords(padOf() && padOf().top),
});
addMapNode("msize", {
  icon: "size",
  cap: "Size",
  step: "art",
  cards: ["h-morph"],
  part: "msize",
  val: () => (padOf() ? `${padOf().size} mm, ${fmt(vaseCur.height, 0)} mm tall` : ""),
});
addMapNode("mchange", {
  icon: "change",
  cap: "Change",
  step: "art",
  cards: ["h-model"],
  part: "mchange",
  val: () => {
    const v = morphVerdict();
    return v ? (v.cls === "ok" ? "prints" : "too short") : "";
  },
});
MAP_SHAPERS.push((S) => {
  // (map.js loads after the features: the icon is added when the map is first drawn; a wall rising into a shape)
  MAP_ICONS.morph ||= "M5 20h14M7 20c0-4 2-6 2-9M17 20c0-4-2-6-2-9M8 3h8l-2 8h-4z";
  MAP_ICONS.change ||= "M4 20h16M12 17V5M8 9l4-4 4 4"; // (Change: up the wall)
  if (morphOn()) S.down.art = ["mbottom", "mtop", "msize", "mchange"];
});

// ---------- every morph pairs corner to corner, each lap kept apart ----------
on("vaseSending", (V) => {
  const Q = V.planTop;
  if (!Q) return;
  if (Q.match !== "even") Q.match = "corners";
  Q.keepApart = true;
  morphCheckSoon();
});

// ---------- the canvas: both ends, drawn or lettered ----------
// the lettering a letter is made from: the Chocolate font, or one of the morph fonts (morph-fonts.js: display fonts
// made bold enough to print, each letter one closed outline)
const MORPH_FONTS = Object.assign({ chocolate: UNB_FONTS.chocolate }, window.UNB_MORPH_FONTS || {});
const morphFontLabel = (k) => (k === "chocolate" ? "Chocolate" : (MORPH_FONTS[k] && MORPH_FONTS[k].label) || k);
let morphFont = "chocolate"; // (the one picked)
// a new morph: a round shape drawn at the bottom (clear it and draw your own), the letter A on top, 40 mm, 20 mm tall
const padCircle = (r = 0.3) => {
  const s = [];
  for (let i = 0; i <= 48; i++)
    s.push(+(r * Math.cos((2 * Math.PI * i) / 48)).toFixed(4), +(r * Math.sin((2 * Math.PI * i) / 48)).toFixed(4));
  return s;
};
const padNew = () => ({
  size: 40,
  font: morphFont,
  solid: false,
  bottom: { mode: "draw", strokes: [padCircle()], text: "", font: morphFont },
  top: { mode: "letters", strokes: [], text: "A", font: morphFont },
});
// each end has its own lettering (E.font; a morph made before that has one for both, P.font)
const fontOf = (P, E) => (E && MORPH_FONTS[E.font] ? E.font : MORPH_FONTS[P.font] ? P.font : "chocolate");
// the end the lettering picker is for: the open tool's (Top or Bottom), else the end that has letters
function fontEnd(P) {
  const k =
    document.body.dataset.tool === "mtop"
      ? "top"
      : document.body.dataset.tool === "mbottom"
        ? "bottom"
        : P.top.mode === "letters"
          ? "top"
          : "bottom";
  return P[k];
}
const padOf = () => vaseCur && vaseCur.pad;
// letters typed: capitals, digits, ! and ?, up to UNB.MORPH_MAX on one line; a "/" starts a second line (touching the
// first), then up to UNB.MORPH_MAX2 in all (what else is typed is left out)
function morphChars(v) {
  let out = "",
    n = 0,
    slash = false;
  for (const c of String(v || "").toUpperCase()) {
    if (c === "/" && !slash && n > 0) {
      slash = true;
      out += c;
    } else if (UNB.MORPH_CHARS.includes(c) && n < (slash ? UNB.MORPH_MAX2 : UNB.MORPH_MAX)) {
      out += c;
      n++;
    }
  }
  return out;
}
// (as made: no "/" at the end, a "/" between lines is the engine's line break)
const morphText = (v) => morphChars(v).replace(/\/$/, "");

// One end as an outline in mm on the canvas (its middle at 0, 0; y up), kept by what makes it: { x, y } or a reason
// ({ why }). Letters fill the canvas (80% of it, either way); a drawing is as drawn.
const padCache = new Map();
// mirrored (E.mirror: flipped left to right about the canvas's middle): the bottom is read from below, so letters
// there read backwards unless flipped (Nicolaas, 28 November 2026: "one of the sides has to be mirrored … to be read
// from both sides")
function padOutline(P, E) {
  const O = padOutlineAsMade(P, E);
  if (!E.mirror || !O || O.why) return O;
  return Object.assign({}, O, { x: O.x.map((v) => -v).reverse(), y: O.y.slice().reverse() });
}
function padOutlineAsMade(P, E) {
  const S = P.size,
    d = morphD(),
    font = fontOf(P, E),
    key = JSON.stringify([
      E.mode,
      E.mode === "letters" ? morphText(E.text) : E.strokes,
      S,
      font,
      !!P.solid,
      +d.toFixed(3),
    ]);
  if (padCache.has(key)) return padCache.get(key);
  let out;
  if (E.mode === "letters") {
    const t = morphText(E.text).replace("/", "\n"),
      F = MORPH_FONTS[font] || UNB_FONTS.chocolate;
    if (!t) out = { why: "Type a letter, a number or a word (up to 4 on a line; a / starts a second line)." };
    else {
      const L0 = UNB.morphLetter(t, F, { cap: 20, d, solid: !!P.solid });
      if (!L0) out = { why: `“${E.text}” isn't something the morph can letter.` };
      else {
        const w0 = Math.max(...L0.x) - Math.min(...L0.x),
          h0 = Math.max(...L0.y) - Math.min(...L0.y),
          cap = Math.max(MORPH_MIN_CAP, Math.min(150, 20 * Math.min((0.8 * S) / w0, (0.8 * S) / h0)));
        const L = UNB.morphLetter(t, F, { cap, d, solid: !!P.solid });
        if (!L || L.loops !== 1)
          out = { why: `“${E.text}” didn't come out as one outline at this size: make the canvas bigger.` };
        else {
          const cx = (Math.max(...L.x) + Math.min(...L.x)) / 2,
            cy = (Math.max(...L.y) + Math.min(...L.y)) / 2;
          out = { x: L.x.map((v) => v - cx), y: L.y.map((v) => v - cy), cap };
        }
      }
    }
  } else {
    const strokes = (E.strokes || []).map((s) => s.map((v) => v * S));
    if (!strokes.length) out = { why: "Draw it on the canvas: a shape, a line, a doodle (seen from above)." };
    else {
      const L = UNB.morphDrawing(strokes, { d });
      out =
        L && L.loops === 1
          ? { x: L.x, y: L.y }
          : { why: "That didn't come out as one outline: draw it a little bigger." };
    }
  }
  if (padCache.size > 40) padCache.clear();
  padCache.set(key, out);
  return out;
}
// Both ends made and put on the morph: about the canvas's middle at one scale (the furthest either reaches), so the
// walls run straight from each point of the bottom to its partner on top. record: an undo step.
// letters are at least this tall (mm): smaller, a word's letters run into one blob
// (17: every letter and digit of all three letterings makes at 17 mm and up; at 14 some didn't, I J O S U 8 in
// Chocolate, C D I N S U 0 in Desert, and Grand's F at 15 and 16: the 29 November 2026 sweep)
const MORPH_MIN_CAP = 17;
// the canvas a lettered end needs, at the least (mm, in 5s): its letters MORPH_MIN_CAP tall in 80% of it
function padRoom(P, E) {
  const t = E.mode === "letters" && morphText(E.text).replace("/", "\n");
  if (!t) return 0;
  const F = MORPH_FONTS[fontOf(P, E)] || UNB_FONTS.chocolate,
    lay = UNB.textLayout(t, F, {
      cap: MORPH_MIN_CAP,
      join: false,
      dots: "keep",
      spacing: "even",
      gap: 1.6 * morphD(),
      word: 0.6 * MORPH_MIN_CAP,
      lineGap: 0.98,
      align: "center",
    });
  return Math.ceil((Math.max(lay.width, lay.height) + 2 * morphD()) / 0.8 / 5) * 5;
}
function padBuild(record) {
  const P = padOf();
  if (!P) return false;
  // (a word needs room: the canvas grows to it, and says so)
  const need = Math.min(150, Math.max(padRoom(P, P.bottom), padRoom(P, P.top)));
  let grew = "";
  if (need > P.size) {
    P.size = need;
    grew = `The canvas grew to ${need} mm so the letters are at least ${MORPH_MIN_CAP} mm tall.`;
  }
  const A = padOutline(P, P.bottom),
    B = padOutline(P, P.top);
  $("mdBotMsg").textContent = A.why || (grew && P.bottom.mode === "letters" ? grew : "");
  $("mdTopMsg").textContent = B.why || (grew && P.top.mode === "letters" ? grew : "");
  // (classList, not className: the rail's part-off is on them too)
  $("mdBotMsg").classList.toggle("warn", !!A.why);
  $("mdTopMsg").classList.toggle("warn", !!B.why);
  padDrawAll();
  if (A.why || B.why) {
    morphLabels();
    return false;
  }
  let R = 0;
  for (const O of [A, B]) for (let i = 0; i < O.x.length; i++) R = Math.max(R, Math.hypot(O.x[i], O.y[i]));
  const about = { x: 0, y: 0, reach: R },
    la = UNB.vaseLineLoop(A.x, A.y, about),
    lb = UNB.vaseLineLoop(B.x, B.y, about);
  if (!la || !lb) return false;
  const was = vaseCur.planTop,
    end = (E, O) =>
      E.mode === "letters"
        ? { letter: morphText(E.text), cap: +O.cap.toFixed(1), font: fontOf(P, E), solid: !!P.solid }
        : {},
    topKey = JSON.stringify([P.top, P.size, fontOf(P, P.top), P.solid]), // (P.top holds its mirror too)
    first = !was;
  vaseCur.plan = Object.assign(
    { kind: "drawing", loop: la.loop, exact: true, keep: true, round: 0, sides: 6, depth: 0.3 },
    end(P.bottom, A)
  );
  vaseCur.planTop = Object.assign(
    {
      kind: "drawing",
      loop: lb.loop,
      exact: true,
      keep: true,
      round: 0,
      match: was && was.match === "even" ? "even" : "corners",
      keepApart: true,
      // (the turn found for this top is kept while only the bottom changes)
      turn: was && was.padKey === topKey ? +was.turn || 0 : 0,
      auto: !(was && was.auto === false),
      padKey: topKey,
      sides: 6,
      depth: 0.3,
    },
    end(P.top, B)
  );
  vaseCur.profile = [
    [0, +R.toFixed(2)],
    [1, +R.toFixed(2)],
  ];
  if (first) {
    // a morph's corners and slits leave no room for a texture or a movement on the wall: both off
    vaseCur.move = Object.assign(vaseCur.move, { kind: "none" });
    vaseCur.texture = Object.assign(vaseCur.texture, { kind: "none" });
    vaseCur.rim = Object.assign(vaseCur.rim || {}, { kind: "none" });
  }
  // a word takes about as much height as it is wide (raised to that, never lowered): 60–150 mm
  const word = [P.bottom, P.top].some((E) => E.mode === "letters" && morphText(E.text).replace("/", "").length > 1);
  if (word) vaseCur.height = Math.max(vaseCur.height, Math.max(60, Math.min(150, Math.round(2 * R))));
  vaseSend(record);
  vaseUI();
  return true;
}

// ---------- drawing on it ----------
// canvas units: −0.5…0.5 across, y up; on screen the canvas fills its box (square)
const PADS = { bottom: { cv: "mdBotPad", other: "top" }, top: { cv: "mdTopPad", other: "bottom" } };
function padDraw(which) {
  const cv = $(PADS[which].cv),
    P = padOf();
  if (!cv || !cv.getClientRects().length) return;
  const css = getComputedStyle(document.body),
    col = (n, f) => (css.getPropertyValue(n) || f).trim(),
    dpr = window.devicePixelRatio || 1,
    W = cv.clientWidth;
  if (cv.width !== Math.round(W * dpr)) cv.width = cv.height = Math.round(W * dpr);
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, W, W);
  if (!P) return;
  const S = P.size,
    X = (u) => W / 2 + u * W,
    Y = (v) => W / 2 - v * W;
  // grid: every 5 mm, darker every 10; the middle (the axis) marked
  for (let mm = 5; mm < S / 2 + 1e-9; mm += 5)
    for (const sgn of [-1, 1]) {
      const u = (sgn * mm) / S;
      g.strokeStyle = col("--rule", "#ddd");
      g.globalAlpha = mm % 10 ? 0.35 : 0.8;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X(u), 0);
      g.lineTo(X(u), W);
      g.moveTo(0, Y(u));
      g.lineTo(W, Y(u));
      g.stroke();
    }
  g.globalAlpha = 1;
  g.strokeStyle = col("--muted", "#888");
  g.beginPath();
  g.moveTo(X(0) - 5, Y(0));
  g.lineTo(X(0) + 5, Y(0));
  g.moveTo(X(0), Y(0) - 5);
  g.lineTo(X(0), Y(0) + 5);
  g.stroke();
  const outline = (E, style, width, dash) => {
    const O = padOutline(P, E);
    if (!O || O.why) return;
    g.setLineDash(dash || []);
    g.strokeStyle = style;
    g.lineWidth = width;
    g.beginPath();
    for (let i = 0; i < O.x.length; i++) g[i ? "lineTo" : "moveTo"](X(O.x[i] / S), Y(O.y[i] / S));
    g.closePath();
    g.stroke();
    g.setLineDash([]);
  };
  // the other end, faint and dashed (to draw this one to it)
  g.globalAlpha = 0.55;
  outline(P[PADS[which].other], col("--muted", "#888"), 1.2, [4, 4]);
  g.globalAlpha = 1;
  const E = P[which];
  // what was drawn (thin), then the outline it makes (what prints: the accent)
  if (E.mode === "draw")
    for (const s of E.strokes.concat(padLive && padLive.which === which ? [padLive.s] : [])) {
      g.strokeStyle = col("--ink", "#222");
      g.globalAlpha = 0.6;
      g.lineWidth = 1.5;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      const mx = E.mirror ? -1 : 1;
      for (let i = 0; i < s.length; i += 2) g[i ? "lineTo" : "moveTo"](X(mx * s[i]), Y(s[i + 1]));
      if (s.length === 2) g.lineTo(X(mx * s[0]) + 0.1, Y(s[1]));
      g.stroke();
      g.globalAlpha = 1;
    }
  if (!(padLive && padLive.which === which)) outline(E, col("--accent", "#b0703a"), 2);
}
function padDrawAll() {
  padDraw("bottom");
  padDraw("top");
}
let padLive = null; // the stroke being drawn: { which, s, id }
for (const which of ["bottom", "top"]) {
  const cv = $(PADS[which].cv);
  const at = (e) => {
    const r = cv.getBoundingClientRect();
    // (a mirrored end: the canvas shows it flipped, so what's drawn is kept the other way round)
    const m = padOf() && padOf()[which].mirror ? -1 : 1;
    return [
      +(m * ((e.clientX - r.left) / r.width - 0.5)).toFixed(4),
      +(0.5 - (e.clientY - r.top) / r.height).toFixed(4),
    ];
  };
  cv.addEventListener("pointerdown", (e) => {
    const P = padOf();
    if (!P || P[which].mode !== "draw" || (e.pointerType === "mouse" && e.button !== 0)) return;
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    padLive = { which, s: at(e), id: e.pointerId };
    padDraw(which);
  });
  cv.addEventListener("pointermove", (e) => {
    if (!padLive || padLive.id !== e.pointerId) return;
    const [u, v] = at(e),
      s = padLive.s,
      P = padOf();
    // (a point every 0.4 mm or so)
    if (Math.hypot(u - s[s.length - 2], v - s[s.length - 1]) * P.size < 0.4) return;
    s.push(Math.max(-0.5, Math.min(0.5, u)), Math.max(-0.5, Math.min(0.5, v)));
    padDraw(which);
  });
  const end = (e) => {
    if (!padLive || padLive.id !== e.pointerId) return;
    const s = padLive.s;
    padLive = null;
    // a tap is a dot: a little round shape
    padOf()[which].strokes.push(s.length >= 4 ? s : padCircle(1.5 / padOf().size).map((v, i) => v + s[i % 2]));
    padBuild(true);
  };
  cv.addEventListener("pointerup", end);
  cv.addEventListener("pointercancel", end);
}
for (const [which, k] of [
  ["bottom", "Bot"],
  ["top", "Top"],
]) {
  $(`md${k}Undo`).addEventListener("click", () => {
    const E = padOf() && padOf()[which];
    if (!E || !E.strokes.length) return;
    E.strokes.pop();
    padBuild(true);
  });
  $(`md${k}Clear`).addEventListener("click", () => {
    const E = padOf() && padOf()[which];
    if (!E || !E.strokes.length) return;
    E.strokes = [];
    padBuild(true);
  });
  for (const mode of ["draw", "letters"])
    $(`md${k}${mode === "draw" ? "Draw" : "Letters"}`).addEventListener("change", () => {
      const P = padOf();
      if (!P) return;
      P[which].mode = mode;
      if (mode === "letters" && !P[which].text) P[which].text = which === "top" ? "A" : "B";
      padBuild(true);
    });
  // (typed: made after a short pause, since a word takes a second or two to make)
  let timer = 0;
  $(`md${k}Text`).addEventListener("input", () => {
    const inp = $(`md${k}Text`),
      v = morphChars(inp.value);
    inp.value = v;
    clearTimeout(timer);
    const P = padOf();
    if (!P || !v) return;
    timer = setTimeout(
      () => {
        P[which].text = v;
        padBuild(true);
      },
      v.length > 1 ? 500 : 150
    );
  });
  $(`md${k}Text`).maxLength = UNB.MORPH_MAX2 + 1;
}
// Mirror: each end flipped left to right (the top's turn found again)
for (const [which, k] of [
  ["bottom", "Bot"],
  ["top", "Top"],
])
  $(`md${k}Mirror`).addEventListener("change", () => {
    const P = padOf();
    if (!P) return;
    P[which].mirror = $(`md${k}Mirror`).checked;
    if (vaseCur.planTop) vaseCur.planTop.padKey = "";
    padBuild(true);
  });
// Solid letters: the counters filled (an O a solid shape): every lettered end made again with it
$("moSolid").addEventListener("change", () => {
  const P = padOf();
  if (!P) return;
  P.solid = $("moSolid").checked;
  padBuild(true);
});
// the canvas's size: everything on it with it (the piece's size); the height
$("mdSize").addEventListener("input", () => {
  const P = padOf();
  if (!P) return;
  P.size = +$("mdSize").value;
  morphSizeLabels();
  padDrawAll();
});
$("mdSize").addEventListener("change", () => padBuild(true));
$("mdHeight").addEventListener("input", () => {
  vaseCur.height = +$("mdHeight").value;
  morphSizeLabels();
  vaseSend(false);
});
$("mdHeight").addEventListener("change", () => vaseSend(true));
function morphSizeLabels() {
  const P = padOf();
  if (!P) return;
  $("mdSizeVal").textContent = `${P.size} × ${P.size} mm`;
  $("mdHeightVal").textContent = `${fmt(vaseCur.height, 0)} mm tall`;
}
// the panel opened or the window resized: the canvases drawn at their size
new ResizeObserver(() => padDrawAll()).observe($("mdBotPad"));
new ResizeObserver(() => padDrawAll()).observe($("mdTopPad"));

// one letter (or number) into another, from the 3D menu and the A into B example
function morphLetters(a, b) {
  if (!(st.model && st.model.vase && st.model.vase.planTop)) $("mfMorph").checked = true;
  const P = padNew();
  P.bottom = { mode: "letters", strokes: [], text: a };
  P.top = { mode: "letters", strokes: [], text: b };
  morphStart(P);
}
// a morph from a pad: the vase in use (or a new one) made into it
function morphStart(P) {
  if (st.art.kind !== "model") artUse("model");
  vaseCur = st.model && st.model.vase ? structuredClone(st.model.vase) : UNB.vaseDefaults();
  if (!vaseCur.planTop) vaseCur.height = 20;
  vaseCur.pad = P;
  vaseCur.planTop = null; // (a new morph: the turn found again)
  if (padBuild(true) && typeof mapOpen === "function") mapOpen("mtop");
  $("mfMorph").checked = true;
}

// ---------- the lettering ----------
// the lettering: the picked font's buttons (made here, one per font), the letter made again from it
{
  const box = $("moFonts");
  for (const k of Object.keys(MORPH_FONTS)) {
    const id = `moFont-${k}`,
      inp = document.createElement("input"),
      lab = document.createElement("label");
    Object.assign(inp, { type: "radio", name: "moFont", id, value: k, checked: k === "chocolate" });
    lab.htmlFor = id;
    lab.className = "mo-font";
    lab.innerHTML = `<svg viewBox="0 0 10 10" aria-hidden="true"><path/></svg><span>${morphFontLabel(k)}</span>`;
    if (MORPH_FONTS[k].from) lab.title = `${morphFontLabel(k)}: ${MORPH_FONTS[k].from}`;
    box.append(inp, lab);
    inp.addEventListener("change", () => {
      if (!inp.checked) return;
      morphFont = k;
      const P = padOf();
      if (P) {
        // only this end's letters change: if they no longer fit with the other end, it says so here, and nothing else
        // moves
        fontEnd(P).font = k;
        padBuild(true);
      }
    });
  }
}

// the picker shows the lettering of the end being worked on (Top or Bottom tool)
function morphFontSync(P) {
  P = P || padOf();
  if (!P) return;
  morphFont = fontOf(P, fontEnd(P));
  const fb = $(`moFont-${morphFont}`);
  if (fb) fb.checked = true;
  $("moFontVal").textContent = morphFontLabel(morphFont);
  const E = fontEnd(P);
  if (E.mode === "letters" && E.text) morphFontPics(E.text[0]);
}
new MutationObserver(() => morphFontSync()).observe(document.body, {
  attributes: true,
  attributeFilter: ["data-tool"],
});

// each lettering's button shows the letter in it (the font's own outlines, as drawn: not yet made one line)
function morphFontPics(ch) {
  ch = (ch || "A").toUpperCase();
  for (const k of Object.keys(MORPH_FONTS)) {
    const lab = document.querySelector(`label[for="moFont-${k}"]`),
      g = MORPH_FONTS[k].glyphs[ch] || MORPH_FONTS[k].glyphs.A;
    if (!lab || !g) continue;
    const L = g[1].split("|").map((st) =>
      st
        .trim()
        .split(/\s+/)
        .map((q) => q.split(",").map(Number))
    );
    const xs = L.flat().map((q) => q[0]),
      ys = L.flat().map((q) => q[1]),
      x0 = Math.min(...xs),
      y1 = Math.max(...ys),
      w = Math.max(...xs) - x0,
      h = y1 - Math.min(...ys),
      sc = 9 / Math.max(w, h, 1),
      ox = (10 - w * sc) / 2,
      oy = (10 - h * sc) / 2;
    const d = L.map(
      (P) =>
        P.map(
          ([x, y], i) => `${i ? "L" : "M"}${(ox + (x - x0) * sc).toFixed(2)} ${(oy + (y1 - y) * sc).toFixed(2)}`
        ).join("") + (k === "chocolate" ? "" : "Z")
    ).join("");
    const path = lab.querySelector("path");
    path.setAttribute("d", d);
    path.classList.toggle("hair", k === "chocolate");
  }
}
morphFontPics("A");

// ---------- a traced line as an end (the Line tool: Make a morph from this line; Use as the top shape) ----------
// The traced line, as drawn, on the canvas (made big enough for it: a canvas a fifth wider than the line, in 5 mm)
function morphLineStroke() {
  const F = st.final;
  if (!F || !F.re || F.re.length < 8) return null;
  const k = scale(),
    xs = Array.from(F.re, (v) => v * k),
    ys = Array.from(F.im, (v) => -v * k),
    cx = (Math.max(...xs) + Math.min(...xs)) / 2,
    cy = (Math.max(...ys) + Math.min(...ys)) / 2,
    ext = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  return { xs: xs.map((v) => v - cx), ys: ys.map((v) => v - cy), ext, closed: !st.open };
}
function morphLineInto(P, which, L) {
  P.size = Math.max(P.size || 0, Math.min(150, Math.ceil((1.2 * L.ext) / 5) * 5));
  const s = [];
  const step = Math.max(1, Math.floor(L.xs.length / 1500));
  for (let i = 0; i < L.xs.length; i += step) s.push(+(L.xs[i] / P.size).toFixed(4), +(L.ys[i] / P.size).toFixed(4));
  if (L.closed) s.push(s[0], s[1]);
  P[which] = { mode: "draw", strokes: [s], text: "" };
}
function morphBottomFromLine() {
  const L = morphLineStroke(),
    msg = $("vaseFromMsg");
  if (!L) {
    msg.textContent = "Nothing traced yet: trace a picture, text or pattern first.";
    hintClass(msg, "hint warn");
    return;
  }
  msg.textContent = "";
  const P = padNew();
  P.size = 0;
  morphLineInto(P, "bottom", L);
  P.size = Math.max(20, P.size);
  morphStart(P);
}
function morphTopFromLine() {
  const L = morphLineStroke(),
    msg = $("vaseFromMsg");
  if (!L) {
    msg.textContent = "Nothing traced yet: trace a picture, text or pattern first.";
    hintClass(msg, "hint warn");
    return;
  }
  msg.textContent = "";
  const P = (st.model && st.model.vase && st.model.vase.pad && structuredClone(st.model.vase.pad)) || padNew();
  morphLineInto(P, "top", L);
  morphStart(P);
}
$("moFromLine").addEventListener("click", morphBottomFromLine);
$("moTopFromLine").addEventListener("click", morphTopFromLine);

// ---------- where the change happens, how the shapes pair, the turn ----------
// the change from Change starts to Change ends (shares of the height) as the vase's blend curve; all the way: none
function morphBlend() {
  const a = +$("moFrom").value / 100,
    b = Math.max(a + 0.1, +$("moTo").value / 100);
  vaseCur.blend =
    a <= 0 && b >= 1
      ? null
      : [[0, 0], ...(a > 0 ? [[a, 0]] : []), [(a + b) / 2, 0.5], ...(b < 1 ? [[b, 1]] : []), [1, 1]];
}
for (const id of ["moFrom", "moTo"]) {
  $(id).addEventListener("input", () => {
    morphBlend();
    morphLabels();
    vaseSend(false);
  });
  $(id).addEventListener("change", () => vaseSend(true));
}
for (const id of ["moCorners", "moEven"])
  $(id).addEventListener("change", () => {
    if (!vaseCur.planTop) return;
    vaseCur.planTop.match = $(id).value;
    vaseSend(true);
    vaseUI();
  });
$("moTurn").addEventListener("input", () => {
  if (!vaseCur.planTop) return;
  vaseCur.planTop.turn = +$("moTurn").value;
  vaseCur.planTop.auto = false; // (turned by hand: Auto steps aside)
  $("moAuto").checked = false;
  morphLabels();
  vaseSend(false);
});
$("moTurn").addEventListener("change", () => vaseSend(true));
$("moAuto").addEventListener("change", () => {
  if (!vaseCur.planTop) return;
  vaseCur.planTop.auto = $("moAuto").checked;
  vaseSend(true);
});
// Turn it over: the top at the bottom and the bottom at the top (the check found it prints that way)
$("moFlip").addEventListener("click", () => {
  const P = padOf();
  if (!P) return;
  [P.bottom, P.top] = [P.top, P.bottom];
  if (vaseCur.blend) vaseCur.blend = vaseCur.blend.map(([t, k]) => [1 - t, 1 - k]).reverse();
  vaseCur.planTop = Object.assign({}, vaseCur.planTop, { padKey: "", turn: 0, auto: true });
  padBuild(true);
});

// ---------- Make a morph / Make a vase (the 3D model card's Kind) ----------
// a morph from the vase in use: its canvas if it had one, else a new one; a vase from a morph: the top goes
$("mfMorph").addEventListener("change", () => {
  if (!$("mfMorph").checked) return;
  if (st.model && st.model.vase) vaseCur = structuredClone(st.model.vase);
  if (vaseCur.planTop) {
    useVase(vaseCur, true);
    vaseUI();
    return;
  }
  morphStart(vaseCur.pad || padNew());
});
$("mfVase").addEventListener("change", () => {
  if (!($("mfVase").checked && st.model && st.model.vase && st.model.vase.planTop)) return;
  vaseCur = structuredClone(st.model.vase);
  vaseCur.planTop = null;
  vaseCur.blend = null;
  vaseCur.plan = { kind: "circle" };
  vaseCur.profile = UNB.vaseDefaults().profile;
  vaseSend(true);
  vaseUI();
});

// ---------- the check (in the background): a turn that prints, which way up, how tall ----------
function morphKey(V) {
  return JSON.stringify([
    V.plan,
    V.planTop,
    V.profile,
    V.height,
    V.blend || null,
    V.twist,
    layerHmm(),
    lineWidthMM(),
    morphD(),
    overhangMM(),
  ]);
}
function morphCheckSoon() {
  // (the last verdict was for the design before this change: not shown as if it were for this one)
  if (st.model && st.model.vase && st.model.vase.planTop) {
    $("moMsg").textContent = "Checking the morph…";
    hintClass($("moMsg"), "hint");
    morphChip("busy", "Checking…");
  }
  later("morphCheck", morphCheckNow, 600);
}
async function morphCheckNow() {
  const V = st.model && st.model.vase;
  if (!(V && V.planTop)) {
    morphRes = null;
    morphLabels();
    return;
  }
  const key = morphKey(V);
  if (morphRes && morphRes.key === key) {
    // already known (an undo back to it): a check still running for another vase isn't wanted
    MORPH_ENG.cancel();
    morphRun++;
    morphLabels();
    return;
  }
  MORPH_ENG.cancel(); // (a check of an older vase isn't wanted any more)
  const run = ++morphRun,
    Q = V.planTop,
    auto = Q.auto !== false,
    opt = {
      h: layerHmm(),
      z0: firstZ(),
      w: lineWidthMM(),
      d: morphD(),
      overhang: overhangMM(),
      turns: auto ? UNB.MORPH_TURNS : [+Q.turn || 0],
      // (a big morph takes longer a turn: 20 s for a 20 mm one, more the taller and longer its laps, up to 3 minutes)
      budget: Math.round(
        Math.min(180000, 20000 * Math.max(1, (V.height / 20) * Math.min(3, UNB.vaseLapPoints(V) / 2500)))
      ),
    };
  $("moMsg").textContent = "Checking the morph…";
  hintClass($("moMsg"), "hint");
  morphChip("busy", "Checking…");
  let r;
  try {
    r = await MORPH_ENG.call("morphCheck", [V, opt], (p) => {
      if (run === morphRun) $("moMsg").textContent = `Checking the morph… ${p.done} of up to ${p.of}`;
    });
  } catch (e) {
    if (run !== morphRun) return;
    if (e === CANCELLED) {
      morphCheckSoon(); // (stopped from outside: asked again)
      return;
    }
    $("moMsg").textContent = `The check failed: ${String(e).slice(0, 120)}`;
    hintClass($("moMsg"), "hint warn");
    morphChip("warn", "Check failed");
    return;
  }
  if (run !== morphRun) return;
  morphRes = { key, r };
  // (the vase changed while it ran: check that one)
  if (!(st.model && st.model.vase) || morphKey(st.model.vase) !== key) {
    morphCheckSoon();
    return;
  }
  // Auto: the smallest turn that prints, put on the vase (its check then passes at once)
  if (auto && r.ok && r.turn !== (+Q.turn || 0) && st.model && st.model.vase === V) {
    vaseCur = structuredClone(V);
    vaseCur.planTop.turn = r.turn;
    morphRes = null;
    // (the turn found is part of the change that asked for it: the same undo step, not one of its own)
    // (made at once, as vaseSend(true) would, but not recorded: amendHistory folds it into the step before)
    useVase(vaseCur, false);
    amendHistory();
    vaseUI();
    return;
  }
  morphLabels();
  if (typeof readyUI === "function") readyUI(); // (the ready list)
}
for (const id of ["gOver", "layerH"]) $(id).addEventListener("change", morphCheckSoon);

// what the check found, in words: { cls: "ok" | "warn", text, flip }
function morphVerdict() {
  const V = st.model && st.model.vase;
  if (!(V && V.planTop && morphRes && morphRes.key === morphKey(V))) return null;
  const r = morphRes.r,
    turn = +V.planTop.turn || 0;
  if (r.ok)
    return {
      cls: "ok",
      text: `Prints: every lap sits on the one below${turn ? `, with the top shape turned ${turn}°${V.planTop.auto !== false ? " (Auto)" : ""}` : ""}.`,
    };
  const flip = r.flip && r.flip.ok;
  return {
    cls: "warn",
    text: r.cut
      ? `Doesn't print as it is at the turns tried in time (a detailed shape is slow to check): about ${r.needH} mm tall would, or a simpler shape.`
      : `Too short to print as it is${V.planTop.auto !== false ? ` at any turn (${MORPH_TURNS_HINT})` : " at this turn"}: about ${r.needH} mm tall would${flip ? ". The other way up prints at this height" : ""}.${morphWordTip(V)}`,
    flip,
  };
}

// a failing verdict's tip: letters at both ends print far better solid; a word wants room to grow from
function morphWordTip(V) {
  const P = V.pad;
  if (!P) return "";
  const lt = (E) => E.mode === "letters" && morphText(E.text);
  if (lt(P.bottom) && lt(P.top) && !P.solid)
    return " Letters and numbers into each other print far better with Solid letters.";
  if (lt(P.top) && morphText(P.top.text).replace("/", "").length > 1 && !lt(P.bottom))
    return " A word grows best out of a bottom about as wide, with lobes for the letters to start from (a heart or a cloud drawn round, say).";
  return " Ends a little more alike, a bigger canvas or a taller morph help.";
}

// From above: the bottom (grey) and the top (the accent) drawn over each other as they print, in a corner of the
// preview: how the change has to go, and what Turn and Pair do
function morphFromAbove(V) {
  const box = $("moAbove");
  box.hidden = !(V && V.planTop && morphOn());
  if (box.hidden) return;
  const cv = $("moAboveCv"),
    dpr = window.devicePixelRatio || 1,
    S = 120;
  cv.width = cv.height = S * dpr;
  const g = cv.getContext("2d");
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, S, S);
  let E;
  try {
    E = UNB.vaseEnds(V, 720);
  } catch (e) {
    box.hidden = true;
    return;
  }
  const all = [...E.bottom.x, ...E.top.x].map(Math.abs).concat([...E.bottom.y, ...E.top.y].map(Math.abs)),
    k = (S / 2 - 8) / Math.max(1, ...all);
  const css = getComputedStyle(document.body);
  for (const [R, col, w] of [
    [E.bottom, css.getPropertyValue("--muted") || "#888", 1.2],
    [E.top, css.getPropertyValue("--accent") || "#b0703a", 1.6],
  ]) {
    g.beginPath();
    for (let i = 0; i < R.x.length; i++) g[i ? "lineTo" : "moveTo"](S / 2 + R.x[i] * k, S / 2 - R.y[i] * k);
    g.closePath();
    g.strokeStyle = col.trim();
    g.lineWidth = w;
    g.stroke();
  }
}

// the verdict on the preview too, beside the size (a tap opens Change): "✓ Prints", "Too short: …", "Checking…"
function morphChip(cls, text) {
  const c = $("moChip");
  c.hidden = !cls || !morphOn();
  if (!cls) return;
  c.textContent = text;
  c.className = `mo-chip ${cls}`;
}
$("moChip").addEventListener("click", () => mapOpen("mchange"));
// (the verdict and From above are the morph's: gone when the art is something else, a drawing of its view say)
new MutationObserver(() => {
  if (morphOn()) return;
  $("moChip").hidden = true;
  $("moAbove").hidden = true;
}).observe(document.body, { attributes: true, attributeFilter: ["data-src", "data-dim"] });
// a big morph (125 mm tall) takes more chocolate than a cartridge holds: the verdict says how many, as it's designed
// (the Print screen's ready list says it too)
function morphCarts() {
  const c = typeof cartridgeUse === "function" ? cartridgeUse() : null;
  if (c && c.per > 0) return c.per + c.purge <= c.V ? "" : ` · needs ${Math.ceil((c.per + c.purge) / c.V)} cartridges`;
  // (on the design screen the layers aren't made yet: the preview's laps, their average length × the height × the
  // bead's width, is the chocolate within a few per cent)
  const M = st.model,
    R = M && M.rows,
    V = ((CFG.printer && CFG.printer.cartridgeVolume) || 50) * 1000;
  if (!R || !R.length || !(M.heightMM > 0)) return "";
  let len = 0;
  for (const q of R)
    for (let i = 0; i < q.x.length; i++) {
      const j = (i + 1) % q.x.length;
      len += Math.hypot(q.x[j] - q.x[i], q.y[j] - q.y[i]);
    }
  const ml = (len / R.length) * M.heightMM * lineWidthMM();
  return ml <= V ? "" : ` · needs ${Math.ceil(ml / V)} cartridges`;
}
// (the layers come after the check: when the chocolate's worked out again, the verdict follows)
if ($("cartHint"))
  new MutationObserver(() => {
    const c = $("moChip");
    if (c && !c.hidden && /^✓ Prints/.test(c.textContent)) c.textContent = "✓ Prints" + morphCarts();
  }).observe($("cartHint"), { childList: true, characterData: true, subtree: true, attributes: true });

// ---------- the panel ----------
function morphLabels() {
  const V = vaseCur,
    Q = V.planTop,
    on = !!Q,
    P = V.pad;
  document.querySelectorAll("#vaseBox .mo-on").forEach((el) => (el.hidden = !on));
  if (P) {
    for (const [which, k] of [
      ["bottom", "Bot"],
      ["top", "Top"],
    ]) {
      const E = P[which],
        lt = E.mode === "letters";
      $(`md${k}${lt ? "Letters" : "Draw"}`).checked = true;
      document.querySelector(`.md-letters-${k.toLowerCase()}`).hidden = !lt;
      document.querySelector(`.md-draw-${k.toLowerCase()}`).hidden = lt;
      if (document.activeElement !== $(`md${k}Text`)) $(`md${k}Text`).value = E.text || "";
      $(`md${k}Undo`).disabled = $(`md${k}Clear`).disabled = !(E.strokes && E.strokes.length);
      $(`md${k}Mirror`).checked = !!E.mirror;
    }
    // (the lettering shows in the tool whose end is letters: app.css, from these and the open tool)
    document.body.dataset.mdBot = P.bottom.mode;
    document.body.dataset.mdTop = P.top.mode;
    $("moSolid").checked = !!P.solid;
    morphFontSync(P);
    const T =
      fontEnd(P).mode === "letters"
        ? fontEnd(P).text
        : P.top.mode === "letters"
          ? P.top.text
          : P.bottom.mode === "letters"
            ? P.bottom.text
            : "A";
    morphFontPics((T || "A")[0]);
    if (document.activeElement !== $("mdSize")) $("mdSize").value = P.size;
    if (document.activeElement !== $("mdHeight")) $("mdHeight").value = Math.round(V.height);
    morphSizeLabels();
    $("mdVal").textContent = `${P.size} mm, ${fmt(V.height, 0)} mm tall`;
  }
  morphParts();
  morphFromAbove(V);
  if (morphOn()) $("mfMorph").checked = true;
  $("moTopFromLine").hidden = !morphOn();
  const a = +$("moFrom").value,
    b = +$("moTo").value;
  $("moFromVal").textContent = a ? `${a}% up (${fmt((V.height * a) / 100, 1)} mm)` : "at the bottom";
  $("moToVal").textContent = b < 100 ? `${b}% up (${fmt((V.height * b) / 100, 1)} mm)` : "at the top";
  $("moMatchVal").textContent = Q && Q.match === "even" ? "evenly round" : "corner to corner";
  $("moTurnVal").textContent = Q ? `${+Q.turn || 0}°` : "";
  const v = morphVerdict(),
    msg = $("moMsg");
  if (v) {
    msg.textContent = v.text;
    hintClass(msg, v.cls === "ok" ? "hint verdict ok" : "hint verdict warn");
    morphChip(
      v.cls,
      v.cls === "ok" ? "✓ Prints" + morphCarts() : `Too short: about ${morphRes.r.needH} mm would print`
    );
  } else if (!on) msg.textContent = "";
  if (!morphOn()) morphChip(null);
  $("moFlip").hidden = !(v && v.flip);
  padDrawAll();
}
// what a morph's tools hold that a vase's don't: the twist and the lean are part of the change (Change, not Bottom),
// and the line drawing of the view isn't the profile's (it stays with all the settings, on the Morph node)
// (the ends' marks go with the morph: another design leaves none behind)
new MutationObserver(() => {
  if (!morphOn() && (document.body.dataset.mdBot || document.body.dataset.mdTop)) {
    delete document.body.dataset.mdBot;
    delete document.body.dataset.mdTop;
  }
}).observe(document.body, { attributes: true, attributeFilter: ["data-src", "data-vase", "data-tool"] });
function morphParts() {
  const m = morphOn(),
    moves = [];
  const set = (el, part) => {
    if (el && el.dataset.part !== part) {
      el.dataset.part = part;
      moves.push(el);
    }
  };
  document.querySelectorAll("#vaseBox .mo-shift").forEach((el) => set(el, m ? "mchange" : "vshape"));
  // (reached through their controls: the rows are the model's and the vase's)
  set($("hlPreview").closest("[data-part]"), m ? "whole" : "vprofile");
  $("vaseTwist").closest(".row").querySelector(".lab label").textContent = m ? "Twist" : "Twist, bottom to rim";
  // (a tool open now: shown or put away as its part says, as map.js does on opening it)
  const N = typeof mapOpenId !== "undefined" && mapOpenId && MAP_NODES[mapOpenId];
  if (N)
    for (const el of moves) el.classList.toggle("part-off", !!N.part && !el.dataset.part.split(" ").includes(N.part));
}
// a design opened (or undone to): its canvas; a morph saved before the canvas: its two ends drawn on one, as they were
on("vaseShown", (V) => {
  if (V.planTop && !V.pad) {
    const R = Math.max(...V.profile.map((p) => p[1])),
      S = Math.min(150, Math.max(20, Math.ceil((2.2 * R) / 5) * 5)),
      ring = (Pl, r) => {
        const s = [];
        for (let i = 0; i + 1 < Pl.loop.length; i += 2 * Math.max(1, Math.floor(Pl.loop.length / 1200)))
          s.push(+((Pl.loop[i] * r) / S).toFixed(4), +((Pl.loop[i + 1] * r) / S).toFixed(4));
        s.push(s[0], s[1]);
        return s;
      };
    const P = padNew();
    P.size = S;
    P.bottom =
      V.plan && V.plan.kind === "drawing" && V.plan.loop
        ? { mode: "draw", strokes: [ring(V.plan, V.profile[0][1])], text: "" }
        : { mode: "draw", strokes: [padCircle((0.45 * V.profile[0][1] * 2) / S)], text: "" };
    P.top = V.planTop.letter
      ? { mode: "letters", strokes: [], text: V.planTop.letter }
      : V.planTop.loop
        ? { mode: "draw", strokes: [ring(V.planTop, V.profile[V.profile.length - 1][1])], text: "" }
        : { mode: "letters", strokes: [], text: "A" };
    vaseCur.pad = V.pad = P;
  }
  // the blend curve back to its two sliders (a curve made here; anything else shows as the whole wall)
  const B = V.blend,
    Q = V.planTop;
  let a = 0,
    b = 100;
  if (B && B.length >= 3) {
    const flat0 = B.filter(([, k]) => k <= 0).pop(),
      full = B.find(([, k]) => k >= 1);
    a = flat0 ? Math.round(flat0[0] * 100) : 0;
    b = full ? Math.round(full[0] * 100) : 100;
  }
  $("moFrom").value = a;
  $("moTo").value = b;
  $(Q && Q.match === "even" ? "moEven" : "moCorners").checked = true;
  $("moTurn").value = Q ? +Q.turn || 0 : 0;
  $("moAuto").checked = !(Q && Q.auto === false);
  morphLabels();
  morphCheckSoon();
});
on("vaseLabelled", () => morphLabels());

// ---------- the ready list (export.js) ----------
addReadyCheck(
  "morph",
  "ok/warn/bad",
  "The morph check's verdict: whether the change from the bottom to the top prints.",
  "What Change says: taller, a bigger letter, or another turn."
);
addReadyCheck(
  "morph-close",
  "warn",
  "Two parts of a morph's lap come closer than the line spacing.",
  "Taller, or a bigger letter."
);
on("ready", (L, add) => {
  if (!L.vase || !(st.model && st.model.vase && st.model.vase.planTop)) return;
  const v = morphVerdict();
  // (short: the whole verdict is in Change)
  if (v) {
    const t = +(st.model.vase.planTop.turn || 0);
    add(v.cls, v.cls === "ok" ? `Morph: Prints${t ? `, turned ${t}°` : ""}` : `Morph: ${v.text}`, "h-model", "morph", {
      turn: t,
    });
  }
  const M = L.morph,
    d = morphD();
  if (M && M.closest < 0.9 * d)
    add(
      "warn",
      `Morph: two parts of a lap come ${fmt(M.closest, 2)} mm apart (the spacing is ${fmt(d, 2)}): taller, or a bigger letter, gives them room`,
      "h-model",
      "morph-close",
      { closestMM: +M.closest.toFixed(2), spacingMM: +d.toFixed(2) }
    );
});

// ---------- for an agent: the morph's settings by name (window.unbroken.set, AGENT.md) ----------
// The vase's settings (vaseHeightMM, vaseTwist, a texture, …) work on a morph too: a morph is a vase whose top differs.
function morphAgentOn() {
  if (!(st.model && st.model.vase && (st.model.vase.pad || st.model.vase.planTop)))
    throw new Error('the design isn\'t a morph: make("morph") first');
}
const morphAgentVal = (id) => (v) => (morphAgentOn(), agentSet(id, v));
addAgentSetting("morphLetters", (v) => {
  const [a, b] = Array.isArray(v) ? v : String(v).split(/\s*(?:→|->|,|\s)\s*/);
  if (!a || !b) throw new Error('morphLetters: two letters, ["A", "B"] (the bottom, then the top)');
  morphLetters(String(a).toUpperCase(), String(b).toUpperCase());
}); // a letter (or number) at the bottom into another at the top: ["A", "B"]
addAgentSetting("morphFont", (v) => {
  morphAgentOn();
  const r = [...document.querySelectorAll('input[name="moFont"]')].find(
    (r) => r.id.toLowerCase() === "mofont-" + String(v).toLowerCase()
  );
  if (!r)
    throw new Error(
      `morphFont: one of ${[...document.querySelectorAll('input[name="moFont"]')].map((r) => r.id.slice(7)).join(", ")}`
    );
  agentSet(r.id, true);
}); // the letters' font: chocolate, desert, grand
addAgentSetting("morphSolid", morphAgentVal("moSolid")); // solid letters (filled) or open
addAgentSetting("morphFrom", morphAgentVal("moFrom")); // where the change starts, % of the height: 0 … 80
addAgentSetting("morphTo", morphAgentVal("moTo")); // where it ends, %: 20 … 100
// how the ends pair up: corners or evenly
addAgentSetting("morphMatch", (v) => (morphAgentOn(), agentSet(/even/i.test(v) ? "moEven" : "moCorners", true)));
addAgentSetting("morphAutoTurn", morphAgentVal("moAuto")); // find the smallest turn of the top that prints
addAgentSetting("morphTurn", morphAgentVal("moTurn")); // the top's turn, degrees −180 … 180 (with morphAutoTurn off)
on("agentShape", (V) =>
  V.pad || V.planTop
    ? {
        morph: {
          bottom: V.pad && V.pad.bottom ? V.pad.bottom.text || V.pad.bottom.mode : null,
          top: V.pad && V.pad.top ? V.pad.top.text || V.pad.top.mode : null,
          check: ($("moChip") && $("moChip").textContent.trim()) || null,
        },
      }
    : null
);
