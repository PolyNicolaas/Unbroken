const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A94",
  title: "Nothing left over from the last design: the skull after a vase or a morph, the rows after text, an open tool after Undo",
  guards: "features/model/model.js (the skull example loads the skull), js/pipeline.js (data-made only while the text is the input), js/map.js mapPartsSync with js/art.js useExample and js/history.js syncDesignUI",
  why: "Nicolaas (29 November 2026), after Layers went missing on a 2.5D print because of a vase opened earlier: \"Check for other bugs like this and let's fix some of them.\" A sweep of example pairs found these.",
  how: "Opens the Wavy vase then the Skull cup; A into B then the Skull cup; the lettering then the Skull cup; the Wavy vase, the Art tool open, the face, then Undo.",
  pass: "The skull cup opens as the skull (an STL, not the vase or the morph, Kind on STL); after text the page isn't marked as text made from strokes; after Undo back to the vase, the open Art tool shows the vase's Kind only, as when it was opened on the vase. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { viewport: { width: 1280, height: 820 } });
    await A.idle(page, 1000);
    const go = async (k) => { await page.evaluate((k) => { useExample(k); recordSoon(); }, k); await page.evaluate(() => window.unbroken.whenReady()); await A.idle(page, 1200); };
    const model = () => page.evaluate(() => ({ name: st.model && st.model.name, vase: !!(st.model && st.model.vase), stl: $("mfStl").checked, mark: document.body.dataset.vase || "", made: document.body.dataset.made || "" }));
    await go("wavyvase"); await go("skull"); o.afterVase = await model();
    await go("letters"); await go("skull"); o.afterMorph = await model();
    await go("lettering"); await go("skull"); o.afterText = await model();
    for (const [w, m] of [["after the vase", o.afterVase], ["after A into B", o.afterMorph]])
      checks.push(check(`the skull cup ${w}: the skull, an STL`, +(m.name === "sample skull cup" && !m.vase && m.stl && m.mark === ""), "==", 1));
    checks.push(check("after the lettering: not marked as text made from strokes", +(o.afterText.made === ""), "==", 1));
    await go("wavyvase");
    await page.evaluate(() => mapOpen("art")); await A.idle(page, 300);
    const profile = () => page.evaluate(() => !$("vaseProfile").closest(".part-off"));
    o.vaseShown = await profile();
    await go("face");
    await page.click("#undoBtn"); await page.evaluate(() => window.unbroken.whenReady()); await A.idle(page, 600);
    o.undoShown = await profile();
    o.undoName = await page.evaluate(() => st.model && st.model.vase && st.art.kind); o.undoState = await page.evaluate(() => ({ kind: st.art.kind, name: st.model && st.model.name, vase: !!(st.model && st.model.vase), mark: document.body.dataset.vase, tool: document.body.dataset.tool, rec: typeof recordNow }));
    checks.push(check("Undo back to the vase, the Art tool open: its parts as when opened on the vase", +(o.undoShown === o.vaseShown && o.undoName === "model"), "==", 1));
    checks.push(check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
    await close();
    return { checks, notes: [JSON.stringify(o)] };
  },
};
