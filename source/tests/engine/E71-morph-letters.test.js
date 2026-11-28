const T = require("../lib/trace.js"),
  { check } = require("../lib/check.js"),
  UNB = T.UNB,
  FONTS = require("../../engine/fonts.js"),
  MF = require("../../engine/morph-fonts.js");
module.exports = {
  id: "E71",
  title: "Morph letters: the digits in every lettering, one letter into another, one number into the next",
  guards:
    "engine/20-morph.js (UNB.MORPH_CHARS with 0–9) and engine/morph-fonts.js (Desert's and Grand's digits): each digit one outline, and letter to letter and digit to digit passing the check as the 28 November trials did",
  why: "Nicolaas (28 November 2026): morph from one letter to another, and add numbers.",
  how: "Makes 0–9 in Chocolate, Desert and Grand; runs the morph check (20 mm letters, 20 mm tall) for A → B, 1 → 2, 7 → 8 (Chocolate), M → W (Grand), 3 → 4 (Desert), and 29 → 30 (Chocolate, solid, 60 mm tall: two-digit numbers print with Solid letters).",
  pass: "Every digit is one closed outline in each lettering; each of the morphs prints.",
  slow: true,
  async run() {
    const fonts = { chocolate: FONTS.chocolate, desert: MF.desert, grand: MF.grand },
      notes = [];
    let bad = [];
    for (const [k, F] of Object.entries(fonts))
      for (const c of "0123456789") {
        const L = UNB.morphLetter(c, F, { cap: 20, d: 1.34 });
        if (!L || L.loops !== 1) bad.push(`${k} ${c}`);
      }
    const OPT = { h: 0.3, w: 0.84, d: 1.34, overhang: 0.28, budget: 20000 };
    const morph = (F, a, b, h, solid) => {
      const loop = (c) => {
        const L = UNB.morphLetter(c, F, { cap: 20, d: 1.34, solid });
        return UNB.vaseLineLoop(L.x, L.y);
      };
      const A = loop(a),
        B = loop(b),
        r = Math.max(A.reach, B.reach);
      const V = Object.assign(UNB.vaseDefaults(), {
        height: h,
        profile: [[0, r], [1, r]],
        move: { kind: "none", size: 0, count: 1, shift: 0, flip: 0 },
        texture: { kind: "none" },
        plan: { kind: "drawing", loop: A.loop, round: 0.12 },
        planTop: { kind: "drawing", loop: B.loop, round: 0, match: "corners", keepApart: true, turn: 0 },
      });
      const it = UNB.morphCheck(V, OPT);
      let s;
      while (!(s = it.next()).done);
      return s.value;
    };
    const tries = [
      ["chocolate", "A", "B", 20],
      ["chocolate", "1", "2", 20],
      ["chocolate", "7", "8", 20],
      ["grand", "M", "W", 20],
      ["desert", "3", "4", 20],
      ["chocolate", "29", "30", 60, true],
    ];
    const fails = [];
    for (const [k, a, b, h, solid] of tries) {
      const R = morph(fonts[k], a, b, h, solid);
      notes.push(`${k} ${a} → ${b}${solid ? " (solid)" : ""}, ${h} mm: ${R.ok ? `prints (turned ${R.turn}°)` : `needs ${R.needH} mm`}`);
      if (!R.ok) fails.push(`${a}→${b}`);
    }
    return {
      checks: [
        check("digits that aren't one outline", bad.length, "==", 0),
        check("letter and number morphs that don't print", fails.length, "==", 0),
      ],
      notes: [bad.join(", "), ...notes].filter(Boolean),
    };
  },
};
