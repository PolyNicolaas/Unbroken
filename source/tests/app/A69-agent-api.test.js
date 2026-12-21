const A = require("../lib/app.js"), { check } = require("../lib/check.js");
module.exports = {
  id: "A69", title: "The agent API: open, parts, select, set, snapshot, optimize and export through window.unbroken",
  guards: "an agent having to reach into the app's own functions (applySel, artUse, firing input events by hand) to do what a person does with clicks, or a call that answers before the app has finished",
  why: "The two logo trials (24 November 2026, docs/AGENT-PLAYBOOK.md) drove the app by calling its internals: picking a part with applySel and measured boxes, firing input events on sliders, screenshotting the Plate view for option sheets at different zooms. window.unbroken (agent.js) gives those as calls that work through the same controls a person uses and answer with plain data.",
  how: "Opens the app empty and calls unbroken.open() with the test logo (a mark over a word). Reads unbroken.parts() at 90 mm; selects the first part with unbroken.select(), sets its width with unbroken.set(), takes unbroken.snapshot() at 8 px per mm, and one at an angle ({ view: '3d' }); runs unbroken.optimize({ keep: false }); exports G-code with unbroken.export('gcode', { download: false }); goes back to the whole picture with unbroken.select(null); reads guide() and fetches its links; and tries an unknown setting.",
  pass: "open() answers ready with a trace; parts() finds 2 parts (the mark, and the word with its dot), the word 90 mm wide with strokes 1.5–4 mm; select() traces the mark alone (fewer connectors than the whole); set() makes it the width asked; the snapshot is as wide as the printed line (the line plus the needle) at 8 px per mm; optimize() says what it would change and puts the settings back; export() gives G-code text with a G1 move and the file name; select(null) traces the whole picture again; an unknown setting is refused by name; no page errors.",
  async run(ctx) {
    const src = ctx.server.url + "/source/tests/lib/fixtures/mark-and-word.svg";
    const { page, errors, close } = await A.open(ctx, { clean: true, art: true });
    const r = await page.evaluate(async (src) => {
      const U = window.unbroken, o = {};
      const s0 = await U.open(src);
      o.openTrace = !!s0.trace;
      o.wholeConn = s0.trace.connectors;
      o.parts = (await U.parts({ widthMM: 90 })).parts;
      const mark = o.parts[0];
      const s1 = await U.select(mark.box);
      o.markConn = s1.trace.connectors;
      o.selection = s1.selection;
      o.want = mark.widthMM;
      o.width = (await U.set({ widthMM: mark.widthMM })).size.widthMM;
      const snap = await U.snapshot({ pxPerMM: 8 });
      o.snap = { w: snap.widthMM, ppm: snap.pxPerMM, png: snap.png.slice(0, 22), line: designMM().W + lineWidthMM() };
      // (at a slight angle, solid, to show its depth: then the view as it was)
      const tilt0 = $("pvAbove").checked;
      const s3 = await U.snapshot({ view: "3d" });
      o.snap3d = { view: s3.view, png: s3.png.slice(0, 22), size: s3.sizeMM, above: $("pvAbove").checked === tilt0 };
      // (where an agent starts: the guide's links are files beside the page, and the playbook is one)
      const G = U.guide();
      const got = async (u) => { try { const r = await fetch(u); return r.ok ? (await r.text()).length : 0; } catch { return 0; } };
      o.guide = { start: await got(G.start), playbook: await got(G.playbook), calls: await got(G.calls), named: /guide/.test(U.status().guide || "") };
      const sensBefore = $("sens").value, blurBefore = $("blur").value;
      const opt = await U.optimize({ keep: false });
      o.opt = { ok: opt.ok, kept: opt.kept, changedKeys: Object.keys(opt.changed || {}), back: $("sens").value === sensBefore && $("blur").value === blurBefore };
      // an option sheet: two saved options side by side, the design on screen put back after
      const a = await U.save(), wA = U.status().size.widthMM;
      await U.set({ widthMM: wA * 1.5 });
      const b = await U.save(), wB = U.status().size.widthMM;
      const sheet = await U.compare([{ design: a, label: "A" }, { design: b, label: "B" }]);
      o.sheet = { ok: sheet.ok, png: sheet.png.length > 20000, labels: sheet.options.map((x) => x.label).join(","), wider: sheet.options[1].sizeMM[0] > sheet.options[0].sizeMM[0] * 1.3, back: Math.abs(U.status().size.widthMM - wB) < 0.2 };
      const ex = await U.export("gcode", { download: false });
      o.ex = { ok: ex.ok, name: ex.name, g1: /\nG1 X/.test(ex.text || "") };
      o.whole = (await U.select(null)).selection;
      // lettering against the needle (the ready list's small-lettering note): the whole picture 15 mm wide is small
      const small = await U.set({ widthMM: 15 });
      o.small = small.ready.find((x) => x.code === "small-lettering") || null;
      try {
        await U.set({ notASetting: 1 });
        o.unknown = "accepted";
      } catch (e) {
        o.unknown = e.message;
      }
      return o;
    }, src);
    const word = r.parts[1] || {};
    const res = {
      checks: [
        check("open(): traced", +r.openTrace, "==", 1),
        check("parts(): mark and word", r.parts.length, "==", 2),
        check("parts(): the word's width at 90 mm (mm)", word.widthMM || 0, "==", 90),
        check("parts(): the word's strokes (mm), at least", word.strokeMM || 0, ">=", 1.5),
        check("parts(): the word's strokes (mm), at most", word.strokeMM || 99, "<=", 4),
        check("select(): a selection", +r.selection, "==", 1),
        check("select(): the mark alone has fewer connectors than the whole", r.markConn, "<", r.wholeConn),
        check("set(): the width asked (mm)", Math.abs(r.width - r.want), "<", 0.2),
        check("the whole picture at 15 mm: the small-lettering note with its numbers", +(!!r.small && r.small.level === "warn" && r.small.data && r.small.data.minHeightMM > 9), "==", 1),
        check("snapshot(): as wide as the printed line (mm off)", Math.abs(r.snap.w - r.snap.line), "<", 0.3),
        check("snapshot(): a PNG", +(r.snap.png === "data:image/png;base64,"), "==", 1),
        check("snapshot({ view: \"3d\" }): the print at an angle, a PNG with its width, depth and height; the view put back", +(r.snap3d.view === "3d" && r.snap3d.png === "data:image/png;base64," && r.snap3d.size && r.snap3d.size.length === 3 && r.snap3d.above), "==", 1),
        check("guide(): llms.txt, the playbook and the calls are there beside the page, and status() names guide()", +(r.guide.start > 200 && r.guide.playbook > 2000 && r.guide.calls > 2000 && r.guide.named), "==", 1),
        check("compare(): one sheet of both options, in order, B the wider, and the design on screen put back", +(r.sheet.ok && r.sheet.png && r.sheet.labels === "A,B" && r.sheet.wider && r.sheet.back), "==", 1),
        check("optimize(): answered", +r.opt.ok, "==", 1),
        check("optimize({ keep: false }): settings put back", +(r.opt.back && !r.opt.kept), "==", 1),
        check("export(): G-code text with moves", +(r.ex.ok && r.ex.g1), "==", 1),
        check("export(): named after the picture", +/^mark-and-word_\d+_1x\.gcode$/.test(r.ex.name), "==", 1),
        check("select(null): the whole picture again", +!r.whole, "==", 1),
        check("set(): an unknown setting refused by name", +/notASetting/.test(r.unknown), "==", 1),
        check("page errors", errors.length, "==", 0),
      ],
      notes: `parts: ${JSON.stringify(r.parts.map((p) => [p.widthMM, p.heightMM, p.strokeMM]))} · connectors whole ${r.wholeConn}, mark ${r.markConn} · optimize would change ${r.opt.changedKeys.join(", ") || "nothing"}${errors.length ? "  \nerrors: " + errors.join(" | ") : ""}`,
    };
    await close();
    return res;
  },
};
