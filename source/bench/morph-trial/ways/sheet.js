// The morph's letters as they print (the outline the wall follows), every character in each lettering: sheet.html
// node sheet.js [solid]
const UNB = require("../../../engine/core.js");
const FONTS = require("../../../engine/fonts.js"), MF = require("../../../engine/morph-fonts.js");
const fs = require("fs");
const fonts = { Chocolate: FONTS.chocolate, Desert: MF.desert, Grand: MF.grand };
const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const solid = process.argv[2] === "solid";
let html = `<html><body style="font:12px sans-serif;margin:10px;background:#fff">`;
for (const [name, F] of Object.entries(fonts)) {
  html += `<h3 style="margin:8px 0 2px">${name}</h3><div style="display:flex;flex-wrap:wrap;gap:4px">`;
  for (const c of CH) {
    const L = UNB.morphLetter(c, F, { cap: 20, d: 1.34, solid });
    let svg = "";
    if (L) {
      const x0 = Math.min(...L.x) - 2, x1 = Math.max(...L.x) + 2, y0 = Math.min(...L.y) - 2, y1 = Math.max(...L.y) + 2;
      const d = L.x.map((x, i) => `${i ? "L" : "M"}${x.toFixed(2)},${(-L.y[i]).toFixed(2)}`).join("") + "Z";
      svg = `<svg width="64" height="64" viewBox="${x0} ${-y1} ${x1 - x0} ${y1 - y0}" preserveAspectRatio="xMidYMid meet"><path d="${d}" fill="#c9a27a33" stroke="#7a3e10" stroke-width="0.5"/></svg>`;
    }
    html += `<div style="text-align:center;border:1px solid #eee;padding:2px">${svg}<div>${c}</div></div>`;
  }
  html += `</div>`;
}
fs.writeFileSync(__dirname + `/sheet${solid ? "-solid" : ""}.html`, html + "</body></html>");
