const A = require("../lib/app.js"),
  { check } = require("../lib/check.js"),
  fs = require("fs"),
  { readGcode } = require("../lib/gcode.js");
module.exports = {
  id: "A85",
  title: "The morph drawn: both ends on one canvas (Draw or Letters), the canvas's size, straight walls, the check, saved and opened again",
  guards:
    "features/morph/morph.js (the canvas, vaseCur.pad), engine/20-morph.js (UNB.morphDrawing) and 17-vase.js (a loop kept about the canvas's middle, plan.keep): drawing not making the bottom or the top, an open line not printing as a wall, letters too small to read, the canvas's size not being the piece's, the walls not straight, the check or the ready list missing, the canvas lost on saving, an old morph not opening, Make a vase leaving a top, ?off=morph leaving parts",
  why: "Nicolaas (28 November 2026): no ready-made shapes; draw your own or use letters, at the bottom and the top; the canvas's size gives the piece's; keep it simple and follow the walls; rotation stays.",
  how: "Opens the leaf; 3D → A new morph. Clears the bottom and draws a five-pointed star with the mouse, then an open zigzag, then Undo stroke. Types # and then LOVE at the top. Sets the canvas to 80 mm. Letters A at the bottom and B on top, solid. Mirrors the bottom. Saves and opens it again; opens an old morph (no canvas). Prints and exports G-code. Make a vase. Opens with ?off=morph.",
  pass: "As each check says. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    {
      const { page, errors, close } = await A.open(ctx, { example: "leaf", viewport: { width: 1280, height: 900 } });
      const V = () => page.evaluate(() => JSON.parse(JSON.stringify(st.model.vase)));
      const waitCheck = async () => {
        for (let i = 0; i < 180; i++) {
          await A.idle(page, 400);
          const t = await page.evaluate(() => ($("moChip").hidden ? "" : $("moChip").textContent));
          if (t && !/Checking/.test(t)) return t;
        }
        return "";
      };
      const rail = () => page.evaluate(() => [...document.querySelectorAll("#mapNodes [data-node]")].filter((e) => e.getClientRects().length).map((e) => e.dataset.node).join(","));
      await A.idle(page, 2000);
      await page.click('.dims-chip[data-dim="3d"]');
      await A.idle(page, 300);
      await page.click('.dims-menu [data-item="morph"]');
      o.new = { chip: await waitCheck(), v: await V(), rail: await rail(), name: await page.evaluate(() => st.model.name) };
      checks.push(
        check("a new morph: a drawn round bottom, the letter A on top, named morph A", +(o.new.v.pad.bottom.mode === "draw" && o.new.v.pad.bottom.strokes.length === 1 && o.new.v.pad.top.text === "A" && o.new.name === "morph A"), "==", 1),
        check("… its tools: Bottom, Top, Size, Change (no Profile, Rim or shapes)", +(/mbottom,mtop,msize,mchange/.test(o.new.rail) && !/vprofile|vrim|vshape/.test(o.new.rail)), "==", 1),
        check("… straight walls: one reach bottom to top, both ends kept as drawn", +(o.new.v.profile.length === 2 && o.new.v.profile[0][1] === o.new.v.profile[1][1] && o.new.v.plan.keep && o.new.v.planTop.keep), "==", 1),
        check("… and it prints", +/^✓ Prints/.test(o.new.chip), "==", 1)
      );
      await page.evaluate(() => mapOpen("mbottom"));
      await A.idle(page, 500);
      await page.click("#mdBotClear");
      await A.idle(page, 300);
      o.cleared = await page.evaluate(() => $("mdBotMsg").textContent);
      checks.push(check("Clear: the canvas says to draw", +/Draw it/.test(o.cleared), "==", 1));
      const box = await page.$eval("#mdBotPad", (c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left, y: r.top, w: r.width };
      });
      const stroke = async (pts) => {
        await page.mouse.move(box.x + box.w * pts[0][0], box.y + box.w * pts[0][1]);
        await page.mouse.down();
        for (const [u, v] of pts.slice(1)) await page.mouse.move(box.x + box.w * u, box.y + box.w * v, { steps: 2 });
        await page.mouse.up();
      };
      const star = [];
      for (let i = 0; i <= 60; i++) {
        const a = (2 * Math.PI * i) / 60,
          r = 0.3 + 0.1 * Math.cos(5 * a);
        star.push([0.5 + r * Math.cos(a), 0.5 - r * Math.sin(a)]);
      }
      await stroke(star);
      o.star = { chip: await waitCheck(), v: await V() };
      checks.push(
        check("a star drawn: the bottom, one stroke", o.star.v.pad.bottom.strokes.length, "==", 1),
        check("… the morph made from it, and it prints", +/^✓ Prints/.test(o.star.chip), "==", 1)
      );
      await stroke([
        [0.15, 0.85],
        [0.3, 0.75],
        [0.45, 0.85],
        [0.6, 0.75],
      ]);
      await A.idle(page, 1500);
      o.zig = await page.evaluate(() => ({ n: vaseCur.pad.bottom.strokes.length, why: $("mdBotMsg").textContent }));
      checks.push(check("an open zigzag too: two strokes, one outline (a line made a wall)", +(o.zig.n === 2 && !o.zig.why), "==", 1));
      await page.click("#mdBotUndo");
      await A.idle(page, 800);
      checks.push(check("Undo stroke: the zigzag gone", await page.evaluate(() => vaseCur.pad.bottom.strokes.length), "==", 1));
      await page.evaluate(() => mapOpen("mtop"));
      await A.idle(page, 400);
      await page.fill("#mdTopText", "#");
      await A.idle(page, 400);
      checks.push(check("# left out of the Letters field", +((await page.inputValue("#mdTopText")) === ""), "==", 1));
      await page.fill("#mdTopText", "LOVE");
      o.love = { chip: await waitCheck(), v: await V(), msg: await page.evaluate(() => $("mdTopMsg").textContent), name: await page.evaluate(() => st.model.name) };
      checks.push(
        check("LOVE on top: the canvas grew so the letters are at least 17 mm (14 until v199), the morph 60 mm tall or more", +(o.love.v.pad.size >= 60 && /grew/.test(o.love.msg) && o.love.v.height >= 60 && o.love.v.planTop.cap >= 17), "==", 1),
        check("… named morph LOVE", +(o.love.name === "morph LOVE"), "==", 1)
      );
      const r0 = o.love.v.profile[0][1],
        s0 = o.love.v.pad.size;
      await page.evaluate(() => mapOpen("msize"));
      await A.idle(page, 300);
      await page.evaluate(() => {
        $("mdSize").value = 80;
        $("mdSize").dispatchEvent(new Event("input", { bubbles: true }));
        $("mdSize").dispatchEvent(new Event("change", { bubbles: true }));
      });
      await A.idle(page, 2500);
      o.big = await V();
      checks.push(check("the canvas 80 mm: the piece grows with it (reach, against the canvas's share)", +Math.abs(o.big.profile[0][1] / r0 - 80 / s0).toFixed(2), "<=", 0.1));
      // letter to letter, solid
      await page.evaluate(() => morphLetters("A", "B"));
      await A.idle(page, 1000);
      await page.evaluate(() => mapOpen("mtop"));
      await page.click("#moSolid");
      o.ab = { chip: await waitCheck(), v: await V(), name: await page.evaluate(() => st.model.name) };
      checks.push(check("A into B, solid: both ends lettered, named, and it prints", +(o.ab.v.pad.bottom.text === "A" && o.ab.v.pad.top.text === "B" && o.ab.v.pad.solid && o.ab.name === "morph A to B" && /^✓ Prints/.test(o.ab.chip)), "==", 1));
      // Mirror: the bottom flipped left to right (it's read from below), kept with the design
      o.mirror = await page.evaluate(() => {
        vaseCur.pad.bottom.text = "R"; // (an A looks the same mirrored)
        padBuild(true);
        const P = vaseCur.pad,
          a = padOutline(P, P.bottom),
          right = (O) => O.x.reduce((s, v) => s + v, 0) / O.x.length; // (its weight's left-right middle)
        const before = right(a);
        $("mdBotMirror").checked = true;
        $("mdBotMirror").dispatchEvent(new Event("change", { bubbles: true }));
        const b = padOutline(vaseCur.pad, vaseCur.pad.bottom);
        return { before, after: right(b), kept: !!st.model.vase.pad.bottom.mirror };
      });
      checks.push(check("Mirror: the bottom flipped left to right, kept in the design", +(Math.abs(o.mirror.before + o.mirror.after) < 0.05 && Math.abs(o.mirror.before) > 0.05 && o.mirror.kept), "==", 1));
      // saved and opened again; an old morph (no canvas) opened
      o.saved = await page.evaluate(() => {
        const d = JSON.stringify(designState()),
          V = JSON.parse(JSON.stringify(st.model.vase));
        useVase(V, true);
        vaseUI();
        const back = { inFile: d.includes('"pad"'), text: vaseCur.pad.top.text, solid: vaseCur.pad.solid, lit: $("moSolid").checked };
        const old = JSON.parse(JSON.stringify(st.model.vase));
        delete old.pad;
        useVase(old, true);
        vaseUI();
        return Object.assign(back, { oldPad: !!vaseCur.pad, oldTop: vaseCur.pad && vaseCur.pad.top.mode + ":" + vaseCur.pad.top.text });
      });
      checks.push(
        check("saved: the canvas is in the design, and opens again as it was", +(o.saved.inFile && o.saved.text === "B" && o.saved.solid && o.saved.lit), "==", 1),
        check("an old morph (no canvas) opens with its ends on one", +(o.saved.oldPad && o.saved.oldTop === "letters:B"), "==", 1)
      );
      await waitCheck();
      await A.print(page);
      await A.idle(page, 5000);
      o.ready = await page.evaluate(() => [...document.querySelectorAll("#readyList li")].map((e) => e.textContent).join(" | "));
      checks.push(check("ready list: the morph prints", +/Morph: Prints/.test(o.ready), "==", 1));
      const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#gcodeBtn")]);
      const zip = fs.readFileSync(await dl.path()).toString("latin1"),
        G = readGcode(zip.slice(zip.indexOf("; Unbroken"), zip.lastIndexOf("; end") + 5)),
        C = G.copies[0],
        pr = G.moves.slice(C.from, C.to).filter((m) => m.de > 0 && !m.wiping);
      o.top = pr.reduce((a, m) => Math.max(a, m.z), 0);
      o.h = await page.evaluate(() => st.model.vase.height);
      checks.push(check("G-code: printing reaches the morph's height (mm off)", +Math.abs(o.top - o.h).toFixed(2), "<=", 0.6));
      await page.click("label[for=viewArt]").catch(() => {});
      await page.evaluate(() => {
        $("mfVase").checked = true;
        $("mfVase").dispatchEvent(new Event("change", { bubbles: true }));
      });
      await A.idle(page, 1500);
      o.vase = await page.evaluate(() => ({ top: st.model.vase.planTop, name: st.model.name }));
      checks.push(check("Make a vase: no top, a vase again", +(o.vase.top === null && !/morph/.test(o.vase.name)), "==", 1));
      const pageErrors = errors.filter((e) => !/favicon\.ico/.test(e));
      checks.push(check("no page errors", pageErrors.length, "==", 0));
      o.errors = pageErrors.join(" / ").slice(0, 300);
      await close();
    }
    {
      const { page, errors, close } = await A.open(ctx, { url: ctx.url + "?off=morph&example=leaf", viewport: { width: 1280, height: 900 } });
      await A.idle(page, 2500);
      o.off = await page.evaluate(() => ({ card: !!document.getElementById("h-morph"), fromLine: !!document.getElementById("moFromLine") && document.getElementById("moFromLine").getClientRects().length > 0 }));
      checks.push(check("?off=morph: no morph card, no Make a morph from this line", +(!o.off.card && !o.off.fromLine), "==", 1), check("… and no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
      await close();
    }
    return { checks, notes: [JSON.stringify(o, (k, v) => (k === "loop" || k === "strokes" ? undefined : v)).slice(0, 1500)] };
  },
};
