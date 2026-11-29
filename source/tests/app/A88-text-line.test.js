const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A88",
  title: "Text for a printer: one line made from the font's strokes, round letters open at the top, joins along the baseline",
  guards: "features/textline/textline.js and UNB.textOutline (engine 20-morph.js): the line built from the strokes, not traced from a picture; ?off=textline traces it as before",
  why: "Nicolaas (28 November 2026): \"the text is just not that clean\". The picture the text was traced from was only about 4 px a mm: ramps at the joins, notches, wobble. He picked the openings at the top of four (bottom, by the stem, top, shortest), lines printed apart, a dot on a stalk.",
  how: "Types Happy and Birthday on two lines in Sans, for a printer; reads the walk the line came from, the fit and the joins. Opens it again with ?off=textline.",
  pass: "On: the walk is a vector one (made from the strokes), one closed line, fitted within 0.05 mm, with connectors marked; off: a traced walk. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    const read = (page) =>
      page.evaluate(() => ({ vector: !!(st.walk && st.walk.vector), fit: $("chip") ? $("chip").textContent : "", conn: st.jumpF ? st.jumpF.reduce((a, v) => a + (v ? 1 : 0), 0) : 0, final: !!st.final }));
    for (const off of [false, true]) {
      const { page, errors, close } = await A.open(ctx, { example: "lettering", url: off ? ctx.url + "?off=textline" : undefined, viewport: { width: 1280, height: 860 } });
      await A.idle(page, 3000);
      await page.evaluate(() => {
        $("font").value = "sans";
        $("font").dispatchEvent(new Event("change", { bubbles: true }));
      });
      await page.evaluate(() => {
        $("textIn").value = "Happy\nBirthday";
        $("textIn").dispatchEvent(new Event("input", { bubbles: true }));
      });
      for (let i = 0; i < 40 && !(await page.evaluate(() => !!st.final && !!st.walk)); i++) await A.idle(page, 500);
      await A.idle(page, 3000);
      const r = (o[off ? "off" : "on"] = await read(page));
      if (!off) {
        checks.push(check("on: the line is made from the strokes (a vector walk)", +r.vector, "==", 1));
        const err = +((r.fit.match(/error ([\d.]+)/) || [])[1] || 9);
        checks.push(check("on: fitted close (error, mm)", err, "<=", 0.05));
        checks.push(check("on: the joins are marked as connectors", +(r.conn > 0), "==", 1));
      } else checks.push(check("off: traced from the picture, as before", +r.vector, "==", 0));
      if (!off) {
        // Desert (in place of Dune Rise): its outlines, filled and outlined as a morph's letters are
        await page.evaluate(() => {
          $("font").value = "desert";
          $("font").dispatchEvent(new Event("change", { bubbles: true }));
        });
        for (let i = 0; i < 30; i++) {
          await A.idle(page, 500);
          if (await page.evaluate(() => !!(st.walk && st.walk.vector) && st.srcLabel && /Desert/.test(st.srcLabel))) break;
        }
        o.desert = await read(page);
        checks.push(check("Desert: made from its outlines (a vector walk)", +o.desert.vector, "==", 1));
        checks.push(check("Desert: no Dune Rise any more", await page.evaluate(() => +!!document.querySelector("#font option[value=dune]")), "==", 0));
      }
      const pageErrors = errors.filter((e) => !/favicon\.ico/.test(e));
      checks.push(check(`${off ? "off" : "on"}: no page errors`, pageErrors.length, "==", 0));
      await close();
    }
    return { checks, notes: [JSON.stringify(o).slice(0, 1200)] };
  },
};
