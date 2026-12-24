/* Plain designs to try the shared step on: what a module would hand it. No needle anywhere here. */
const fs = require("fs"), vm = require("vm"), path = require("path"), UNB = require("../../engine/core.js");
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../engine/fonts.js"), "utf8"), sb);
const FONTS = sb.window.UNB_FONTS || sb.UNB_FONTS;
const smooth = (P) => {
  // a font's polygon made round, its corners kept (as the engine's textSmooth)
  if (P.length < 3) return P;
  const closed = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6;
  const turn = (a, b, c) => Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
  let fx = P.map((b, i) => i === 0 || i === P.length - 1 ? !closed || turn(P[P.length - 2], P[0], P[1]) > 0.8 : turn(P[i - 1], b, P[i + 1]) > 0.8);
  for (let r = 0; r < 3; r++) {
    const Q = [], F = [];
    P.forEach((p, i) => {
      if (fx[i]) { Q.push(p); F.push(true); }
      if (i === P.length - 1) return;
      const q = P[i + 1];
      for (const t of [0.25, 0.75]) { Q.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); F.push(false); }
    });
    if (closed && !fx[0]) { Q.push(Q[0]); F.push(false); }
    P = Q; fx = F;
  }
  return P;
};
// a letter: its lines, cap mm tall, left and baseline at 0
const glyph = (c, cap, font = "sans") => {
  const lay = UNB.textLayout(c, FONTS[font], { cap: 1 }),
    L = lay.strokes.map((s) => { const r = []; for (let i = 0; i < s.length; i += 2) r.push([s[i], lay.baselines[0].y - s[i + 1]]); return r; }).filter((s) => s.length > 1).map(smooth),
    x0 = Math.min(...L.flat().map((p) => p[0])), x1 = Math.max(...L.flat().map((p) => p[0]));
  return { lines: L.map((l) => l.map(([x, y]) => [(x - x0) * cap, y * cap])), width: (x1 - x0) * cap };
};
// a row of letters, middle at x 0, baseline at y (or on a circle of radius R under it: bend)
const row = (text, cap, y, gap, how) => {
  const G = [...text].map((c) => glyph(c, cap)), total = G.reduce((s, q) => s + q.width, 0) + gap * (G.length - 1);
  let x = -total / 2;
  const parts = G.map((q, i) => {
    let lines = q.lines.map((l) => l.map(([a, b]) => [a + x, b + y]));
    if (how.bend) {
      const R = how.bend, m = x + q.width / 2, a = m / (R + cap * 0.35), s = Math.sin(a), c = Math.cos(a);
      lines = q.lines.map((l) => l.map(([u, v]) => { const X = u - q.width / 2, Y = v + R; return [X * c + Y * s, -X * s + Y * c - R + y]; }));
    }
    x += q.width + gap;
    return Object.assign({ name: text[i], lines }, how.hint, "BDEFHKLMNPR".includes(text[i]) ? { from: 180 } : null,
      // (an 8 opens at its free end and on its side, not at its waist)
      text[i] === "8" && how.hint ? { open: how.hint.open === 270 ? [0, 270] : [90, 0] } : null);
  });
  return { parts, width: total };
};
const box = (w, h, r) => {
  const P = [];
  [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].forEach(([sx, sy, a]) => { for (let k = 0; k <= 8; k++) { const t = ((a + (k * 90) / 8) * Math.PI) / 180; P.push([sx * (w / 2 - r) + r * Math.cos(t), sy * (h / 2 - r) + r * Math.sin(t)]); } });
  return P;
};
const oval = (a, b) => Array.from({ length: 160 }, (_, i) => [a * Math.cos((i * Math.PI) / 80), b * Math.sin((i * Math.PI) / 80)]);
const UP = [90, 80, 100, 70, 110], DOWN = [270, 260, 280, 250, 290];
// the two badges: sizes are shares of the letter height only
const inBox = (name, num, cap = 11) => {
  const a = row(name, cap, 0, 0.28 * cap, { hint: { cut: true, legs: UP.slice(0, 1), open: 90, tie: 90 } }),
    b = row(num, cap, 0, 0.3 * cap, { hint: { cut: true, legs: DOWN.slice(0, 1), open: 90, tie: 270 } }),
    edge = 0.2 * cap, mid = 0.36 * cap, h = 2 * cap + 2 * edge + mid, w = Math.max(a.width, b.width) + 0.6 * cap, S = (R, y) => R.parts.map((p) => Object.assign(p, { lines: p.lines.map((l) => l.map(([u, v]) => [u, v + y])) }));
  return { shapes: [box(w, h, 0.24 * cap)], parts: [...S(a, h / 2 - edge - cap), ...S(b, -h / 2 + edge)] };
};
const onOval = (name, num, cap = 11) => {
  const flat = row(name, cap, 0, 0.3 * cap, {}).width, a = Math.max(flat * 0.5, cap * 1.5), b = 0.62 * cap, sit = 0.2 * cap, R = Math.max((a * a) / b * 0.92, 2.2 * cap),
    t = row(name, cap, b + sit, 0.3 * cap, { bend: R, hint: { cut: false, legs: DOWN, open: 90, tie: 90 } }),
    u = row(num, cap, -b - sit - cap, 0.32 * cap, { hint: { cut: false, legs: UP, open: 270, tie: 270 } });
  return { shapes: [oval(a, b)], parts: [...t.parts, ...u.parts] };
};
// one letter on its own: let into a tile from the top, and standing on a bar
const tile = (c, cap = 11) => {
  const r = row(c, cap, 0, 0, { hint: { cut: true, legs: [90], open: 90 } }), w = Math.max(r.width, 0.35 * cap) + 0.8 * cap, h = 1.55 * cap;
  return { shapes: [box(w, h, 0.2 * cap)], parts: r.parts.map((p) => Object.assign(p, { lines: p.lines.map((l) => l.map(([u, v]) => [u, v + h / 2 - 0.2 * cap - cap])) })) };
};
const stand = (c, cap = 11) => {
  const r = row(c, cap, 0.2 * cap, 0, { hint: { cut: false, legs: [270], open: 90 } }), w = Math.max(r.width, 0.35 * cap) + 0.8 * cap;
  return { shapes: [box(w, 0.3 * cap, 0.14 * cap).map(([x, y]) => [x, y - 0.15 * cap])], parts: r.parts };
};
module.exports = { glyph, row, box, oval, inBox, onOval, tile, stand };
