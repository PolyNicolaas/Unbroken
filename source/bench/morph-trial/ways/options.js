// The ways into each letter: options to choose from (28 November 2026). Each cut runs from inside a counter out
// through the stroke, in the letter's box (u 0…1 across, v 0…1 up). node options.js → options.html
const UNB = require("../../../engine/core.js");
const FONTS = require("../../../engine/fonts.js"), MF = require("../../../engine/morph-fonts.js");
const fs = require("fs");
const fonts = { Chocolate: FONTS.chocolate, Desert: MF.desert, Grand: MF.grand };
// each: a direction (degrees: 0 right, 90 up, 180 left, 270 down) for each counter, top to bottom
const OPT = {
  A: { "crossbar split (down)": [270], "apex split (up)": [90], "left leg": [180] },
  B: { "top and bottom": [90, 270], "stem, twice (left)": [180, 180], "right side, twice": [0, 0] },
  D: { "top": [90], "stem (left)": [180], "right side": [0] },
  O: { "top": [90], "bottom": [270], "right side": [0] },
  P: { "under the bowl (down)": [270], "top": [90], "stem (left)": [180] },
  Q: { "top": [90], "left side": [180] },
  R: { "under the bowl (down)": [270], "top": [90], "stem (left)": [180] },
  0: { "top": [90], "bottom": [270], "right side": [0] },
  4: { "open top": [90], "left": [180], "down": [270] },
  6: { "up into the tail": [60], "right side": [0] },
  8: { "like an S": [180, 0], "top and bottom": [90, 270], "left, twice": [180, 180] },
  9: { "down from the tail": [240], "left side": [180] },
};
const svgOf = (L, cuts) => {
  if (!L) return `<div style="width:70px;height:70px;color:#c00">none</div>`;
  const x0 = Math.min(...L.x) - 2, x1 = Math.max(...L.x) + 2, y0 = Math.min(...L.y) - 2, y1 = Math.max(...L.y) + 2;
  const d = L.x.map((x, i) => `${i ? "L" : "M"}${x.toFixed(2)},${(-L.y[i]).toFixed(2)}`).join("") + "Z";
  return `<svg width="70" height="70" viewBox="${x0} ${-y1} ${x1 - x0} ${y1 - y0}"><path d="${d}" fill="#c9a27a55" stroke="#6b3410" stroke-width="0.5"/></svg>${L.loops !== 1 ? '<div style="color:#c00">' + L.loops + " pieces</div>" : ""}`;
};
let html = `<html><body style="font:12px sans-serif;margin:10px;background:#fff"><table style="border-collapse:collapse">`;
html += `<tr><th></th><th style="text-align:left;padding:2px 6px">way in</th>${Object.keys(fonts).map((f) => `<th>${f}</th>`).join("")}</tr>`;
for (const [c, opts] of Object.entries(OPT)) {
  const rows = [["now", undefined], ...Object.entries(opts)];
  rows.forEach(([name, cuts], i) => {
    html += `<tr style="border-top:${i ? "1px solid #eee" : "2px solid #999"}"><td style="font:bold 22px sans-serif;padding:0 8px">${i ? "" : c}</td><td style="padding:2px 6px;color:${i ? "#000" : "#888"}">${i ? String.fromCharCode(96 + i) + ". " : ""}${name}</td>`;
    for (const F of Object.values(fonts)) {
      const L = UNB.morphLetter(c, F, { cap: 20, d: 1.34, ways: cuts ? { [c]: cuts } : null });
      html += `<td style="padding:1px 6px">${svgOf(L)}</td>`;
    }
    html += `</tr>`;
  });
}
fs.writeFileSync(__dirname + "/options.html", html + "</table></body></html>");
// one page per letter, bigger (to go through them one by one)
for (const [c, opts] of Object.entries(OPT)) {
  const rows = [["now", undefined], ...Object.entries(opts)];
  let h = `<html><body style="font:15px sans-serif;margin:10px;background:#fff"><table style="border-collapse:collapse"><tr><th></th>${Object.keys(fonts).map((f) => `<th>${f}</th>`).join("")}</tr>`;
  rows.forEach(([name, cuts], i) => {
    h += `<tr style="border-top:1px solid #ddd"><td style="padding:4px 10px;color:${i ? "#000" : "#888"}">${i ? String.fromCharCode(96 + i) + ". " : ""}${name}</td>`;
    for (const F of Object.values(fonts)) h += `<td style="padding:2px 10px">${svgOf(UNB.morphLetter(c, F, { cap: 20, d: 1.34, ways: cuts ? { [c]: cuts } : null })).replace(/width="70" height="70"/, 'width="110" height="110"')}</td>`;
    h += `</tr>`;
  });
  fs.writeFileSync(__dirname + `/letter-${c}.html`, h + "</table></body></html>");
}
