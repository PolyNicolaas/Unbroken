const UNB = require("../../engine/core.js"), F = require("../../engine/fonts.js"), fs = require("fs");
const f = F[process.argv[2] || "script"], d = 1.34, cap = 12, text = process.argv[3] || "JKLMNOPQR";
const lay = UNB.textLayout(text, f, { cap, spacing: f.joined ? "font" : "even", gap: Math.max(0.15 * cap, 2.1 * d), track: 0, word: 3 * d, lineGap: 1.7, align: "left", join: !!f.joined, dots: "keep" });
const dbg = {};
const R = UNB.textOutline(lay, { d, cap, smooth: true, open: 90, debug: dbg });
console.log(R && { loops: R.loops, joins: R.joins, slits: R.slits, filled: R.filled }, lay.width, lay.height, dbg.w, dbg.h);
const { ink, w, h } = dbg; const b2 = Buffer.alloc(w * h); for (let i = 0; i < w * h; i++) b2[i] = (process.env.S0 ? dbg.ink0 : ink)[i] ? 0 : 255;
fs.writeFileSync("/tmp/ui/ink2.pgm", Buffer.concat([Buffer.from(`P5 ${w} ${h} 255\n`), b2]));
