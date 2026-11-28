// Dune Rise (Fontswan, SIL OFL 1.1, Reserved Font Name "Dune Rise": ours is called something else) as a morph font,
// at three weights: node dune.js → dune.json and dune.html (every character as the morph prints it)
const { fromFile } = require("./gen2.js");
const UNB = require("../../../engine/core.js");
const fs = require("fs");
const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?";
const out = {};
let html = `<html><body style="font:12px sans-serif;margin:10px">`;
for (const bold of [10, 20, 30]) {
  const F = fromFile({ name: "Dune " + bold, family: "DuneRise", file: __dirname + "/dune/Dune_Rise.ttf", bold, chars: CH });
  const font = { label: "Dune " + bold, glyphs: F.glyphs, cap: F.cap };
  out[bold] = F.glyphs;
  html += `<h3>bold ${bold}</h3><div style="display:flex;flex-wrap:wrap;gap:4px">`;
  for (const c of CH) {
    const L = UNB.morphLetter(c, font, { cap: 20, d: 1.34 });
    let svg = `<div style="width:64px;height:64px;color:red">${F.glyphs[c] ? "no outline" : "no glyph"}</div>`;
    if (L) {
      const x0 = Math.min(...L.x) - 2, x1 = Math.max(...L.x) + 2, y0 = Math.min(...L.y) - 2, y1 = Math.max(...L.y) + 2;
      svg = `<svg width="64" height="64" viewBox="${x0} ${-y1} ${x1 - x0} ${y1 - y0}"><path d="${L.x.map((x, i) => `${i ? "L" : "M"}${x.toFixed(2)},${(-L.y[i]).toFixed(2)}`).join("")}Z" fill="#c9a27a33" stroke="#7a3e10" stroke-width="0.5"/></svg>${L.loops !== 1 ? "<b style=color:red>" + L.loops + "</b>" : ""}`;
    }
    html += `<div style="text-align:center;border:1px solid #eee;padding:2px">${svg}<div>${c}</div></div>`;
  }
  html += `</div>`;
}
fs.writeFileSync(__dirname + "/dune.json", JSON.stringify(out));
fs.writeFileSync(__dirname + "/dune.html", html + "</body></html>");
