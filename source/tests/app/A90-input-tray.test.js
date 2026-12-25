const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A90",
  title: "The Input tool: its own icon on the rail and its own tray; text shown from its strokes",
  guards: "js/map.js (MAP_NODES.input, inputTray: the Input card in a tray of its own, picking closes it and opens Art), css/app.css (the tiles) and js/source.js (a text made from its strokes shown sharp and thin, features/textline)",
  why: "Nicolaas (29 November 2026): \"The input tile should have its own toolbar icon and tray. Why does text not use the font vectors, it seems like it makes an image and then draws it.\"",
  how: "Opens the leaf; taps Input on the rail; picks Text in the tray; reads the Art tool and the text's picture. Opens the skull (3D).",
  pass: "Input is on the rail under Examples; its tray shows Picture, Text, Pattern, Molecule and Badge; picking Text closes it and opens the Text tool; the Art tool no longer holds the Input card; the text's picture is drawn at 12 px a mm (or as fine as 1600 px across allows; was 4); 3D has no Input. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    {
      const { page, errors, close } = await A.open(ctx, { example: "leaf", viewport: { width: 1180, height: 820 } });
      await A.idle(page, 2000);
      o.rail = await page.$$eval("#mapNodes .map-node", (els) => els.map((e) => e.dataset.node).slice(0, 3).join());
      checks.push(check("Input on the rail, under Examples", +o.rail.startsWith("examples,input"), "==", 1));
      await page.click("#mapNodes .map-node[data-node=input]");
      await A.idle(page, 400);
      o.tiles = await page.evaluate(() => [...document.querySelectorAll("#inputTray .seg > label")].filter((l) => l.offsetParent).map((l) => l.textContent.trim()).join());
      checks.push(check("its tray: Picture, Text, Pattern, Molecule, Badge", +(o.tiles === "Picture,Text,Pattern,Molecule,Badge"), "==", 1));
      await page.click("#inputTray label[for=srcText]");
      await A.idle(page, 2500);
      o.after = await page.evaluate(() => ({ tray: !$("inputTray").hidden, tool: mapOpenId, text: !!$("textIn").offsetParent, input: !!document.querySelector(".map-panel #h-input, .panel #h-input") && !!$("h-input").offsetParent, ppm: st.text && st.text.ppm }));
      checks.push(check("picking Text: the tray closes, the Text tool opens", +(!o.after.tray && o.after.tool === "art" && o.after.text), "==", 1));
      checks.push(check("the Art tool has no Input card now", +o.after.input, "==", 0));
      checks.push(check("the text's picture: sharp (px a mm; 12, or as many as 1600 px across allow; was 4)", o.after.ppm, ">=", 8));
      checks.push(check("no page errors (leaf)", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
      await close();
    }
    {
      const { page, errors, close } = await A.open(ctx, { example: "skull", viewport: { width: 1180, height: 820 } });
      await A.idle(page, 2000);
      o.skull = await page.$$eval("#mapNodes .map-node", (els) => els.some((e) => e.dataset.node === "input"));
      checks.push(check("3D: no Input (its kind is the 3D Kind)", +o.skull, "==", 0));
      checks.push(check("no page errors (skull)", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
      await close();
    }
    return { checks, notes: [JSON.stringify(o).slice(0, 1200)] };
  },
};
