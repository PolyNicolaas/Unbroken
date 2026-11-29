// Every text font through the new line (UNB.textOutline): node fonts.js [font…] → /tmp/ui/tf2-<font>.svg
const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const d = 1.34, lw = 0.84, cap = 12;
const rows = ["ABCDEFGHI", "JKLMNOPQR", "STUVWXYZ", "abcdefghijklm", "nopqrstuvwxyz", "0123456789", "!?&"];
for (const k of process.argv.slice(2).length ? process.argv.slice(2) : ["sans", "script", "pebble", "badscript", "dune", "chocolate"]) {
  const f = F[k];
  let y = 0, body = "", W = 0;
  for (const row of rows) {
    const text = [...row].filter((c) => f.glyphs[c]).join("");
    if (!text) continue;
    const lay = UNB.textLayout(text, f, { cap, spacing: f.joined ? "font" : "even", gap: Math.max(0.15 * cap, 2.1 * d), track: 0, word: 3 * d, lineGap: 1.7, align: "left", join: !!f.joined, dots: "keep" });
    const R = f.hairline ? null : UNB.textOutline(lay, { d, cap, smooth: true, open: 90 });
    let hair = "";
    for (const s of lay.strokes) { let p = ""; for (let i = 0; i < s.length; i += 2) p += `${i ? "L" : "M"}${s[i].toFixed(2)} ${(s[i + 1] + y).toFixed(2)}`; hair += `<path d="${p}"/>`; }
    const line = R ? "M" + R.x.map((x, i) => `${x.toFixed(3)} ${(-R.y[i] + y).toFixed(3)}`).join("L") + "Z" : "";
    body += `<g fill="none" stroke="#bbb" stroke-width="0.15">${hair}</g><path d="${line}" fill="none" stroke="#6b3a24" stroke-width="${lw}" stroke-linejoin="round" opacity="0.85"/>`;
    W = Math.max(W, lay.width);
    y += lay.height + 7;
    console.log(k, row, R ? R.loops : "-");
  }
  fs.writeFileSync(`/tmp/ui/tf2-${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${(W + 8) * 9}" height="${(y + 4) * 9}" viewBox="-4 -4 ${W + 8} ${y + 4}"><rect x="-4" y="-4" width="${W + 8}" height="${y + 4}" fill="#fff"/><text x="-3" y="-1" font-size="2.5" font-family="sans-serif">${f.label}</text>${body}</svg>`);
}
