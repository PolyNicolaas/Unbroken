// Every text font as its strokes (before tracing), stroke ends marked: node sheet.js → sheet.html
const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const lines = ["Happy Birthday", "ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "abcdefghijklm", "nopqrstuvwxyz", "0123456789 !?&"];
let html = `<html><body style="font:13px sans-serif;margin:10px;background:#fff">`;
for (const [k, font] of Object.entries(F)) {
  if (!font || !font.glyphs) continue;
  const lay = UNB.textLayout(lines.join("\n"), font, { cap: 10, spacing: font.joined ? "font" : "even", gap: 1.2, word: 4, lineGap: 1.9, align: "left", join: false, dots: "keep" });
  const W = lay.width + 4, H = lay.height + 4;
  let paths = "", ends = "";
  for (const s of lay.strokes) {
    let d = "";
    for (let i = 0; i < s.length; i += 2) d += `${i ? "L" : "M"}${s[i].toFixed(2)} ${s[i + 1].toFixed(2)}`;
    if (s.length === 2) d += `L${(s[0] + 0.01).toFixed(2)} ${s[1].toFixed(2)}`;
    paths += `<path d="${d}"/>`;
    const n = s.length;
    ends += `<circle cx="${s[0]}" cy="${s[1]}" r="0.35"/><circle cx="${s[n - 2]}" cy="${s[n - 1]}" r="0.35"/>`;
  }
  html += `<h3 style="margin:14px 0 4px">${k}: ${font.label}</h3><svg width="${W * 7}" height="${H * 7}" viewBox="-2 -2 ${W} ${H}"><g fill="none" stroke="#333" stroke-width="0.25" stroke-linecap="round" stroke-linejoin="round">${paths}</g><g fill="#e05a1a">${ends}</g></svg>`;
}
fs.writeFileSync(__dirname + "/sheet.html", html + "</body></html>");
