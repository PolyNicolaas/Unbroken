const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A92",
  title: "Examples and Input open as small menus beside the rail, like the 3D menu; the drawing pad is clear",
  guards: "js/map.js (mapTray, inputTray, mapTrayPlace, the tiles with icons, closing on a tap outside or Esc), css/app.css (.map-tray, .map-pop-row) and js/tools.js renderDraw (no white sheet)",
  why: "Nicolaas (29 November 2026): \"the input and examples menus are huge let's make them more consistent with the 3d menu. Also when we draw an image … let's make it have a transparent background, it currently looks white.\"",
  how: "Opens the leaf at 1280 × 820; opens Examples and Input from the rail and measures them; taps outside; opens Draw and reads a pixel in the pad.",
  pass: "Each menu is at most 420 px wide and 500 px tall, starts just right of the rail level with its button, has an icon on every tile; a tap outside and Esc close it; the pad inside its edge is clear (alpha 0). No page errors.",
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { example: "leaf", viewport: { width: 1280, height: 820 } });
    await A.idle(page, 1500);
    for (const [id, sel] of [["examples", "#mapTray"], ["input", "#inputTray"]]) {
      await page.click(`#mapNodes .map-node[data-node=${id}]`);
      await page.waitForTimeout(300);
      o[id] = await page.evaluate(([id, sel]) => {
        const m = $(sel.slice(1)).getBoundingClientRect(), b = document.querySelector(`#mapNodes .map-node[data-node=${id}]`).getBoundingClientRect(),
          tiles = [...document.querySelectorAll(`${sel} .map-pop-row button, ${sel} .seg > label`)].filter((t) => t.offsetParent);
        return { w: Math.round(m.width), h: Math.round(m.height), dx: Math.round(m.left - b.right), dy: Math.round(m.top - b.top), icons: tiles.every((t) => t.querySelector("svg")), n: tiles.length };
      }, [id, sel]);
      checks.push(check(`${id}: small (width, px)`, o[id].w, "<=", 420));
      checks.push(check(`${id}: small (height, px)`, o[id].h, "<=", 500));
      checks.push(check(`${id}: beside the rail, level with its button`, +(o[id].dx >= 0 && o[id].dx <= 20 && Math.abs(o[id].dy) <= 4), "==", 1));
      checks.push(check(`${id}: every tile an icon`, +(o[id].icons && o[id].n >= 4), "==", 1));
      if (id === "examples") await page.mouse.click(900, 500);
      else await page.keyboard.press("Escape");
      await page.waitForTimeout(300);
      checks.push(check(`${id}: ${id === "examples" ? "a tap outside" : "Esc"} closes it`, +(await page.isVisible(sel)), "==", 0));
    }
    await page.evaluate(() => $("drawBtn").click());
    await page.waitForTimeout(500);
    o.alpha = await page.evaluate(() => { const c = $("view"), g = c.getContext("2d"); return g.getImageData(Math.round(c.width / 2), Math.round(c.height / 2), 1, 1).data[3]; });
    checks.push(check("the drawing pad: clear, no white sheet (alpha in the middle)", o.alpha, "==", 0));
    checks.push(check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
    await close();
    return { checks, notes: [JSON.stringify(o)] };
  },
};
