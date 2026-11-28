// Letter to letter and digits (28 November 2026): node l2l.js FONT [solid] [h]
//   FONT: chocolate | swirl | grand. Prints JSON lines: the digits from four bottoms (20 mm letters, 20 mm tall), then
//   each character into the next (A→B … Z→0 … 8→9, 9→A) at h mm tall (20), and the height each that fails would need.
const UNB = require("../../../engine/core.js");
const fs = require("fs");
const name = process.argv[2], solid = process.argv[3] === "solid", H = +process.argv[4] || 20;
const font = name === "chocolate" ? require("../../../engine/fonts.js").chocolate : name.startsWith("dune") ? { label: name, cap: 700, glyphs: require("./dune.json")[name.slice(4)] } : require("../../../engine/morph-fonts.js")[name];
const OPT = { h: 0.3, w: 0.84, d: 1.34, overhang: 0.28, budget: 12000 };
const shapes = Object.fromEntries(JSON.parse(fs.readFileSync(__dirname + "/../shapes/approved-shapes.json")));
const loopOf = (ch) => { const L = UNB.morphLetter(ch, font, { cap: 20, d: 1.34, solid }); return L && L.loops === 1 ? UNB.vaseLineLoop(L.x, L.y) : null; };
const check = (B, O, h, rB) => {
  const r = Math.max(O.reach, rB);
  const V = Object.assign(UNB.vaseDefaults(), { height: h, profile: [[0, r], [1, r]], move: { kind: "none", size: 0, count: 1, shift: 0, flip: 0 }, texture: { kind: "none" }, plan: { kind: "drawing", loop: B.loop, round: 0.12 }, planTop: { kind: "drawing", loop: O.loop, round: 0, match: "corners", keepApart: true, turn: 0 } });
  const it = UNB.morphCheck(V, OPT); let s; while (!(s = it.next()).done); return s.value;
};
const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const L = {}; const bad = [];
for (const c of CH) { const O = loopOf(c); if (O) L[c] = O; else bad.push(c); }
console.log(JSON.stringify({ font: name, solid, bad }));
if (!solid) for (const b of ["oval pebble", "heart hand-drawn", "square", "star chubby"]) {
  const P = shapes[b], B = UNB.vaseLineLoop(P.map((p) => p[0]), P.map((p) => p[1])); const fail = [];
  for (const c of "0123456789") if (L[c]) { const O = L[c]; const V = check(B, O, 20, 0.9 * O.reach); if (!V.ok) fail.push(c); }
  console.log(JSON.stringify({ font: name, digitsFrom: b, fail: fail.join("") }));
}
const pairs = [...CH].map((c, i) => [c, CH[(i + 1) % CH.length]]);
const fails = [];
for (const [a, b] of pairs) {
  if (!L[a] || !L[b]) { fails.push(`${a}${b}:x`); continue; }
  const R = check(L[a], L[b], H, L[a].reach);
  if (!R.ok) fails.push(`${a}${b}:${Math.round(R.needH || 0)}${R.cut ? "c" : ""}`);
}
console.log(JSON.stringify({ font: name, solid, H, pairs: pairs.length, ok: pairs.length - fails.length, fails: fails.join(" ") }));
