// Unbroken · web app · badge.js
// The Badge input (Art step): a name and a number on a shape, as one line. The engine draws it (22-badge.js, a plain
// design with nothing of the needle in it) and fits it to the needle (21-fit.js), so it's drawn again for another
// needle, spacing or size, never stretched. How its letters are joined (Hidden, Touching, Strong) is on its own card.
// The module other drawing modules can follow: docs/MODULE-GUIDE.md.
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

// name, number: as typed (drawn in capitals); shape: UNB.BADGE_SHAPES; font: fonts.js; joins: 0 Hidden, 1 Touching, 2
// Strong; cap: the letters' height, mm, in print; penCap: the same for a pen plotter, whose
// page it fills (null: as in print); W: a width to come to (the line's, mm), until it's next drawn, or null
const BADGE_START = {
  name: "Anna",
  number: "30",
  shape: "box",
  font: "sans",
  joins: 1,
  cap: 11,
  penCap: null,
  W: null,
};
const BADGE_JOINS = ["Hidden", "Touching", "Strong"];
const BADGE_FONTS = { sans: "Sans", pebble: "Rounded" };
const BADGE_ICON = "M4 6h16v12H4z M8 15v-6l4 6v-6 M15 9h2v6h-2z";
st.art.badge = { ...BADGE_START };
const badgeCap = (b) => (artForPlot() && b.penCap) || b.cap;
const badgeCapIs = (b, cap) => (b[artForPlot() ? "penCap" : "cap"] = cap);

const badgeName = () =>
  [st.art.badge.name, st.art.badge.number]
    .map((t) => t.trim())
    .filter(Boolean)
    .join(" ");
// what the line is made for: its width, and the gap kept between lines (mm)
const badgeLine = () => {
  const w = artForPlot() ? Math.max(0.05, +$("penW").value || 0.5) : lineWidthMM();
  return { w, gap: Math.max(0, st.spacing - w) };
};
const badgeWords = (b) => ({
  name: b.name.trim().toUpperCase(),
  number: b.number.trim().toUpperCase(),
  shape: b.shape,
});
const badgeDesign = (b, cap) => UNB.badge({ ...badgeWords(b), cap }, UNB_FONTS[b.font]);

// ---------- drawn ----------
// The badge as it is now, its line fitted: { r, L } as linesPicture (art.js) takes it, design (the plain one), fit
// (UNB.fitDesign's answer), W (the line's width, mm); null with nothing to write. Kept until something about it changes.
let badgeLast = { key: "", D: null };
function badgeDrawn() {
  const b = st.art.badge,
    line = badgeLine(),
    plate = limitToPlate() ? [BED.w - line.w, BED.h - line.w] : null,
    keyOf = () => JSON.stringify([badgeWords(b), b.font, b.joins, badgeCap(b), b.W, line, plate]);
  if (keyOf() === badgeLast.key) return badgeLast.D;
  const at = (cap) => {
    const design = badgeDesign(b, cap);
    if (!design) return null;
    // (a fine pen on a big page: its lines needn't touch, and a hair's spacing would take seconds to fit)
    const gap = artForPlot() ? Math.max(line.gap, cap / 40 - line.w) : line.gap,
      fit = UNB.fitDesign(design, { w: line.w, gap, join: b.joins });
    return fit.line ? { design, fit, cap, W: fit.size[0] - line.w, H: fit.size[1] - line.w } : null;
  };
  let D = at(badgeCap(b));
  // a width asked for (the Size step's): the letters' height that gives it. The width goes nearly straight up with the
  // height, so two or three goes are within 0.05 mm.
  for (let i = 0, was = null; D && b.W && i < 4 && Math.abs(D.W - b.W) > 0.05; i++) {
    const slope = was && Math.abs(D.cap - was.cap) > 1e-6 ? (D.W - was.W) / (D.cap - was.cap) : D.W / D.cap,
      cap = Math.max(1, Math.min(200, D.cap + (b.W - D.W) / Math.max(0.1, slope)));
    was = D;
    D = at(cap);
  }
  // (kept on the plate: a line scaled down to fit would come out thinner than the needle)
  for (let i = 0; D && plate && i < 3 && (D.W > plate[0] || D.H > plate[1]); i++)
    D = at(D.cap * Math.min(plate[0] / D.W, plate[1] / D.H) * 0.998);
  b.W = null;
  if (D) {
    badgeCapIs(b, Math.round(D.cap * 1000) / 1000);
    const P = D.fit.line,
      x0 = P.reduce((m, p) => Math.min(m, p[0]), 1e9),
      y1 = P.reduce((m, p) => Math.max(m, p[1]), -1e9),
      m = 2,
      s = ART_LONG / (Math.max(D.W, D.H) + 2 * m);
    D.r = { paths: [P.flatMap(([x, y]) => [x - x0, y1 - y])], closed: [true], box: [D.W, D.H] };
    D.L = {
      w: Math.round((D.W + 2 * m) * s),
      h: Math.round((D.H + 2 * m) * s),
      m,
      s,
      lineWidth: Math.max(2, 0.3 * line.w * s),
    };
  }
  badgeLast = { key: keyOf(), D };
  return D;
}
// the smallest it can be for this needle, worked out in the background (pipeline.js sizeMarks): { cap, W } or null
const badgeSmall = new Map();
async function badgeSmallest() {
  const b = st.art.badge,
    line = badgeLine(),
    d = line.w + Math.max(line.gap, 0.05 * line.w),
    key = JSON.stringify([badgeWords(b), b.font, b.joins, line]);
  if (!badgeSmall.has(key)) {
    const one = badgeDesign(b, 1);
    if (!one) return null;
    const R = await PIPE.call("fitSmallest", [one, { ...line, join: b.joins }, 5 * d, 60 * d]);
    if (badgeSmall.size > 30) badgeSmall.clear();
    badgeSmall.set(key, R && { cap: R.scale, W: R.size[0] - line.w });
  }
  return badgeSmall.get(key);
}

