const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A86",
  title: "Layers: the number of layers for a 2.5D print, the height following",
  guards: "js/layers.js (the Layers field: whole layers, base included, kept in step with the Height and the base layers) and index.html (the field in the Layers card, hidden for a 3D model)",
  why: "Nicolaas (28 November 2026): the 2.5D layers only showed the time for a layer; add layers to change the height.",
  how: "Opens the Lettering example in 2.5D and the Layers tool; taps + on Layers nine times; sets 2 base layers; types a height of 1.5 mm. Opens the skull.",
  pass: "10 layers make a 3 mm print with 10 layers in the 3D layers bar; 2 base layers keep 10 layers (2 base + 8 above); 1.5 mm reads 5 layers; the skull has no Layers field. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    {
      const { page, errors, close } = await A.open(ctx, { example: "lettering", viewport: { width: 1280, height: 860 } });
      await A.idle(page, 3000);
      await page.evaluate(() => dimsGo("2.5d"));
      await A.idle(page, 2000);
      await page.evaluate(() => mapOpen("layers"));
      await A.idle(page, 800);
      o.shown = await page.evaluate(() => getComputedStyle($("layerTotalF")).display !== "none" && $("layerTotal").value);
      checks.push(check("a Layers field, at 1 layer", +(o.shown === "1"), "==", 1));
      const plus = page.locator("#layerTotalF button").last();
      for (let i = 0; i < 9; i++) await plus.click();
      for (let i = 0; i < 40 && !(await page.evaluate(() => +$("layerUpTo").max >= 10)); i++) await A.idle(page, 300);
      o.ten = await page.evaluate(() => [$("layerTotal").value, +$("printHeightMM").value, $("layerCount").textContent, +$("layerUpTo").max]);
      checks.push(check("10 layers: 3 mm tall", +(o.ten[0] === "10" && Math.abs(o.ten[1] - 3) < 1e-6 && /^10 layers/.test(o.ten[2])), "==", 1));
      checks.push(check("… and the 3D layers bar has them", +(o.ten[3] >= 10), "==", 1));
      o.base = await page.evaluate(() => {
        $("baseLayers").value = 2;
        $("baseLayers").dispatchEvent(new Event("input", { bubbles: true }));
        return [$("layerTotal").value, $("layerCount").textContent];
      });
      checks.push(check("2 base layers: still 10 layers, 2 base + 8 above", +(o.base[0] === "10" && /2 base \+ 8 above/.test(o.base[1])), "==", 1));
      o.h = await page.evaluate(() => {
        $("printHeightMM").value = 1.5;
        $("printHeightMM").dispatchEvent(new Event("change"));
        return $("layerTotal").value;
      });
      checks.push(check("a height of 1.5 mm: 5 layers", +(o.h === "5"), "==", 1));
      const pageErrors = errors.filter((e) => !/favicon\.ico/.test(e));
      checks.push(check("no page errors", pageErrors.length, "==", 0));
      o.errors = pageErrors.join(" / ").slice(0, 300);
      await close();
    }
    {
      const { page, close } = await A.open(ctx, { example: "skull", viewport: { width: 1280, height: 860 } });
      await A.idle(page, 3000);
      o.skull = await page.evaluate(() => getComputedStyle($("layerTotalF")).display);
      checks.push(check("a 3D model: no Layers field (its height leads)", +(o.skull === "none"), "==", 1));
      await close();
    }
    return { checks, notes: [JSON.stringify(o).slice(0, 1200)] };
  },
};
