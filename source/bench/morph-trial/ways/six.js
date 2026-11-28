const UNB = require("../../../engine/core.js"), FONTS = require("../../../engine/fonts.js"), MF = require("../../../engine/morph-fonts.js"), fs = require("fs");
const fonts = { Chocolate: FONTS.chocolate, Desert: MF.desert, Grand: MF.grand };
const ch = process.argv[2], angles = process.argv.slice(3).map((v) => (v === "now" ? "now" : v.includes(",") ? v.split(",").map(Number) : +v));
const svg = (L) => { const x0 = Math.min(...L.x) - 2, x1 = Math.max(...L.x) + 2, y0 = Math.min(...L.y) - 2, y1 = Math.max(...L.y) + 2;
  return `<svg width="110" height="110" viewBox="${x0} ${-y1} ${x1 - x0} ${y1 - y0}"><path d="${L.x.map((x, i) => `${i ? "L" : "M"}${x.toFixed(2)},${(-L.y[i]).toFixed(2)}`).join("")}Z" fill="#c9a27a55" stroke="#6b3410" stroke-width="0.5"/></svg>${L.loops !== 1 ? "<b style=color:red>" + L.loops + " pieces</b>" : ""}`; };
let h = `<html><body style="font:15px sans-serif;margin:10px"><table><tr><th></th>${Object.keys(fonts).map((f) => `<th>${f}</th>`).join("")}</tr>`;
for (const a of angles) { h += `<tr><td style="padding:4px 10px">${a === "now" ? "now" : Array.isArray(a) ? `${a[0]}° from ${Math.round(a[1] * 100)}% across` : a === 0 ? "b. right side (0°)" : a + "°"}</td>`; for (const F of Object.values(fonts)) h += `<td>${svg(UNB.morphLetter(ch, F, { cap: 20, d: 1.34, ways: a === "now" ? null : { [ch]: [a] } }))}</td>`; h += "</tr>"; }
fs.writeFileSync(__dirname + `/try-${ch}.html`, h + "</table></body></html>");
