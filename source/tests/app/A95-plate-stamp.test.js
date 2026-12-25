const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A95",
  title: "Whole plate with many copies: one copy drawn, stamped at every place, as it looked drawn bead by bead",
  guards: "js/layers.js plateStamp (in drawPlateStack's Solid view) and its picture kept while only the view pans",
  why: "Nicolaas (29 November 2026) picked \"a faster whole-plate view\": with many copies it was slow and heavy (60 copies of the face, 30 layers: 1.2–1.4 s a redraw).",
  how: "The face 11 mm wide, 12 layers, 30 copies; 3D layers, Whole plate, Solid; draws it stamped and bead by bead (plateStamp off), times redraws and compares the two pictures.",
  pass: "A redraw at most 150 ms (bead by bead: several times that); the stamped picture differs from the bead-by-bead one in under 1 % of the view's pixels. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { example: "face", viewport: { width: 1280, height: 820 } });
    await A.idle(page, 1500);
    // (the size the limits were measured at: until v225 the face opened at it)
    await page.evaluate(() => window.unbroken.set({ widthMM: 11 }));
    await page.evaluate(() => {
      $("layerTotal").value = 12; $("layerTotal").dispatchEvent(new Event("change", { bubbles: true }));
      $("copies").value = 30; $("copies").dispatchEvent(new Event("change", { bubbles: true }));
    });
    await page.evaluate(() => window.unbroken.whenReady());
    await page.evaluate(() => { mapOpen("layers"); for (const id of ["stLayers", "copiesAll"]) { const r = $(id); r.checked = true; r.dispatchEvent(new Event("change", { bubbles: true })); } });
    await A.idle(page, 2000);
    o.times = await page.evaluate(() => { drawStack(); const t = []; for (let i = 0; i < 3; i++) { const a = performance.now(); drawStack(); t.push(Math.round(performance.now() - a)); } return t; });
    o.diff = await page.evaluate(() => {
      const c = $("stackView"), g = c.getContext("2d");
      drawStack(); const a = g.getImageData(0, 0, c.width, c.height).data;
      const keep = plateStamp; plateStamp = () => false;
      const t0 = performance.now(); drawStack(); const slow = Math.round(performance.now() - t0);
      const b = g.getImageData(0, 0, c.width, c.height).data; plateStamp = keep;
      let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) + Math.abs(a[i + 3] - b[i + 3]) > 60) n++;
      return { share: n / (a.length / 4), slow };
    });
    checks.push(check("a redraw, stamped (ms, the slowest of 3)", Math.max(...o.times), "<=", 150));
    checks.push(check("the stamped picture as drawn bead by bead (share of pixels apart)", o.diff.share, "<", 0.01));
    checks.push(check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
    await close();
    return { checks, notes: [JSON.stringify(o)] };
  },
};