// ---------- the card ----------
// the badge as one line, when that's what's in use (not another input, nor a badge going to the page as drawn)
const badgeHere = () => (st.art.kind === "badge" && !st.art.untraced ? badgeDrawn() : null);
// what the fitting had to say, in words (UNB.fitDesign's notes)
function badgeTrouble(D) {
  const code = (c) => D.fit.notes.filter((n) => n.code === c).map((n) => n.part),
    lost = code("no-join").length + code("not-one-line").length,
    said = [];
  if (lost) said.push("some of it can't be joined, and would be left out");
  if (code("parts-touch").length) said.push(`letters run together (${[...new Set(code("parts-touch"))].join(", ")})`);
  if (code("loop-closes").length) said.push(`the inside closes up (${[...new Set(code("loop-closes"))].join(", ")})`);
  if (code("too-close").length) said.push("lines come too close");
  return { lost: lost > 0, text: said.join(", ") };
}
function badgeSay() {
  const b = st.art.badge,
    msg = $("badgeMsg"),
    miss = UNB.badgeMissing((b.name + b.number).toUpperCase(), UNB_FONTS[b.font]);
  const D = badgeHere(),
    S = D && st.marks && st.marks.own ? st.marks.own : null;
  let t = "",
    warn = false;
  if (!badgeName()) t = "Type a name, a number, or both.";
  else if (!D) t = st.art.untraced ? "As drawn, for a pen: Trace on makes it one line." : "";
  else {
    const p = badgeTrouble(D);
    warn = !!p.text;
    t = `${fmt(D.fit.size[0], 0)} × ${fmt(D.fit.size[1], 0)} mm as printed, letters ${fmt(D.cap, 1)} mm tall.`;
    if (p.text) t += ` Too small for a ${fmt(badgeLine().w, 2)} mm line: ${p.text}.`;
    if (S) t += ` Smallest that reads well: letters ${fmt(S.cap, 1)} mm.`;
  }
  if (miss.length) {
    warn = true;
    t += ` ${BADGE_FONTS[b.font]} has no ${miss.join(" ")}${b.font === "sans" ? ": try Rounded" : ""}.`;
  }
  msg.textContent = t.trim();
  msg.classList.toggle("warn", warn);
  $("badgeFit").disabled = !S;
}
function badgeUI() {
  const b = st.art.badge;
  for (const [id, v] of [
    ["badgeName", b.name],
    ["badgeNumber", b.number],
    ["badgeFont", b.font],
  ])
    if ($(id).value !== v) $(id).value = v;
  $(b.shape === "oval" ? "badgeOval" : "badgeBox").checked = true;
  $(`badgeJoin${b.joins}`).checked = true;
  if (document.activeElement !== $("badgeCap")) $("badgeCap").value = +badgeCap(b).toFixed(1);
  $("badgeVal").textContent = badgeName();
  badgeSay();
}
// something on the card changed: drawn again, once the typing stops
function badgeEdited(change) {
  Object.assign(st.art.badge, change);
  $("badgeVal").textContent = badgeName();
  if (st.art.kind === "badge") artApplySoon();
  recordSoon();
}
$("badgeName").addEventListener("input", () => badgeEdited({ name: $("badgeName").value }));
$("badgeNumber").addEventListener("input", () => badgeEdited({ number: $("badgeNumber").value }));
$("badgeFont").addEventListener("change", () => badgeEdited({ font: $("badgeFont").value }));
$("badgeBox").addEventListener("change", () => badgeEdited({ shape: "box" }));
$("badgeOval").addEventListener("change", () => badgeEdited({ shape: "oval" }));
BADGE_JOINS.forEach((_, i) => $(`badgeJoin${i}`).addEventListener("change", () => badgeEdited({ joins: i })));
$("badgeCap").addEventListener("change", () => {
  const v = +$("badgeCap").value;
  if (!(v > 0)) return badgeUI();
  badgeCapIs(st.art.badge, Math.max(1, Math.min(200, v)));
  badgeEdited({ W: null });
});
$("badgeFit").addEventListener("click", () => {
  if (!(st.marks && st.marks.own)) return;
  badgeCapIs(st.art.badge, Math.ceil(st.marks.own.cap * 10) / 10);
  badgeEdited({ W: null });
});

