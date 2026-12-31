const A = require("../lib/app.js"), { check } = require("../lib/check.js");
module.exports = {
  id: "A102", title: "Every G-code export has a picture of what it should print, from a few angles, and one like a photo",
  guards: "web-app/features/printpicture (printpicture.js the sheet, photo.js the photo look), export.js exportBundle's exportFiles moment, layers.js litBeads with its own colour, light and angle, agent.js agentSnapshot3D facing a turned copy to the front",
  why: "Nicolaas, 30 December 2026: \"update the export to also include an image file of what it should print, maybe from a few angles\", and \"is there a way to allow them to be rendered to a photo image?\". The picture is what someone checks the print against, so it has to be the size it says, face the right way even when the plate packs the copies turned, and never hold back the G-code or move the view on screen.",
  how: "Exports the leaf's G-code with download: false in dark mode with 3 copies, and reads the zip's files, the picture's size in pixels and the view's angle before and after. Measures the leaf in the picture's from-above view against the size the app says. Then a text too wide for the plate straight (it's packed turned): the from-above view's size against the text's own. Breaks the drawing and exports again; exports a DXF. Last, with the photo look allowed without a graphics card, exports the leaf at 1 layer.",
  pass: "The zip has …-preview.png after the G-code and the steps file names it; the picture is 1600 px wide with something drawn in it; the size it's drawn at is the printed size within 0.5 mm, for the turned text too; the angle and slider on screen are as they were; a drawing that fails still exports the G-code; a DXF has no picture; without a graphics card there's no photo, and with it allowed …-photo.jpg is there, 1600 × 1200, with light and dark in it; no page errors.",
  slow: true,
  async run(ctx) {
    const { page, errors, close } = await A.open(ctx, {});
    const r = await page.evaluate(async () => {
      const U = window.unbroken, o = {};
      const files = async (kind = "gcode") => (await U.export(kind, { download: false })).bundle.files;
      const find = (fs, re) => fs.find((f) => re.test(f.name));
      const look = async (u) => {
        const im = new Image(); im.src = u; await im.decode();
        const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
        const g = c.getContext("2d"); g.drawImage(im, 0, 0);
        const d = g.getImageData(0, 0, im.width, im.height).data; let lo = 255, hi = 0;
        for (let i = 0; i < d.length; i += 40) { lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); }
        return { w: im.width, h: im.height, spread: hi - lo };
      };
      // the size the from-above view is drawn at (mm), as printPicture frames it
      const drawn = () => { const lay = plateNow(), V = ppView(ppBeads(ppSet(lay, placements(lay))), (-(lay.angle || 0) * Math.PI) / 180, Math.PI / 2); return [V.w, V.h]; };
      const off = () => { const s = U.status().size.asPrintedMM, d = drawn(); return Math.max(Math.abs(s[0] - d[0]), Math.abs(s[1] - d[1])); };
      document.documentElement.dataset.theme = "dark";
      await U.set({ copies: 3, printHeightMM: 1.5 });
      const view = () => JSON.stringify([stackTurn, $("pvAbove").checked, $("layerUpTo").value]);
      await U.view("layers"); const v0 = view();
      let fs = await files();
      o.names = fs.map((f) => f.name); o.same = v0 === view();
      o.steps = /-preview\.png/.test(find(fs, /-steps\.md$/).text);
      o.pic = await look(find(fs, /-preview\.png$/).dataURL); o.leafOff = off();
      o.noPhoto = !find(fs, /-photo\.jpg$/);
      o.dxf = !find(await files("dxf"), /-preview\.png$/);
      const keep = litBeads, err = console.error; litBeads = () => { throw new Error("broken on purpose"); }; console.error = () => {};
      fs = await files(); o.broken = !!find(fs, /\.gcode$/) && !find(fs, /-preview\.png$/);
      litBeads = keep; console.error = err;
      photoAnyCard = true; photoGL = null;
      await U.set({ copies: 1, printHeightMM: 0.3 });
      fs = await files();
      const ph = find(fs, /-photo\.jpg$/); o.photo = ph ? await look(ph.dataURL) : null;
      photoAnyCard = false; photoGL = null;
      await U.set({ input: "text", text: "Congratulations", widthMM: 352 });
      o.text = !!find(await files(), /-preview\.png$/); // (the export stacks the text's layers)
      o.angle = plateNow().angle; o.textOff = off();
      return o;
    });
    const checks = [
      check("the zip: the G-code, then the picture", +(/\.gcode$/.test(r.names[0]) && /-preview\.png$/.test(r.names[1])), "==", 1),
      check("the steps file names the picture", +r.steps, "==", 1),
      check("the picture's width (px)", r.pic.w, "==", 1600),
      check("light and dark in it (of 255)", r.pic.spread, ">", 100),
      check("the leaf drawn at its printed size (mm off)", r.leafOff, "<=", 0.5),
      check("the view on screen as it was", +r.same, "==", 1),
      check("the wide text is packed turned (degrees)", Math.abs(r.angle), ">", 1),
      check("… and drawn facing front, at its printed size (mm off)", r.textOff, "<=", 0.5),
      check("… its export has the picture", +r.text, "==", 1),
      check("a picture that can't be drawn: the G-code still exports", +r.broken, "==", 1),
      check("a DXF has no picture", +r.dxf, "==", 1),
      check("no graphics card: no photo", +r.noPhoto, "==", 1),
      check("allowed anyway: the photo, 1600 × 1200", r.photo ? `${r.photo.w}x${r.photo.h}` : "none", "==", "1600x1200"),
      check("… light and dark in it (of 255)", r.photo ? r.photo.spread : 0, ">", 100),
      check("page errors", errors.length, "==", 0),
    ];
    await close();
    return { checks, notes: `zip: ${r.names.join(", ")} · text turned ${r.angle}°` + (errors.length ? "  \nerrors: " + errors.join(" | ") : "") };
  },
};
