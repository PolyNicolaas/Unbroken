const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A89",
  title: "Bug hunt (28 November 2026): an emptied text leaves no line, 2.5D from a shape with no line, one undo step per morph lettering",
  guards: "js/source.js and pipeline.js (lineGone: the old line cleared when the text is emptied), features/dims/dims.js (2.5D from a 3D shape opens its menu: Draw this view), features/morph/morph.js (the turn found is part of the change's undo step) and js/history.js (one copy's centred position isn't a change of its own)",
  why: "Nicolaas asked for a bug hunt. Found: emptying the text left the old line ready to export; 2.5D from the skull or a vase example opened an empty picture; a morph's lettering changed took two undos to undo; a 500 mm height crashed the page slicing a model.",
  how: "Lettering: empties the text and reads the Print step. Skull: taps 2.5D, picks Draw this view. A into B: picks Desert on the Top tool, then undoes once.",
  pass: "A height typed taller than the printer reaches stops at it. The emptied text leaves nothing traced and no line; 2.5D on the skull opens a menu with Draw this view, which ends in 2.5D with a line; one undo takes the top's lettering back. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    {
      const { page, errors, close } = await A.open(ctx, { example: "lettering", viewport: { width: 1280, height: 860 } });
      await A.idle(page, 3000);
      await page.evaluate(() => {
        $("textIn").value = "";
        $("textIn").dispatchEvent(new Event("input", { bubbles: true }));
      });
      await A.idle(page, 2000);
      o.empty = await page.evaluate(() => ({ final: !!st.final, chip: $("chip").textContent }));
      checks.push(check("an emptied text: no line left", +o.empty.final, "==", 0));
      checks.push(check("no page errors (lettering)", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
      await close();
    }
    {
      const { page, errors, close } = await A.open(ctx, { example: "skull", viewport: { width: 1280, height: 860 } });
      await A.idle(page, 3000);
      await page.click('.dims-chip[data-dim="2.5d"]');
      await A.idle(page, 400);
      o.menu = await page.evaluate(() => [...document.querySelectorAll(".dims-menu button")].map((b) => b.dataset.item));
      checks.push(check("2.5D from the skull: Draw this view offered", +(o.menu.join() === "draw-view"), "==", 1));
      await page.click('.dims-menu [data-item="draw-view"]');
      for (let i = 0; i < 120 && !(await page.evaluate(() => document.body.dataset.dim === "2.5d" && !!st.final)); i++) await page.waitForTimeout(500);
      o.drawn = await page.evaluate(() => ({ dim: document.body.dataset.dim, final: !!st.final }));
      checks.push(check(`… it ends in 2.5D with a line (${JSON.stringify(o.drawn)})`, +(o.drawn.dim === "2.5d" && o.drawn.final), "==", 1));
      await page.evaluate(() => mapOpen("layers"));
      await page.evaluate(() => {
        $("printHeightMM").value = 500;
        $("printHeightMM").dispatchEvent(new Event("change"));
      });
      await page.waitForTimeout(3000);
      o.tall = await page.evaluate(() => +$("printHeightMM").value);
      checks.push(check("a typed 500 mm stops at the printer's height (mm)", o.tall, "<=", 160));
      checks.push(check("no page errors (skull)", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
      await close();
    }
    {
      const { page, errors, close } = await A.open(ctx, { example: "letters", viewport: { width: 1280, height: 860 } });
      for (let i = 0; i < 60 && !(await page.evaluate(() => vaseCur.pad && /Prints/.test($("moChip").textContent))); i++) await A.idle(page, 500);
      await page.evaluate(() => mapOpen("mtop"));
      await page.evaluate(() => {
        const i = $("moFont-desert");
        i.checked = true;
        i.dispatchEvent(new Event("change"));
      });
      for (let i = 0; i < 30 && !(await page.evaluate(() => /Prints/.test($("moChip").textContent))); i++) await A.idle(page, 500);
      await A.idle(page, 1500);
      await page.evaluate(() => undo());
      await A.idle(page, 2500);
      o.undo = await page.evaluate(() => vaseCur.pad.top.font || "chocolate");
      checks.push(check("one undo takes the top's lettering back", +(o.undo !== "desert"), "==", 1));
      checks.push(check("no page errors (morph)", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
      await close();
    }
    return { checks, notes: [JSON.stringify(o).slice(0, 1200)] };
  },
};