// ---------- the badge as the art in use (the Art step, art.js) ----------
addMapNode("art", { cards: ["h-badge"] });
addArtKind("badge", {
  label: "Badge",
  icon: BADGE_ICON,
  radio: "srcBadge",
  name: badgeName,
  note: () => `${badgeName() || "The badge"}, as one line fitted to the needle.`,
  drawnOK: true,
  trace: () => ({ style: "centerline", path: "closed", invert: false }),
  original: () => {
    const b = st.art.badge;
    return `Badge\nName: ${b.name}\nNumber: ${b.number}\nShape: ${UNB.BADGE_SHAPES[b.shape].name}\nFont: ${BADGE_FONTS[b.font]}\nJoins: ${BADGE_JOINS[b.joins]}\nLetters: ${fmt(badgeCap(b), 1)} mm\n`;
  },
  // drawn again at every size, not stretched; the smallest is the badge's own to say
  sized(W) {
    if (st.art.untraced) return; // (the page scales it)
    if (badgeLast.D && Math.abs(badgeLast.D.W - W) < 0.02) return;
    st.art.badge.W = W;
    artApplySoon();
  },
  smallest: badgeSmallest,
  apply() {
    const D = badgeDrawn();
    if (!D) return useSource("picture", blankPicture(), "no name yet");
    labels();
    useSource("picture", linesPicture(D), badgeName());
    startSize(D.W, D.W / D.H);
    $("artMsg").textContent = "";
  },
  // for a pen, as drawn: the letters as single strokes and the shape's outline (they needn't be one line)
  vectors(pen) {
    const design = badgeDesign(st.art.badge, 10);
    if (!design) return null;
    const all = [...design.shapes.map((P) => [...P, P[0]]), ...design.parts.flatMap((p) => p.lines)],
      X = all.flat().map((p) => p[0]),
      Y = all.flat().map((p) => p[1]),
      x0 = Math.min(...X),
      y1 = Math.max(...Y),
      w = Math.max(...X) - x0,
      h = y1 - Math.min(...Y),
      m = 2,
      s = ART_LONG / (Math.max(w, h) + 2 * m),
      strokes = all.map((l) => l.flatMap(([x, y]) => [(x - x0 + m) * s, (y1 - y + m) * s]));
    return {
      W: (w + 2 * m) * s,
      H: (h + 2 * m) * s,
      layers: [{ name: badgeName() || "badge", pen, strokes }],
      pictures: 0,
    };
  },
});
on("artUI", badgeUI);
on("sized", badgeSay); // (the smallest size has just been found, or the size changed)
on("artSave", () => ({ badge: { ...st.art.badge } }));
on("artRestore", (a) => {
  st.art.badge = { ...BADGE_START, ...(a.badge || {}) };
  if (!BADGE_FONTS[st.art.badge.font]) st.art.badge.font = BADGE_START.font;
});
// another needle, line width or gap: fitted to it again (the picture of it is the old line's)
let badgeFor = "";
onPrintSettings(() => {
  const now = JSON.stringify(badgeLine());
  if (now === badgeFor) return;
  badgeFor = now;
  if (st.art.kind === "badge") artApplySoon(50);
});

