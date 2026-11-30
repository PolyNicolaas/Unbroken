const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A93",
  title: "A picture or text after a vase: Layers and Height are back in Height and time",
  guards: "features/model/model.js modelVaseMark (body[data-vase] only while the model is the input), js/layers.js (showHeight again when the input changes)",
  why: "Nicolaas (29 November 2026), a 2.5D print of a picture with only Seconds per layer showing: \"So where do I [add] layers on the 2.5d print?\" The vase opened earlier kept the page marked as a vase.",
  how: "Opens the Wavy vase, then the Face example, then the text; reads the Layers and Height fields and the page's mark; sets Layers to 4.",
  pass: "With the vase the fields hide (its height comes from its profile); after it, for the face and the text, Layers and Height show, the page isn't marked a vase, and Layers 4 gives 4 layers. No page errors.",
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { viewport: { width: 1280, height: 820 } });
    await A.idle(page, 1000);
    const look = () => page.evaluate(() => ({ vase: document.body.dataset.vase || "", layers: !!$("layerTotalF").offsetParent || getComputedStyle($("layerTotalF")).display !== "none", height: getComputedStyle($("printHeightMM").closest("label")).display !== "none" }));
    for (const [w, k] of [["vase", null], ["face", "face"], ["text", "text"]]) {
      await page.evaluate((k) => useExample(k || EXAMPLES.find((e) => /vase/i.test(e.name)).key), k);
      await page.evaluate(() => window.unbroken.whenReady());
      o[w] = await look();
    }
    checks.push(check("the vase: Layers and Height hidden (its profile sets them)", +(o.vase.vase === "1" && !o.vase.layers && !o.vase.height), "==", 1));
    checks.push(check("the face after it: Layers and Height shown, not marked a vase", +(o.face.vase === "" && o.face.layers && o.face.height), "==", 1));
    checks.push(check("the text after it: Layers and Height shown", +(o.text.layers && o.text.height), "==", 1));
    await page.evaluate(() => { $("layerTotal").value = 4; $("layerTotal").dispatchEvent(new Event("change", { bubbles: true })); });
    await A.idle(page, 600);
    o.n = await page.evaluate(() => layerSettings().N + layerSettings().M);
    checks.push(check("Layers 4 gives 4 layers", o.n, "==", 4));
    // (Height is only how tall it stands: a printer's plate size is Width × Depth; Layer thickness, Letter size)
    o.words = await page.evaluate(() => [$("outHLab").textContent, $("layerH").closest("label").textContent.trim(), $("capH").closest("label").textContent.trim()]);
    checks.push(check("one meaning of Height: Depth on the plate, Layer thickness, Letter size", +(o.words[0] === "Depth (mm)" && /^Layer thickness/.test(o.words[1]) && /^Letter size/.test(o.words[2])), "==", 1));
    checks.push(check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
    await close();
    return { checks, notes: [JSON.stringify(o)] };
  },
};
