const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const d = 1.34, lw = 0.84;
let y = 0, body = "", W = 0;
for (const [k, t, cap] of [["script", "Happy Birthday", 29.9], ["badscript", "Happy Birthday", 35.1], ["script", "Happy Birthday", 20], ["badscript", "Happy Birthday", 20]]) {
  const f = F[k];
  const lay = UNB.textLayout(t, f, { cap, spacing: f.joined ? "font" : "even", gap: Math.max(0.15 * cap, 2.1 * d), track: 0, word: Math.max(0.5 * cap, 3 * d), lineGap: 1.7, align: "left", join: !!f.joined, dots: "keep" });
  const R = UNB.textOutline(lay, { d, cap, smooth: true, open: 90 });
  console.log(k, cap, R && R.loops);
  const line = R ? "M" + R.x.map((x, i) => `${x.toFixed(3)} ${(-R.y[i] + y).toFixed(3)}`).join("L") + "Z" : "";
  body += `<text x="0" y="${y - 2}" font-size="4" font-family="sans-serif">${k} at ${cap} mm</text><path d="${line}" fill="none" stroke="#6b3a24" stroke-width="${lw}" stroke-linejoin="round"/>`;
  W = Math.max(W, lay.width); y += lay.height + 14;
}
fs.writeFileSync("/tmp/ui/atmin.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="${(W + 8) * 6}" height="${(y + 8) * 6}" viewBox="-4 -8 ${W + 8} ${y + 8}"><rect x="-4" y="-8" width="${W + 8}" height="${y + 8}" fill="#fff"/>${body}</svg>`);
