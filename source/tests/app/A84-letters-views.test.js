const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A84",
  title: "One letter into another, numbers, Draw this view from 3D, the 3D Kind, the Examples grouped by D",
  guards:
    "features/dims/dims.js (One letter into another and the A into B example; 2D from 3D: Draw this view, or back to the line when there was one; the model card as Kind; the D's tooltip), features/morph/morph.js (digits in the Letters fields, the name A to B, the verdict and From above only on a morph) and map.js (the Examples tray grouped)",
  why: "Nicolaas (28 November 2026): morph one letter into another, add numbers, and do the rest of the 2D · 2.5D · 3D list.",
  how: "Opens the A into B example; reads the morph, its name, verdict and the Kind card; types 12 and 7 into the Letters fields; taps 2D and picks Draw this view. Opens the skull and taps 2D. Opens the Examples tray.",
  pass: "A into B is a morph with A at the bottom and B on top, named morph A to B, and prints; the Kind card reads Vase, Morph, STL file; digits are kept in both Letters fields; Draw this view makes a 2D picture with no morph verdict left on it; the skull's 2D menu has only Draw this view; the tray has the 2D · 2.5D and 3D groups with A into B in 3D; the chosen D's tooltip says what the design is. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    {
      const { page, errors, close } = await A.open(ctx, { example: "letters", viewport: { width: 1280, height: 860 } });
      for (let i = 0; i < 60 && !(await page.evaluate(() => /^✓ Prints/.test($("moChip").textContent) && vaseCur.pad && vaseCur.pad.bottom.text === "A")); i++) await A.idle(page, 500);
      o.ab = await page.evaluate(() => ({ dim: document.body.dataset.dim, top: st.model.vase.planTop.letter, bot: st.model.vase.plan.letter, name: st.model.name, chip: $("moChip").textContent }));
      checks.push(
        check("A into B: a 3D morph, A at the bottom, B on top, named morph A to B", +(o.ab.dim === "3d" && o.ab.top === "B" && o.ab.bot === "A" && o.ab.name === "morph A to B"), "==", 1),
        check("… and it prints", +/^✓ Prints/.test(o.ab.chip), "==", 1)
      );
      o.kind = await page.evaluate(() => ({ h: $("h-model").textContent, labels: [...document.querySelectorAll('input[name="modelFrom"]')].map((r) => r.nextElementSibling.textContent) }));
      checks.push(check("the model card is the Kind: Vase, Morph, STL file", +(o.kind.h === "Kind" && o.kind.labels.join(",") === "Vase,Morph,STL file"), "==", 1));
      o.digits = await page.evaluate(() => {
        const t = (id, v) => {
          $(id).value = v;
          $(id).dispatchEvent(new Event("input", { bubbles: true }));
          return $(id).value;
        };
        return [t("mdTopText", "12"), t("mdBotText", "7")];
      });
      checks.push(check("digits kept in the Letters fields", +(o.digits[0] === "12" && o.digits[1] === "7"), "==", 1));
      await A.idle(page, 1500);
      await page.hover('.dims-chip[data-dim="3d"]');
      o.tip = await page.evaluate(() => document.querySelector('.dims-chip[data-dim="3d"]').title);
      checks.push(check("the chosen D says what it is now", +/Now: morph/.test(o.tip), "==", 1));
      await page.click('.dims-chip[data-dim="2d"]');
      await A.idle(page, 300);
      o.menu2 = await page.evaluate(() => [...document.querySelectorAll(".dims-menu button")].map((b) => b.dataset.item));
      checks.push(check("2D from 3D: Draw this view first (back to a line only when there was one)", +(o.menu2[0] === "draw-view" && o.menu2.length <= 2), "==", 1));
      await page.click('.dims-menu [data-item="draw-view"]');
      for (let i = 0; i < 40 && (await page.evaluate(() => document.body.dataset.dim)) !== "2d"; i++) await A.idle(page, 500);
      await A.idle(page, 2500);
      o.drawn = await page.evaluate(() => ({ dim: document.body.dataset.dim, kind: st.art.kind, chip: !$("moChip").hidden, above: !$("moAbove").hidden }));
      checks.push(check("Draw this view: a 2D picture, no morph verdict or From above left", +(o.drawn.dim === "2d" && o.drawn.kind === "picture" && !o.drawn.chip && !o.drawn.above), "==", 1));
      await page.evaluate(() => mapTray(true));
      await A.idle(page, 400);
      o.tray = await page.evaluate(() => [...document.querySelectorAll("#mapTray .map-tray-group, #mapTray .map-ex")].map((e) => (e.classList.contains("map-tray-group") ? "#" + e.textContent : e.dataset.example)));
      const g3 = o.tray.findIndex((t) => /^#3D/.test(t));
      checks.push(check("Examples grouped: lines, then 3D with A into B", +(/^#2D/.test(o.tray[0]) && g3 > 0 && o.tray.indexOf("letters") > g3 && o.tray.indexOf("leaf") < g3), "==", 1));
      const pageErrors = errors.filter((e) => !/favicon\.ico/.test(e));
      checks.push(check("no page errors", pageErrors.length, "==", 0));
      o.errors = pageErrors.join(" / ").slice(0, 300);
      await close();
    }
    {
      const { page, close } = await A.open(ctx, { example: "skull", viewport: { width: 1280, height: 860 } });
      await A.idle(page, 3000);
      await page.click('.dims-chip[data-dim="2d"]');
      await A.idle(page, 300);
      o.skull = await page.evaluate(() => [...document.querySelectorAll(".dims-menu button")].map((b) => b.dataset.item));
      checks.push(check("the skull (no line before it): 2D offers Draw this view only", +(o.skull.join() === "draw-view"), "==", 1));
      await close();
    }
    return { checks, notes: [JSON.stringify(o).slice(0, 1200)] };
  },
};
