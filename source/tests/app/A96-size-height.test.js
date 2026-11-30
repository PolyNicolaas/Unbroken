const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A96",
  title: "The Size card's Height: the print's whole size in one place, the same Height as in Layers",
  guards: "js/layers.js sizeHeight (mirrored with Layers' Height), index.html #sizeZRow, js/map.js sizeText (W × D × H)",
  why: "Nicolaas (29 November 2026) picked \"one Size box with a height\": Width × Depth × Height together for a 2.5D print, Height staying in Layers too.",
  how: "Opens the face on the printer; reads the Size card; types 3 mm in its Height; reads Layers; sets Layers to 4; reads the Size card; switches to the plotter.",
  pass: "On the printer the Size card shows Height, as Layers' Height; 3 mm there gives 10 layers of 0.30 mm in Layers; Layers 4 shows 1.2 mm in the Size card; the Size step's summary reads W × D × H; on a plotter no Height. No page errors.",
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { example: "face", viewport: { width: 1280, height: 820 } });
    await A.idle(page, 1500);
    await page.evaluate(() => mapOpen("size"));
    await A.idle(page, 300);
    o.start = await page.evaluate(() => ({ shown: !$("sizeZRow").hidden, z: $("sizeZ").value, h: $("printHeightMM").value }));
    checks.push(check("printer: Height in the Size card, as in Layers", +(o.start.shown && o.start.z === o.start.h), "==", 1));
    await page.evaluate(() => { $("sizeZ").value = 3; $("sizeZ").dispatchEvent(new Event("change", { bubbles: true })); });
    await A.idle(page, 800);
    o.typed = await page.evaluate(() => ({ layers: +$("layerTotal").value, h: +$("printHeightMM").value }));
    checks.push(check("3 mm in the Size card: 10 layers in Layers", o.typed.layers, "==", 10));
    await page.evaluate(() => { $("layerTotal").value = 4; $("layerTotal").dispatchEvent(new Event("change", { bubbles: true })); });
    await A.idle(page, 800);
    o.back = await page.evaluate(() => ({ z: +$("sizeZ").value, val: sizeText() }));
    checks.push(check("Layers 4: the Size card's Height 1.2 mm", o.back.z, "==", 1.2));
    checks.push(check("the Size summary: W × D × H", +/^[\d.]+ × [\d.]+ × 1\.2 mm$/.test(o.back.val), "==", 1));
    await page.evaluate(() => { const r = $(OUTPUTS.plot.radio); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); });
    await A.idle(page, 1500);
    o.plot = await page.evaluate(() => !$("sizeZRow").hidden);
    checks.push(check("plotter: no Height in the Size card", +o.plot, "==", 0));
    checks.push(check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
    await close();
    return { checks, notes: [JSON.stringify(o)] };
  },
};
