const S = require("../lib/scenes.js"), { trace, UNB } = require("../lib/trace.js"), { check } = require("../lib/check.js");
const W = 0.84, D = 1.34;                                   // 18G needle and 0.5 mm gap: line width and centre-to-centre spacing (mm)
module.exports = {
  id: "E07", title: "Smallest print size that keeps the spacing, loops included",
  guards: "nonsense sizes from the \"Smallest that fits\" search; results that depend on history; a size that only fits before the strands and stroke-end loops are added",
  why: "\"Smallest that fits\" picks the print size, so a wrong answer wastes chocolate or gives an unprintable design. The search lays out the real print at every size it tries (doubled strokes as two strands, a keyhole loop at each stroke end) so the size it reports is one where the finished line keeps its spacing. It once returned tiny widths that broke the drawing's shape, and answers that depended on what had been run before. A new picture starts inside 40 × 40 mm, or at that size when it's bigger (the medium and high detail marks went in v225).",
  how: "Traces the leaf and runs the search with an 18G needle and a 0.5 mm gap (spacing 1.34 mm) twice, up to the 340 mm plate width. Then traces the leaf at that width and at 1.3 × it the way the app does and measures the finished line, and the share of it the preview shades as pushed off the drawing (more than engine.movedTolerance from the fitted series); and the same at 80% of the smallest width.",
  pass: "The search reports that the spacing fits; repeating it gives the same width; the width is between 15 and 340 mm; at the smallest and at 1.3 × it the finished line has no crossings and its closest gap is at least 90% of the spacing; at 1.3 × at most 3% of it is pushed off the drawing; below the smallest width more is pushed off.",
  slow: true,
  async run() {
    const r = trace(S.sample("leaf"), { spacingMM: D, lineMM: W }), bw = Math.max(1, r.walk.bbox.maxX - r.walk.bbox.minX);
    const runSearch = (...a) => { const it = UNB.smallestPrintSteps(...a); let x = it.next(); while (!x.done) x = it.next(); return x.value; };   // the search, run to the end
    const run = (maxShift) => runSearch(r.walk, r.w, r.h, { spacing: D, bboxW: bw, lineRatio: W / D, loop: 1, current: 100, maxW: 340, minW: 5, maxShift, maxAngle: 90, minGap: 0.75, allow: null });
    const [a, b] = [run(0.022), run(0.022)], low = a.width, checks = [];
    checks.push(check("spacing fits", a.fits, "==", true), check("repeat gives the same width (mm difference)", Math.abs(low - b.width), "<=", 0.01), check("width (mm)", low, ">=", 15, 1), check("width (mm)", low, "<=", 340, 1));
    const at = (k) => trace(S.sample("leaf"), { spacingMM: D, lineMM: W, outW: k * low }), m = at(1.3);
    for (const [name, t] of [["smallest", at(1)], ["1.3 × smallest", m]])
      checks.push(check(`${name}, finished line: crossings`, t.fin.after, "==", 0), check(`${name}, finished line: closest gap (spacings)`, Number.isFinite(t.fin.gap) ? t.fin.gap / t.dpx : 99, ">=", 0.9));
    // what the preview shades as moved lines: little a bit above the smallest, more below the smallest
    const below = at(0.8);
    checks.push(check("1.3 × smallest: share of the line pushed off the drawing (%)", 100 * m.fin.problems.driftShare, "<=", 3), check("80% of the smallest width: share pushed off (%)", 100 * below.fin.problems.driftShare, ">", 100 * m.fin.problems.driftShare));
    return { checks, notes: `smallest ${low.toFixed(1)} mm · pushed off: ${(100 * m.fin.problems.driftShare).toFixed(1)}% at 1.3 ×, ${(100 * below.fin.problems.driftShare).toFixed(1)}% at 0.8 ×` };
  },
};
