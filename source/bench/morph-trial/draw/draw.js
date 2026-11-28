// Drawn ends on one canvas (28 November 2026): node draw.js → each pair's outline count and the check
const UNB = require("../../../engine/core.js");
const FONTS = require("../../../engine/fonts.js");
const d = 1.34, OPT = { h: 0.3, w: 0.84, d, overhang: 0.28, budget: 20000 };
const circle = (cx, cy, r, n = 60) => { const s = []; for (let i = 0; i <= n; i++) { const a = (2 * Math.PI * i) / n; s.push(cx + r * Math.cos(a), cy + r * Math.sin(a)); } return s; };
const heart = (k) => { const s = []; for (let i = 0; i <= 120; i++) { const t = (2 * Math.PI * i) / 120; s.push(k * 16 * Math.sin(t) ** 3, k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))); } return s; };
const zig = [-14, -6, -7, 6, 0, -6, 7, 6, 14, -6];
const letter = (ch, cap) => { const L = UNB.morphLetter(ch, FONTS.chocolate, { cap, d }); const x0 = Math.min(...L.x), x1 = Math.max(...L.x), y0 = Math.min(...L.y), y1 = Math.max(...L.y); return { x: L.x.map((v) => v - (x0 + x1) / 2), y: L.y.map((v) => v - (y0 + y1) / 2), loops: L.loops }; };
const ends = {
  circle: () => UNB.morphDrawing([circle(0, 0, 12)], { d }),
  "circle off-centre": () => UNB.morphDrawing([circle(6, 4, 9)], { d }),
  zigzag: () => UNB.morphDrawing([zig], { d }),
  heart: () => UNB.morphDrawing([heart(0.9)], { d }),
  A: () => letter("A", 24),
  "two circles": () => UNB.morphDrawing([circle(-8, 0, 6), circle(8, 0, 6)], { d }),
};
const run = (a, b, H) => {
  const A = ends[a](), B = ends[b]();
  if (!A || !B) return console.log(a, "→", b, "no outline");
  const R = Math.max(...A.x.map((v, i) => Math.hypot(v, A.y[i])), ...B.x.map((v, i) => Math.hypot(v, B.y[i])));
  const la = UNB.vaseLineLoop(A.x, A.y, { x: 0, y: 0, reach: R }), lb = UNB.vaseLineLoop(B.x, B.y, { x: 0, y: 0, reach: R });
  const V = Object.assign(UNB.vaseDefaults(), { height: H, profile: [[0, R], [1, R]], move: { kind: "none", size: 0, count: 1, shift: 0, flip: 0 }, texture: { kind: "none" }, plan: { kind: "drawing", loop: la.loop, round: 0, keep: true }, planTop: { kind: "drawing", loop: lb.loop, round: 0, keep: true, match: "corners", keepApart: true, turn: 0 } });
  const it = UNB.morphCheck(V, OPT); let s; while (!(s = it.next()).done); const r = s.value;
  const E = UNB.vaseEnds(V, 360), ext = (P) => [Math.min(...P.x), Math.max(...P.x), Math.min(...P.y), Math.max(...P.y)].map((v) => +v.toFixed(1));
  console.log(`${a} → ${b}, ${H} mm: outlines ${A.loops}/${B.loops}, ${r.ok ? `prints (turn ${r.turn})` : `needs ${r.needH} mm`} | bottom box ${ext(E.bottom)} top box ${ext(E.top)}`);
};
run("circle", "A", 20);
run("circle off-centre", "A", 20);
run("heart", "A", 20);
run("circle", "zigzag", 20);
run("zigzag", "heart", 25);
run("two circles", "circle", 20);
