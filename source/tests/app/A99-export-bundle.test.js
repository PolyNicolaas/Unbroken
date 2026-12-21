const A = require("../lib/app.js"), { check } = require("../lib/check.js"), fs = require("fs"), path = require("path");
const { execSync } = require("child_process");
module.exports = {
  id: "A99", title: "Every export keeps what made it: the file, the original as it came in, the design and the steps; replay() makes it again with a change",
  guards: "web-app/js/export.js exportBundle and stepsMarkdown, js/history.js designOriginal, designSteps and the design file's original and steps, js/controls.js originalOf, js/agent.js the call log, export()'s bundle and replay(), the engine's zip with a binary file",
  why: "Nicolaas, 20 December 2026: \"When you export … capture 1) the gcode, 2) the original images or text or design, 3) the instructions that made the gcode, that way we can always go back and fix or update something instead of having to start over.\" Before, an export was the G-code alone, and a saved design kept only a redrawn copy of the picture (an SVG became a PNG).",
  how: "Chooses the test logo's SVG file as a person does (the file input), changes the needle and the copies on screen, and exports G-code with the button. Unzips it and reads the design, the original and the steps. Then, through the calls: sets the style, exports with download: false and reads its bundle; replays the design with another needle. Also types a text and exports a DXF.",
  pass: "The zip holds the G-code first, the .unbroken.json, original-mark-and-word.svg byte for byte as chosen, and the steps (.md); the steps name the needle change; the design file carries the original and the steps; the agent's export answers a bundle with the same parts and its steps show the set() call as code; replay(design, { needle }) gives that needle with the design's size; a text's DXF zip holds original.txt with the text; no page errors.",
  slow: true,
  async run(ctx) {
    const svgPath = path.join(__dirname, "../lib/fixtures/mark-and-word.svg");
    const { page, errors, close } = await A.open(ctx, { clean: true, art: true });
    await page.setInputFiles("#picFile", svgPath);
    await page.waitForFunction(() => document.body.dataset.state === "ready", null, { timeout: 60000 });
    // a person's changes on screen: the needle, then the copies
    await page.evaluate(() => { const n = $("needle"), o = [...n.options].find((x) => /16G|1\.19/.test(x.textContent)); n.value = o.value; n.dispatchEvent(new Event("change", { bubbles: true })); });
    await A.idle(page, 800); await page.evaluate(() => record());
    await page.evaluate(async () => { await window.unbroken.view("plate"); });
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.evaluate(() => $("gcodeBtn").click())]);
    const zip = await dl.path(), names = execSync(`unzip -Z1 "${zip}"`).toString().trim().split("\n");
    const orig = names.find((n) => /^original-/.test(n)), json = names.find((n) => /\.unbroken\.json$/.test(n)), steps = names.find((n) => /-steps\.md$/.test(n));
    const origBytes = orig ? execSync(`unzip -p "${zip}" "${orig}"`) : Buffer.alloc(0), same = origBytes.equals(fs.readFileSync(svgPath));
    const design = json ? JSON.parse(A.fromZip(zip, json)) : {}, md = steps ? A.fromZip(zip, steps) : "";
    const r = await page.evaluate(async () => {
      const U = window.unbroken, o = {};
      await U.set({ style: "outline" });
      const ex = await U.export("gcode", { download: false });
      o.bundle = ex.bundle ? ex.bundle.files.map((f) => f.name) : [];
      const st = ex.bundle && ex.bundle.files.find((f) => /-steps\.md$/.test(f.name));
      o.stepsCode = !!(st && /await unbroken\.set\(\{"style":"outline"\}\);/.test(st.text));
      const d = JSON.parse(ex.bundle.files.find((f) => /\.unbroken\.json$/.test(f.name)).text);
      const w0 = U.status().size.widthMM;
      const re = await U.replay(d, { needle: "0.84" });
      o.replay = { needle: re.line.needle, width: re.size.widthMM, w0 };
      // a person's new design after the agent's (the picture's calls: open, set, replay): switching to text on screen
      // starts a new design, and the agent's calls don't come with it
      const before = (await U.export("gcode", { download: false })).bundle.files.find((f) => /-steps\.md$/.test(f.name)).text;
      o.callsBefore = /## Calls/.test(before);
      document.querySelector("label[for=srcText]").click();
      await U.whenReady();
      const fresh = await U.export("dxf", { download: false });
      o.callsKept = /## Calls/.test(fresh.bundle.files.find((f) => /-steps\.md$/.test(f.name)).text);
      // a text: its original is the text itself
      await U.set({ input: "text", text: "Anna" });
      const dx = await U.export("dxf", { download: false });
      const t = dx.bundle && dx.bundle.files.find((f) => f.name === "original.txt");
      o.text = t ? t.text : null;
      return o;
    });
    const checks = [
      check("the zip: the G-code first, then the design, the original and the steps", +(/\.gcode$/.test(names[0]) && !!json && !!orig && !!steps), "==", 1),
      check("the original is the SVG byte for byte as chosen", +same, "==", 1),
      check("the steps name the needle change", +/Needle[^\n]*→/i.test(md), "==", 1),
      check("the design file carries the original and the steps", +(!!(design.original && /^data:image\/svg/.test(design.original.dataURL)) && Array.isArray(design.steps && design.steps.list)), "==", 1),
      check("an agent's export answers the same bundle", +(r.bundle.some((n) => /\.gcode$/.test(n)) && r.bundle.some((n) => /\.unbroken\.json$/.test(n)) && r.bundle.some((n) => /^original-/.test(n)) && r.bundle.some((n) => /-steps\.md$/.test(n))), "==", 1),
      check("… its steps show the set() call as code", +r.stepsCode, "==", 1),
      check("replay(design, { needle }): that needle, at the design's size (mm off)", +(/0\.84/.test(r.replay.needle || "") && Math.abs(r.replay.width - r.replay.w0) < 0.5), "==", 1),
      check("a person's new design after the agent's: its steps hold none of the agent's calls (they did before)", +(r.callsBefore && !r.callsKept), "==", 1),
      check("a text's export: original.txt holds the text", +(r.text === "Anna"), "==", 1),
      check("page errors", errors.length, "==", 0),
    ];
    await close();
    return { checks, notes: `zip: ${names.join(", ")} · replay ${JSON.stringify(r.replay)}` + (errors.length ? "  \nerrors: " + errors.join(" | ") : "") };
  },
};
