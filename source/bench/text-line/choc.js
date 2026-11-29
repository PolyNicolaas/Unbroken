const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const f = F.chocolate, d = 1.34, cap = +(process.argv[3] || 15), t = (process.argv[2] || "Happy\\nBirthday").replace(/\\n/g, "\n");
const sp = process.env.SP || "font";
const lay = UNB.textLayout(t, f, { cap, spacing: sp, gap: 1.6 * d, track: 0, word: 0.5 * cap, lineGap: 1.7, align: "left", join: false, dots: "keep" });
const R = UNB.textOutline(lay, { d, cap, outline: true, font: f, text: t.replace(/\s/g, "") });
console.log(R && { loops: R.loops, joins: R.joins, slits: R.slits, filled: R.filled }, lay.width.toFixed(1), lay.height.toFixed(1));
let hair = "";
for (const s of lay.strokes) { let p = ""; for (let i = 0; i < s.length; i += 2) p += `${i ? "L" : "M"}${s[i].toFixed(2)} ${s[i + 1].toFixed(2)}`; hair += `<path d="${p}"/>`; }
const line = R ? "M" + R.x.map((x, i) => `${x.toFixed(3)} ${(-R.y[i]).toFixed(3)}`).join("L") + "Z" : "";
const W = lay.width + 8, H = lay.height + 8;
fs.writeFileSync("/tmp/ui/choc.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 14}" height="${H * 14}" viewBox="-4 -4 ${W} ${H}"><rect x="-4" y="-4" width="${W}" height="${H}" fill="#fff"/><g fill="none" stroke="#bbb" stroke-width="0.15">${hair}</g><path d="${line}" fill="none" stroke="#6b3a24" stroke-width="0.84" stroke-linejoin="round" opacity="0.85"/></svg>`);
