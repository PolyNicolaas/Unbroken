// Wider: every digit into every other, 60 random letter pairs, two-digit numbers (ages), from a word's height
// node l2l-wide.js FONT [solid]
const UNB = require("../../../engine/core.js");
const name = process.argv[2], solid = process.argv[3] === "solid";
const font = name === "chocolate" ? require("../../../engine/fonts.js").chocolate : name.startsWith("dune") ? { label: name, cap: 700, glyphs: require("./dune.json")[name.slice(4)] } : require("../../../engine/morph-fonts.js")[name];
const OPT = { h: 0.3, w: 0.84, d: 1.34, overhang: 0.28, budget: 12000 };
const loopOf = (ch) => { const L = UNB.morphLetter(ch, font, { cap: 20, d: 1.34, solid }); return L && L.loops === 1 ? UNB.vaseLineLoop(L.x, L.y) : null; };
const check = (a, b, h) => {
  const A = loopOf(a), B = loopOf(b); if (!A || !B) return { ok: false, needH: -1 };
  const r = Math.max(A.reach, B.reach);
  const V = Object.assign(UNB.vaseDefaults(), { height: h, profile: [[0, r], [1, r]], move: { kind: "none", size: 0, count: 1, shift: 0, flip: 0 }, texture: { kind: "none" }, plan: { kind: "drawing", loop: A.loop, round: 0.12 }, planTop: { kind: "drawing", loop: B.loop, round: 0, match: "corners", keepApart: true, turn: 0 } });
  const it = UNB.morphCheck(V, OPT); let s; while (!(s = it.next()).done); return s.value;
};
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const L = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", D = "0123456789";
const sets = {
  digits: [].concat(...[...D].map((a) => [...D].filter((b) => b !== a).map((b) => [a, b]))),
  letters: Array.from({ length: 60 }, () => { const a = L[Math.floor(rnd() * 26)]; let b; do b = L[Math.floor(rnd() * 26)]; while (b === a); return [a, b]; }),
  ages: [["18", "19"], ["20", "21"], ["29", "30"], ["39", "40"], ["49", "50"], ["59", "60"], ["10", "11"], ["21", "22"], ["65", "66"], ["99", "00"]],
};
for (const [k, P] of Object.entries(sets)) {
  const fails = [];
  for (const [a, b] of P) { const h = a.length > 1 ? 60 : 20; const R = check(a, b, h); if (!R.ok) fails.push(`${a}>${b}:${Math.round(R.needH || 0)}`); }
  console.log(JSON.stringify({ font: name, solid, set: k, n: P.length, ok: P.length - fails.length, fails: fails.join(" ") }));
}
