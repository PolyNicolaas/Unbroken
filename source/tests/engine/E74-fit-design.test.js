const UNB = require("../../engine/core.js"), FONTS = require("../../engine/fonts.js"), { check } = require("../lib/check.js");
// a closed line crosses itself? (a grid of its pieces, so 10,000 points take a moment)
function crossings(L) {
  const n = L.length, cell = new Map(), g = 0.6, key = (x, y) => Math.floor(x / g) * 1e5 + Math.floor(y / g);
  L.forEach((p, i) => { const k = key(...p); cell.has(k) ? cell.get(k).push(i) : cell.set(k, [i]); });
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let c = 0;
  L.forEach((p, i) => {
    const q = L[(i + 1) % n];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
      for (const j of cell.get(key(p[0] + a * g, p[1] + b * g)) || []) {
        if (j <= i + 1 || (i === 0 && j === n - 1)) continue;
        const r = L[j], s = L[(j + 1) % n];
        if (side(p, q, r) * side(p, q, s) < 0 && side(r, s, p) * side(r, s, q) < 0) c++;
      }
  });
  return c;
}
module.exports = {
  id: "E74", title: "A design fitted to the needle: badges as one line, every letter and digit, three joins, three needles; what's too small said; any module's design",
  guards: "engine/21-fit.js (UNB.fitDesign, fitSmallest, scaleDesign), engine/22-badge.js (UNB.badge, badgeMissing)",
  why: "The shared step for modules that draw (Nicolaas, 24 December 2026: generic, and it's the step that knows the needle, not the drawing). The trials found letters lost, an 8 read as an a, sharp corners squeezed shut, a hyphen dropped to the edge and a first version that took 1.5 s a badge.",
  how: "Every capital, digit and & ! ? . - ' between two others, as a name and as a number, on both shapes, in both fonts, at all three joins, letters 11 mm tall for a 0.84 mm line; names with accents and Cyrillic; FRED 80 at 1.19 and 1.54 mm at a size that suits, and too small for 1.54. The smallest size, then a tenth under it. A design that has no letters in it (a ring with leaves), and one part that can't be reached. The time.",
  pass: "Every line closed, with nothing to say against it, never crossing itself, its closest two stretches at least 0.8 of the line's width apart. Too small: the letters that touch are named. The smallest is clean, and a tenth smaller isn't. The leaves are joined into one line; the unreachable part is reported. A typical badge under 400 ms (about 30 on the bench).",
  async run() {
    const checks = [], say = [];
    let n = 0, cross = 0, near = 9;
    const ms = [], one = (b, font, w, join) => {
      const t = performance.now(), r = UNB.fitDesign(UNB.badge({ cap: 11, ...b }, FONTS[font]), { w, join });
      ms.push(performance.now() - t); n++;
      if (!r.ok) say.push(`${b.name}/${b.number} ${b.shape} ${font} ${w} ${join}: ${r.notes.map((x) => x.code).join()}`);
      if (n % 7 === 0 || b.long) cross += crossings(r.line);
      near = Math.min(near, r.closest / w);
      return r;
    };
    for (const font of ["sans", "pebble"]) for (const shape of ["box", "oval"]) for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&!?.-'") for (const join of [0, 1, 2])
      one(n % 2 ? { name: "N" + c + "N", number: "", shape } : { name: "", number: "1" + c + "1", shape }, font, 0.84, join);
    for (const shape of ["box", "oval"]) for (const join of [0, 1, 2]) {
      for (const [name, number] of [["FRED", "80"], ["HAPPY BIRTHDAY", "60!"], ["I", "1"], ["DAD", ""], ["", "2027"]]) one({ name, number, shape, long: true }, "sans", 0.84, join);
      for (const [name, number] of [["JOSÉ ŞÜKRÜ", "7"], ["ЗОЯ", "30"]]) one({ name, number, shape, long: true }, "pebble", 0.84, join);
      one({ name: "FRED", number: "80", shape, cap: 16, long: true }, "sans", 1.19, join);
      one({ name: "FRED", number: "80", shape, cap: 21, long: true }, "sans", 1.54, join);
    }
    checks.push(check(`badges with something to say against them, of ${n}`, say.length, "==", 0), check("lines that cross themselves", cross, "==", 0), check("the closest a line comes to itself, × its width", +near.toFixed(2), ">=", 0.8));
    const small = UNB.fitDesign(UNB.badge({ name: "FRED", number: "80", shape: "box", cap: 11 }, FONTS.sans), { w: 1.54, join: 0 });
    checks.push(check("too small for the needle: the letters that touch are named", small.notes.filter((x) => x.code === "parts-touch").map((x) => x.part).join().includes("RE") ? 1 : 0, "==", 1));
    for (const shape of ["box", "oval"]) {
      const D = UNB.badge({ name: "FRED", number: "80", shape, cap: 1 }, FONTS.sans), S = UNB.fitSmallest(D, { w: 0.84, join: 1 }, 4, 50);
      checks.push(check(`${shape}: the smallest letters, mm`, S ? +S.scale.toFixed(1) : 99, "<=", 9), check(`${shape}: a tenth smaller has something to say`, +!UNB.fitDesign(UNB.scaleDesign(D, S.scale * 0.9), { w: 0.84, join: 1 }).ok, "==", 1));
    }
    // no letters: a ring with leaves standing on it, each a closed loop with a rib
    const ring = Array.from({ length: 90 }, (_, i) => [15 * Math.cos((i * Math.PI) / 45), 15 * Math.sin((i * Math.PI) / 45)]);
    const leaf = (a, b = 0.27) => { const at = (r, t) => [r * Math.cos(a + t), r * Math.sin(a + t)]; return { name: "leaf", cut: false, lines: [[at(18, 0), at(23, b), at(29, 0), at(23, -b), at(18, 0)], [at(18, 0), at(25, 0)]] }; };
    const L = UNB.fitDesign({ shapes: [ring], parts: [0, 1, 2, 3, 4, 5].map((i) => leaf((i * Math.PI) / 3)) }, { w: 0.84, join: 1 });
    checks.push(check("a ring of leaves: one line, no notes", L.notes.map((x) => x.code).join() || "none", "==", "none"), check("… that doesn't cross itself", crossings(L.line), "==", 0));
    // a rib that nearly touches the leaf's sides pinches the space in two: each half opened, or it's said, never lost
    for (const b of [0.1, 0.13, 0.16, 0.19]) {
      const T = UNB.fitDesign({ shapes: [ring], parts: [0, 1, 2, 3, 4, 5].map((i) => leaf((i * Math.PI) / 3, b)) }, { w: 0.84, join: 0 });
      checks.push(check(`leaves ${b} wide: clean, or said`, +(!T.ok || crossings(T.line) === 0), "==", 1));
    }
    const lost = UNB.fitDesign({ shapes: [ring], parts: [{ name: "far", cut: false, lines: [[[80, 80], [85, 80]]] }] }, { w: 0.84 });
    checks.push(check("a part nothing can reach is reported", +lost.notes.some((x) => x.code === "no-join" && x.part === "far"), "==", 1));
    checks.push(check("characters a font hasn't got", UNB.badgeMissing("JOSÉ Б", FONTS.sans).join(""), "==", "ÉБ"));
    ms.sort((a, b) => a - b);
    checks.push(check("a typical badge, ms", Math.round(ms[ms.length >> 1]), "<=", 400));
    return { checks, notes: say.slice(0, 20).join("  \n") };
  },
};
