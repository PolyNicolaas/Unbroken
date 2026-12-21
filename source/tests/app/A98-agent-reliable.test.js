const A = require("../lib/app.js"), { check } = require("../lib/check.js");
module.exports = {
  id: "A98", title: "The agent calls are reliable: ready means done, one call at a time, values checked first, sizes one at a time, the box, the layers as numbers, a molecule by name",
  guards: "web-app/js/agent.js (the queue, set()'s checks, status().layers, the answers' shapes), features/boxes (status().box from settings.js boxes), js/ui.js later() and main.js (body[data-state]), features/molecule addAgentSetting",
  why: "Reviewed 20 December 2026: a change waited a moment (a debounce of 150–600 ms) before its work started, and the app said ready in that gap, so an agent could read the old layers as the new; two calls could run over each other; a bad value half-way through set() left the first half applied; widthMM and heightMM together let the last quietly win; a molecule could only be picked by typing into its card. An agent acting on any of these makes the wrong file without knowing.",
  how: "Opens the test logo. On the Print step, changes the print height the way a person does (an input event) and at once waits with whenReady(), then reads status().layers.heightMM. Calls set() with widthMM and heightMM together, then with copies and an out-of-range threshold; starts two set() calls without waiting and records the order they finish; sets 60 mm and 200 mm wide and reads status().box and the ready list; asks for 3 mm letters on a text; sets molecule: \"caffeine\"; opens a link that isn't one, and one that doesn't load.",
  pass: "whenReady() after the change answers the new height (to 0.05 mm) with whole layers as numbers (count, minutes); the two sizes are refused with code conflict and the size is unchanged; the bad threshold is refused with code bad-value and the copies are unchanged; the two calls finish in the order made and the last value stays; 60 mm fits settings.js's Box 5 × 5 in (named) with no box line in the ready list, 200 mm doesn't and the ready list says so as a note (not red), and with a 250 mm box added to the list it fits that one; the letters come back adjusted, higher than 3 mm, and a 30 mm box the text can't come down to is reported adjusted too; the molecule is the design's input and traced; snapshot() is awaited; every ready line has a registered code; 60 copies are a note saying how many plates (no red line) and export; export with anyway is refused (not-allowed); start(\"molecule-topper\") gives centerline on the 16G at 25 mm and says to aim for 120 mm, an unknown kind is refused; a bad link is refused (bad-value) and one that doesn't load answers ok: false with a code; no page errors.",
  slow: true,
  async run(ctx) {
    const src = ctx.server.url + "/source/tests/lib/fixtures/mark-and-word.svg";
    const { page, errors, close } = await A.open(ctx, { clean: true, art: true });
    const r = await page.evaluate(async (src) => {
      const U = window.unbroken, o = {};
      const code = async (fn) => { try { await fn(); return "accepted"; } catch (e) { return e.code || e.message; } };
      await U.open(src);
      await U.set({ widthMM: 80 });
      await U.view("layers");
      // a person's change, then straight away: is ready the new result?
      const h0 = U.status().layers.heightMM, want = +(h0 + 3).toFixed(2);
      const el = $("printHeightMM"); el.value = want; el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise((res) => setTimeout(res, 200)); // (inside the layers' 250 ms wait: no job has started yet)
      o.stateInGap = document.body.dataset.state;
      const after = await U.whenReady();
      o.layers = { want, got: after.layers && after.layers.heightMM, count: after.layers && after.layers.count, minutes: after.layers && after.layers.minutes };
      const w0 = U.status().size.widthMM;
      o.conflict = await code(() => U.set({ widthMM: 50, heightMM: 30 }));
      o.conflictKept = Math.abs(U.status().size.widthMM - w0) < 0.05;
      const c0 = $("copies").value;
      o.badValue = await code(() => U.set({ copies: 3, threshold: 500 }));
      o.badKept = $("copies").value === c0;
      // two calls without waiting: they run one after the other
      const order = [];
      await Promise.all([U.set({ copies: 2 }).then(() => order.push(1)), U.set({ copies: 4 }).then(() => order.push(2))]);
      o.queue = { order: order.join(","), copies: $("copies").value };
      await U.set({ copies: 1 });
      const s60 = await U.set({ widthMM: 60 });
      o.box60 = { fits: s60.box && s60.box.fits, name: s60.box && s60.box.box && s60.box.box.name, line: s60.ready.some((x) => /box/i.test(x.text)) };
      const s200 = await U.set({ widthMM: 200 });
      const bl = s200.ready.find((x) => /box/i.test(x.text));
      o.box200 = { fits: s200.box && s200.box.fits, level: bl && bl.level };
      // a second, bigger box in the list (settings.js boxes): the 200 mm print fits that one, and it's named
      CFG.boxes.push({ id: "big", name: "Big box", widthMM: 250, depthMM: 250 });
      const sBig = U.status();
      o.boxBig = { fits: sBig.box && sBig.box.fits, id: sBig.box && sBig.box.box && sBig.box.box.id };
      CFG.boxes.pop();
      // codes on every line; copies that don't fit one plate are a note with how many plates, and still export;
      // an agent can't export past a red line
      const many = await U.set({ copies: 60 });
      const cf = many.ready.find((x) => x.code === "copies-dont-fit");
      o.copies = { level: cf && cf.level, plates: cf && cf.data && cf.data.plates, noRed: !many.ready.some((x) => x.level === "bad"), allCoded: many.ready.every((x) => x.code && READY_CHECKS[x.code]) };
      o.copies.exported = (await U.export("gcode", { download: false })).ok;
      // shared evenly: the plates times the copies on each cover the 60, no plate more than one copy short of another
      o.copies.even = cf && cf.data && cf.data.perPlate * cf.data.plates >= 60 && cf.data.perPlate * (cf.data.plates - 1) < 60;
      const filled = await U.set({ fillPlate: true });
      const fl = filled.ready.find((x) => x.code === "plate");
      o.filled = { ok: !!(fl && fl.data && fl.data.filled), n: fl && fl.data && fl.data.onPlate };
      await U.set({ fillPlate: false });
      o.anyway = await code(() => U.export("gcode", { download: false, anyway: true }));
      await U.set({ copies: 1 });
      o.snapAwaited = U.snapshot() instanceof Promise;
      const t = await U.set({ input: "text", text: "Hi", letterHeightMM: 3 });
      const adj = (t.adjusted || []).find((a) => a.name === "letterHeightMM");
      o.adjusted = adj ? adj.got : 0;
      // a box the text can't come down to (its readable letters are bigger): said, not silent
      const fi = await U.set({ fitInside: [30, 30] });
      o.fitAdjusted = !!(fi.adjusted || []).find((a) => a.name === "fitInside");
      o.textLines = { start: t.textLines, set: (await U.set({ text: "Hi\nthere", textLines: "each" })).textLines };
      await U.set({ textLines: "in-place", text: "Hi" });
      const m = await U.set({ molecule: "caffeine" });
      o.molecule = { input: m.input, traced: !!m.trace };
      // a starting point (settings.js starts): its settings, and what to aim for
      const tp = await U.start("molecule-topper", { molecule: "caffeine" });
      o.layersStale = tp.layers === null; // (off the Print step, the old design's layers aren't reported as this one's)
      const tl = await U.view("layers");
      o.start = { needle: tp.line.needle, style: tp.trace && tp.trace.style, height: tl.layers && tl.layers.heightMM, id: tp.start && tp.start.id, aim: !!(tp.start && /120 mm/.test(tp.start.start)) };
      o.badStart = await code(() => U.start("spaceship"));
      o.badLink = await code(() => U.open("not a link"));
      const nf = await U.open(location.origin + "/source/tests/lib/fixtures/no-such-picture.png");
      o.notFound = { ok: nf.ok, code: nf.error && nf.error.code };
      return o;
    }, src);
    const checks = [
      check("during the wait before a job starts, the page says working (not ready)", +(r.stateInGap === "working"), "==", 1),
      check("whenReady() straight after a person's change: the new height (mm off)", Math.abs((r.layers.got ?? 99) - r.layers.want), "<=", 0.05),
      check("status().layers as numbers: layers and minutes", +(r.layers.count > 0 && r.layers.minutes > 0), "==", 1),
      check("set({ widthMM, heightMM }): refused as a conflict", +(r.conflict === "conflict"), "==", 1),
      check("… and the size unchanged", +r.conflictKept, "==", 1),
      check("set() with a value out of range: refused (bad-value)", +(r.badValue === "bad-value"), "==", 1),
      check("… and nothing before it applied (copies unchanged)", +r.badKept, "==", 1),
      check("two calls at once: finished in the order made, the last value kept", +(r.queue.order === "1,2" && r.queue.copies === "4"), "==", 1),
      check("60 mm: fits the box (named from settings.js), no box line", +(r.box60.fits === true && r.box60.name === "Box 5 × 5 in" && !r.box60.line), "==", 1),
      check("200 mm: doesn't fit, a note (not red) in the ready list", +(r.box200.fits === false && r.box200.level === "warn"), "==", 1),
      check("a bigger box added to the list: 200 mm fits it, and it's the one named", +(r.boxBig.fits === true && r.boxBig.id === "big"), "==", 1),
      check("every ready line has a registered code", +r.copies.allCoded, "==", 1),
      check("60 copies: a note (copies-dont-fit) saying how many plates, no red line, and it exports", +(r.copies.level === "warn" && r.copies.plates > 1 && r.copies.noRed && r.copies.exported), "==", 1),
      check("60 copies are shared evenly over the plates", +!!r.copies.even, "==", 1),
      check("fillPlate: as many as fit, said so", +(r.filled.ok && r.filled.n > 1), "==", 1),
      check("export with anyway: refused for an agent (not-allowed)", +(r.anyway === "not-allowed"), "==", 1),
      check("snapshot(): awaited", +r.snapAwaited, "==", 1),
      check("3 mm letters: reported adjusted, to (mm)", r.adjusted, ">", 3),
      check("textLines: the start is a piece per line in place, and set() changes it", +(r.textLines.start === "in-place" && r.textLines.set === "each"), "==", 1),
      check("fitInside smaller than the text's readable letters allow: reported adjusted", +r.fitAdjusted, "==", 1),
      check("set({ molecule: \"caffeine\" }): the molecule, traced", +(r.molecule.input === "molecule" && r.molecule.traced), "==", 1),
      check("start(\"molecule-topper\"): centerline on the 16G, 25 mm tall, and says to aim for 120 mm", +(/1\.19/.test(r.start.needle || "") && r.start.style === "centerline" && Math.abs((r.start.height || 0) - 25) < 0.5 && r.start.id === "molecule-topper" && r.start.aim), "==", 1),
      check("status().layers is null until the new design's layers are built", +r.layersStale, "==", 1),
      check("start() of a kind that isn't there: refused (bad-value)", +(r.badStart === "bad-value"), "==", 1),
      check("open(\"not a link\"): refused (bad-value)", +(r.badLink === "bad-value"), "==", 1),
      check("open() of a picture that isn't there: ok false, with a code", +(r.notFound.ok === false && r.notFound.code === "open-failed"), "==", 1),
      check("page errors (other than the picture that isn't there, on purpose)", errors.filter((e) => !/no-such-picture/.test(e)).length, "==", 0),
    ];
    await close();
    return { checks, notes: JSON.stringify(r) + (errors.length ? "  \nerrors: " + errors.join(" | ") : "") };
  },
};