addExample(
  95,
  "badge",
  "Badge",
  "a name and a number on a shape",
  () => {
    st.art.badge = { ...BADGE_START };
    artUse("badge");
  },
  false,
  "",
  BADGE_ICON
);

// ---------- the ready list ----------
addReadyCheck(
  "badge-small",
  "warn",
  "The badge is too small for the needle: letters run together, an inside closes up, or lines come too close.",
  "Smallest that fits on the Badge card, or bigger letters; or a finer needle."
);
addReadyCheck(
  "badge-apart",
  "bad",
  "Part of the badge can't be joined to the rest, so it would be missing from the print.",
  "Bigger letters, another shape, or take out the character it names."
);
on("readyDesign", (add) => {
  const D = badgeHere();
  if (!D) return;
  const p = badgeTrouble(D),
    data = { letterHeightMM: +D.cap.toFixed(2), parts: [...new Set(D.fit.notes.map((n) => n.part).filter(Boolean))] };
  if (p.lost) add("bad", `The badge: ${p.text}`, "h-badge", "badge-apart", data);
  else if (p.text) add("warn", `The badge is small for this needle: ${p.text}`, "h-badge", "badge-small", data);
});

// ---------- an agent (window.unbroken, AGENT.md) ----------
// set({ badge: { name, number, shape, font, joins, letterHeightMM } }), any of them; or a name on its own
const badgeOneOf = (list, v) => list.findIndex((x) => x.toLowerCase() === String(v).trim().toLowerCase());
function badgeAgentCheck(v) {
  if (typeof v === "string") return v.trim() ? null : "a name";
  if (!v || typeof v !== "object" || Array.isArray(v))
    return "a name, or { name, number, shape, font, joins, letterHeightMM }";
  for (const k in v) {
    const x = v[k];
    if ((k === "name" || k === "number") && !["string", "number"].includes(typeof x)) return `${k}: some text`;
    if (k === "shape" && !UNB.BADGE_SHAPES[x]) return `shape: one of ${Object.keys(UNB.BADGE_SHAPES).join(", ")}`;
    if (k === "font" && !BADGE_FONTS[x]) return `font: one of ${Object.keys(BADGE_FONTS).join(", ")}`;
    if (k === "joins" && badgeOneOf(BADGE_JOINS, x) < 0) return `joins: one of ${BADGE_JOINS.join(", ").toLowerCase()}`;
    if (k === "letterHeightMM" && !(x >= 1 && x <= 200)) return "letterHeightMM: 1 to 200";
    if (!["name", "number", "shape", "font", "joins", "letterHeightMM"].includes(k))
      return `no "${k}": name, number, shape, font, joins, letterHeightMM`;
  }
  return null;
}
function badgeAgentSet(v) {
  const o = typeof v === "string" ? { name: v } : v,
    b = st.art.badge;
  for (const k of ["name", "number"]) if (o[k] != null) b[k] = String(o[k]);
  if (o.shape) b.shape = o.shape;
  if (o.font) b.font = o.font;
  if (o.joins != null) b.joins = badgeOneOf(BADGE_JOINS, o.joins);
  if (o.letterHeightMM) {
    badgeCapIs(b, +o.letterHeightMM);
    b.W = null;
  }
  artUse("badge");
  recordSoon();
}
addAgentSetting("badge", badgeAgentSet, { check: badgeAgentCheck, early: "needle" });
on("agentStatusMore", () => {
  const D = badgeHere(),
    b = st.art.badge,
    S = st.marks && st.marks.own;
  if (!D) return null;
  return {
    badge: {
      name: b.name,
      number: b.number,
      shape: b.shape,
      font: b.font,
      joins: BADGE_JOINS[b.joins].toLowerCase(),
      letterHeightMM: +D.cap.toFixed(2),
      smallestLetterMM: S ? +S.cap.toFixed(2) : null,
      missing: UNB.badgeMissing((b.name + b.number).toUpperCase(), UNB_FONTS[b.font]),
      notes: D.fit.notes,
    },
  };
});
