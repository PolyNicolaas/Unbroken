// The ways into a text font's counters, side by side: node ways.js [font] → /tmp/ui/tw-<font>.svg
const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const font = process.argv[2] || "sans", f = F[font], cap = 14, d = 1.34, lw = 0.84;
const text = "a b d e g o p q\nB D O P R 0 6 8 9";
const corner = (deg, a, u) => [[deg, a, u]];
const OPT = {
  "A · Bottom": Object.fromEntries([..."abdegopqBDOPR0689"].map((c) => [c, "B8".includes(c) || c === "8" ? [270, 270] : [270]])),
  "B · Next to the stem": { a: corner(270, 0.8, 0), b: corner(270, 0.2, 0), d: corner(270, 0.8, 0), g: corner(270, 0.8, 0), q: corner(270, 0.8, 0), p: corner(270, 0.2, 0), e: [0], o: [90], B: [[90, 0.2, 1], [270, 0.2, 0]], D: corner(270, 0.15, 0), O: [90], P: corner(270, 0.15, 0), R: corner(270, 0.15, 0), 0: [90], 6: corner(90, 0.25, 1), 8: [90, 270], 9: corner(270, 0.8, 0) },
  "C · Top": Object.fromEntries([..."abdegopqBDOPR0689"].map((c) => [c, "B8".includes(c) ? [90, 90] : [90]])),
  "D · Shortest (automatic)": null,
};
let y = 0, body = "";
const smooth = require("./smooth.js");
for (const [name, W] of Object.entries(OPT)) {
  const lay = UNB.textLayout(text, f, { cap, spacing: "even", gap: Math.max(0.15 * cap, 2.1 * d), track: 0, word: 5, lineGap: 1.7, align: "left", join: false, dots: "keep" });
  lay.strokes = lay.strokes.map(smooth);
  const R = UNB.textOutline(lay, { d, cap, ways: W, text: text.replace(/\n/g, ""), font: f });
  console.log(name, R && R.loops, R && R.slits);
  let hair = "";
  for (const s of lay.strokes) { let p = ""; for (let i = 0; i < s.length; i += 2) p += `${i ? "L" : "M"}${s[i].toFixed(2)} ${(s[i + 1] + y + 8).toFixed(2)}`; hair += `<path d="${p}"/>`; }
  const line = R ? "M" + R.x.map((x, i) => `${x.toFixed(3)} ${(-R.y[i] + y + 8).toFixed(3)}`).join("L") + "Z" : "";
  body += `<text x="0" y="${y + 3}" font-size="3.2" font-family="sans-serif" font-weight="bold">${name}</text><g fill="none" stroke="#bbb" stroke-width="0.15">${hair}</g><path d="${line}" fill="none" stroke="#6b3a24" stroke-width="${lw}" stroke-linejoin="round" opacity="0.85"/>`;
  y += lay.height + 16;
}
const W = 150;
fs.writeFileSync(`/tmp/ui/tw-${font}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 12}" height="${y * 12}" viewBox="-4 -2 ${W} ${y}"><rect x="-4" y="-2" width="${W}" height="${y}" fill="#fff"/>${body}</svg>`);
