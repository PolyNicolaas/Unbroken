// The digits 0-9 for the Swirl and Grand morph fonts, made as their capitals were (gen2.js), written to digits.json:
// node digits.js, then add-digits.js puts them into source/engine/morph-fonts.js.
const F = require("./fonts2.js");
const out = { swirl: F.lobster("0123456789").glyphs, grand: F.playfair("0123456789").glyphs };
require("fs").writeFileSync(__dirname + "/digits.json", JSON.stringify(out));
for (const k in out) console.log(k, Object.keys(out[k]).map((c) => `${c}:${out[k][c][1].split("|").length}`).join(" "));
