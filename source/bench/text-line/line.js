// Text as one line straight from its strokes (UNB.textOutline), against today's traced line: node line.js [font] [text]
const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const font = process.argv[2] || "sans", text = (process.argv[3] || "Happy\\nBirthday").replace(/\\n/g, "\n");
const cap = +(process.argv[4] || 12), d = 1.34, lw = 0.84;
const f = F[font];
const lay = UNB.textLayout(text, f, { cap, spacing: f.joined ? "font" : "even", gap: Math.max(0.15 * cap, 2.1 * d), track: 0, word: Math.max(0.5 * cap, 2 * d), lineGap: 1.7, align: "center", join: !!f.joined, dots: "keep" });
// the font's polygons made smooth: Chaikin, 4 rounds, a corner sharper than 40° kept sharp
function smooth(st) {
  let P = [];
  for (let i = 0; i < st.length; i += 2) P.push([st[i], st[i + 1]]);
  if (P.length < 3) return st;
  const closed = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6;
  const corner = (Q, i) => {
    if (i === 0 || i === Q.length - 1) return !closed;
    const a = Q[i - 1], b = Q[i], c = Q[i + 1];
    const t = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    return t > (40 * Math.PI) / 180;
  };
  let fixed = P.map((_, i) => corner(P, i));
  for (let r = 0; r < 4; r++) {
    const Q = [], F = [];
    for (let i = 0; i < P.length; i++) {
      if (fixed[i]) { Q.push(P[i]); F.push(true); }
      if (i === P.length - 1) break;
      const a = P[i], b = P[i + 1];
      Q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]); F.push(false);
      Q.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); F.push(false);
    }
    if (fixed[P.length - 1] && !(Q.length && Q[Q.length - 1] === P[P.length - 1])) { Q.push(P[P.length - 1]); F.push(true); }
    if (closed && !fixed[0]) Q.push(Q[0]), F.push(false);
    P = Q; fixed = F;
  }
  return P.flat();
}
if (!process.env.RAW) lay.strokes = lay.strokes.map(smooth);
const t0 = Date.now();
const R = UNB.textOutline(lay, { d, cap });
console.log(font, "ms", Date.now() - t0, R && { n: R.x.length, loops: R.loops, slits: R.slits, joins: R.joins, filled: R.filled });
const W = lay.width + 8, H = lay.height + 8;
let hair = "";
for (const s of lay.strokes) { let p = ""; for (let i = 0; i < s.length; i += 2) p += `${i ? "L" : "M"}${s[i].toFixed(2)} ${s[i + 1].toFixed(2)}`; hair += `<path d="${p}"/>`; }
let line = "";
if (R) line = "M" + R.x.map((x, i) => `${x.toFixed(3)} ${(-R.y[i]).toFixed(3)}`).join("L") + "Z";
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 30}" height="${H * 30}" viewBox="-4 -4 ${W} ${H}"><rect x="-4" y="-4" width="${W}" height="${H}" fill="#fff"/>
<g fill="none" stroke="#bbb" stroke-width="0.15">${hair}</g>
<path d="${line}" fill="none" stroke="#6b3a24" stroke-width="${lw}" stroke-linejoin="round" opacity="0.85"/>
<path d="${line}" fill="none" stroke="#222" stroke-width="0.08"/></svg>`;
fs.writeFileSync(`/tmp/ui/tl-${font}.svg`, svg);
fs.writeFileSync(`/tmp/ui/tl-${font}.json`, JSON.stringify(R ? { x: R.x, y: R.y } : null));
