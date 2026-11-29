const T = require("../lib/trace.js"),
  { check } = require("../lib/check.js"),
  UNB = T.UNB,
  FONTS = require("../../engine/fonts.js"),
  MF = require("../../engine/morph-fonts.js");
module.exports = {
  id: "E72",
  title: "Lettering made as outlines: every morph character at the morph's smallest height, Desert text at its own, the text line's joins and slits stamped",
  guards:
    "web-app/features/morph/morph.js (MORPH_MIN_CAP: 17 mm), engine/morph-fonts.js (Desert for text: its minCap) and engine/20-morph.js (morphOutline: joins worked out in the box round their two pieces, joins and slits stamped without a distance transform of the whole grid)",
  why: "The 29 November 2026 clean-up: at the morph's old 14 mm some letters didn't make (I J O S U 8 in Chocolate, C D I N S U 0 in Desert, and Grand's F at 15 and 16), and a Desert text under about 18 mm fell back to being traced. Making a text line took 1.5 s for Happy Birthday, mostly distance transforms of the whole grid for each join.",
  how: "Makes every morph character (UNB.MORPH_CHARS) in Chocolate, Desert and Grand at 17 mm; lays out the Desert digits, capitals and !? as text at Desert's minCap and makes their lines; times the Sans text line for Happy Birthday on two lines.",
  pass: "Every character is one outline; every Desert text line is one loop; Happy Birthday on two lines is one loop in under 2.5 s.",
  slow: true,
  async run() {
    const fonts = { chocolate: FONTS.chocolate, desert: MF.desert, grand: MF.grand },
      chars = UNB.MORPH_CHARS || "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!?",
      bad = [];
    for (const [k, F] of Object.entries(fonts))
      for (const c of chars)
        if (F.glyphs[c]) {
          const L = UNB.morphLetter(c, F, { cap: 17, d: 1.34 });
          if (!L || L.loops !== 1) bad.push(`${k} ${c}`);
        }
    const D = FONTS.desert,
      d = 1.34,
      badText = [];
    for (const t of ["0123456789", "ABCDEFGHIJKLM", "NOPQRSTUVWXYZ", "!?"]) {
      const lay = UNB.textLayout(t, D, { cap: D.minCap, spacing: "even", gap: 1.6 * d, track: 0, word: 3 * d, lineGap: 1.7, align: "left", join: false, dots: "keep" });
      const R = UNB.textOutline(lay, { d, cap: D.minCap, outline: true, font: D, text: t });
      if (!R || R.loops !== 1) badText.push(t);
    }
    const S = FONTS.sans,
      lay = UNB.textLayout("Happy\nBirthday", S, { cap: 15, spacing: "even", gap: 2.1 * d, track: 0, word: 3 * d, lineGap: 1.7, align: "center", join: false, dots: "keep" }),
      t0 = Date.now(),
      R = UNB.textOutline(lay, { d, cap: 15, smooth: true, open: 90 }),
      ms = Date.now() - t0;
    return {
      checks: [
        check("morph characters that don't make at 17 mm (Chocolate, Desert, Grand)", bad.length, "==", 0),
        check("Desert text lines that aren't one loop at its smallest height", badText.length, "==", 0),
        check("Happy Birthday (Sans, two lines): one loop", R ? R.loops : 0, "==", 1),
        check("… made in (ms)", ms, "<", 2500),
      ],
      notes: [`not made: ${bad.join(", ") || "none"}; Desert text: ${badText.join(" / ") || "all one loop"}; Desert minCap ${D.minCap} mm; Happy Birthday ${ms} ms`],
    };
  },
};
