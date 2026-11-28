const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A87",
  title: "Morph: each end has its own lettering; changing one leaves the other as it was",
  guards: "features/morph/morph.js (E.font per end, the picker following the Top or Bottom tool, a morph from before with one P.font for both)",
  why: "Nicolaas (28 November 2026): changing the morph font on the top or bottom reset the other side; he'd rather it fail and adjust it himself.",
  how: "Opens the A into B example; in the Top tool picks Desert; in the Bottom tool picks Grand; goes back to the Top tool.",
  pass: "Top Desert leaves the bottom in Chocolate; Bottom Grand leaves the top in Desert; each tool's picker shows its own end's lettering. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { example: "letters", viewport: { width: 1280, height: 860 } });
    for (let i = 0; i < 60 && !(await page.evaluate(() => vaseCur.pad && vaseCur.planTop && /Prints/.test($("moChip").textContent))); i++) await A.idle(page, 500);
    const now = () => page.evaluate(() => ({ bot: vaseCur.plan.font, top: vaseCur.planTop.font, shown: $("moFontVal").textContent }));
    const pick = (k) =>
      page.evaluate((k) => {
        const i = $("moFont-" + k);
        i.checked = true;
        i.dispatchEvent(new Event("change"));
      }, k);
    await page.evaluate(() => mapOpen("mtop"));
    await pick("desert");
    await A.idle(page, 1500);
    o.a = await now();
    checks.push(check("Top in Desert: the bottom stays Chocolate", +(o.a.top === "desert" && o.a.bot === "chocolate"), "==", 1));
    await page.evaluate(() => mapOpen("mbottom"));
    await A.idle(page, 300);
    o.b0 = await now();
    checks.push(check("the Bottom tool shows the bottom's lettering", +(o.b0.shown === "Chocolate"), "==", 1));
    await pick("grand");
    await A.idle(page, 1500);
    o.b = await now();
    checks.push(check("Bottom in Grand: the top stays Desert", +(o.b.top === "desert" && o.b.bot === "grand"), "==", 1));
    await page.evaluate(() => mapOpen("mtop"));
    await A.idle(page, 300);
    o.c = await now();
    checks.push(check("the Top tool shows the top's lettering", +(o.c.shown === "Desert"), "==", 1));
    const pageErrors = errors.filter((e) => !/favicon\.ico/.test(e));
    checks.push(check("no page errors", pageErrors.length, "==", 0));
    o.errors = pageErrors.join(" / ").slice(0, 300);
    await close();
    return { checks, notes: [JSON.stringify(o).slice(0, 1200)] };
  },
};
