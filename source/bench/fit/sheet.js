/* Sheets of badges to look over: node sheet.js joins | letters | names | needles | smallest → jobs-….json (draw.py) */
const fs = require("fs"), path = require("path"), vm = require("vm"), UNB = require("../../engine/core.js");
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../../engine/fonts.js"), "utf8"), sb);
const FONT = sb.window.UNB_FONTS || sb.UNB_FONTS;
const JOIN = ["Hidden", "Touching", "Strong"], which = process.argv[2] || "joins", J = [];
const add = (b, w, join, label) => {
  const r = UNB.fitDesign(UNB.badge({ cap: 11, ...b }, FONT[b.font || "sans"]), { w, join });
  r.label = label && `${label}  ${r.size.map((v) => v.toFixed(0)).join(" x ")} mm`;
  J.push(r);
};
const shapes = Object.keys(UNB.BADGE_SHAPES);
if (which === "joins") for (const j of [0, 1, 2]) for (const shape of shapes) add({ name: "FRED", number: "80", shape }, 0.84, j, JOIN[j]);
if (which === "letters") for (const font of ["sans", "pebble"]) for (const shape of shapes) for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&!?") add({ name: c, number: "", shape, font }, 0.84, 1, "");
if (which === "names") for (const [name, number] of [["JO", "5"], ["ANNA & BOB", "25"], ["KATHERINE", "100"], ["O'NEIL", "4-5"]]) for (const shape of shapes) add({ name, number, shape }, 0.84, 1, "Touching");
if (which === "needles") for (const shape of shapes) for (const w of [0.84, 1.19, 1.54]) add({ name: "FRED", number: "80", shape }, w, 1, `${w} mm needle`);
if (which === "smallest")
  for (const shape of shapes) for (const j of [0, 1, 2]) for (const w of [0.84, 1.19, 1.54]) {
    const S = UNB.fitSmallest(UNB.badge({ name: "FRED", number: "80", shape, cap: 1 }, FONT.sans), { w, join: j }, 5 * w, 60 * w);
    add({ name: "FRED", number: "80", shape, cap: S.scale }, w, j, `${w} mm, ${JOIN[j]}, letters ${S.scale.toFixed(1)} mm`);
  }
fs.writeFileSync(`jobs-${which}.json`, JSON.stringify(J));
console.log(J.length, "badges,", J.filter((r) => !r.ok).length, "with something to say");
for (const r of J) if (!r.ok || which === "smallest") console.log(r.label, r.notes.map((n) => n.code + " " + (n.part || "")).join(", "));
