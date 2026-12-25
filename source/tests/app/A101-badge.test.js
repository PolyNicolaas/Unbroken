const A = require("../lib/app.js"), { check } = require("../lib/check.js");
module.exports = {
  id: "A101", title: "The Badge input: typed, shaped and joined on its card; drawn again for another needle or size, never stretched; saved, undone, exported, and by an agent",
  guards: "web-app/features/badge, js/pipeline.js (an input's own smallest, sizeMarks and setSize), js/art.js, js/agent.js (a setting after the needle), js/state.js addArtKind",
  why: "Nicolaas, 24 December 2026: a name and a number on a shape as a module of its own, on from the start. Its line is fitted to the needle, so scaling it as a pattern is scaled would spread the lines apart.",
  how: "The example from the tray; a name typed on the card; the oval; Strong; the width set to 70 mm, then far too small; the 14G needle, then back; the letter height; a letter the font hasn't got; nothing to write; undo; saved and opened after the leaf; the G-code; made for a plotter, as drawn, then for a printer again; an agent's set() with a needle and a letter height together, a wrong shape refused, start(\"badge\").",
  pass: "One line with no connectors each time, within 0.05 mm of the badge's own; Strong is bigger; the width comes out as asked, and too small becomes the smallest that fits; for another needle the lines sit that needle's width apart; the size chosen for printing is kept through the plotter; the design comes back the same; the G-code exports with nothing wrong in the ready list; no page errors.",
  slow: true, needs: ["browser"],
  async run(ctx) {
    const { page, errors, close } = await A.open(ctx, { example: null }), checks = [], ev = (f, a) => page.evaluate(f, a);
    const now = async () => { await ev(() => unbroken.whenReady()); return ev(() => { const s = unbroken.status(); return { ...s.badge, W: s.size && s.size.asPrintedMM[0], conn: s.trace && s.trace.connectors, err: s.trace && s.trace.errorMM, kind: st.art.kind, gap: badgeLast.D ? +(badgeLast.D.fit.closest / lineWidthMM()).toFixed(2) : 0 }; }); };
    const line = (r) => +(r.conn === 0 && r.err < 0.05 && !(r.notes || []).length);
    await A.example(page, "badge"); let r = await now();
    checks.push(check("the example: one line, no connectors", line(r), "==", 1));
    await ev(() => mapOpen("art"));
    checks.push(check("its card is the one shown", await ev(() => [...document.querySelectorAll(".art-only")].filter((e) => e.offsetParent).map((e) => e.getAttribute("aria-labelledby")).join()), "==", "h-badge"));
    await page.fill("#badgeName", "Fred"); await page.fill("#badgeNumber", "80"); await A.idle(page, 2500); r = await now(); const box = r.W;
    checks.push(check("typed on the card", `${r.name} ${r.number} ${line(r)}`, "==", "Fred 80 1"), check("the file's name follows", await ev(() => designSlug()), "==", "fred-80"));
    await page.click("label[for=badgeJoin2]"); await A.idle(page, 2500); r = await now();
    checks.push(check("Strong: bigger, still one line", +(r.W > box + 2 && line(r) && r.joins === "strong"), "==", 1));
    await page.click("label[for=badgeOval]"); await A.idle(page, 2500); r = await now();
    checks.push(check("the oval", `${r.shape} ${line(r)}`, "==", "oval 1"));
    await ev(() => unbroken.set({ widthMM: 70 })); r = await now();
    checks.push(check("70 mm wide: as asked", Math.abs(r.W - 70.84) < 0.3 ? 1 : r.W, "==", 1), check("… drawn again, its lines a line apart (not stretched)", +(r.gap > 0.95 && r.gap < 1.12), "==", 1));
    await ev(() => unbroken.set({ widthMM: 8 })); r = await now();
    checks.push(check("8 mm wide: the smallest that fits instead", +(Math.abs(r.letterHeightMM - r.smallestLetterMM) < 0.1 && line(r)), "==", 1));
    await ev(() => unbroken.set({ badge: { letterHeightMM: 14 } })); await ev(() => unbroken.set({ needle: "1.19" })); r = await now();
    checks.push(check("the 16G: fitted to it, the letters as tall", `${r.letterHeightMM} ${line(r)} ${+(r.gap > 0.95 && r.gap < 1.12)}`, "==", "14 1 1"));
    await ev(() => unbroken.set({ needle: "0.84" }));
    await page.fill("#badgeName", "Zoé"); await A.idle(page, 2000);
    checks.push(check("a letter Sans hasn't got is named", +/no É/.test(await ev(() => $("badgeMsg").textContent)), "==", 1));
    await page.fill("#badgeName", ""); await page.fill("#badgeNumber", ""); await A.idle(page, 2000);
    checks.push(check("nothing to write: it says so", +/Type a name/.test(await ev(() => $("badgeMsg").textContent)), "==", 1));
    for (let i = 0; i < 6 && !(await ev(() => st.art.badge.name === "Fred")); i++) { await page.click("#undoBtn"); await A.idle(page, 1500); }
    r = await now(); checks.push(check("undone back to Fred", `${r.name} ${line(r)}`, "==", "Fred 1"));
    const d = await ev(() => unbroken.save()), was = r; await A.example(page, "leaf"); await ev((d) => unbroken.load(d), d); r = await now();
    checks.push(check("saved, and opened again after the leaf", JSON.stringify([r.name, r.shape, r.joins, r.letterHeightMM, line(r)]), "==", JSON.stringify([was.name, was.shape, was.joins, was.letterHeightMM, 1])));
    await ev(() => unbroken.view("layers")); const g = await ev(() => unbroken.export("gcode", { download: false }).then((e) => ({ ok: e.ok, orig: (e.bundle.files.find((f) => f.name === "original.txt") || {}).text })));
    checks.push(check("the G-code, with what it was made from", +(g.ok && /Name: Fred/.test(g.orig)), "==", 1));
    await ev(() => unbroken.set({ madeFor: "plotter" })); await ev(() => unbroken.whenReady());
    checks.push(check("for a pen: as drawn, nothing traced", await ev(() => `${lineModeNow()} ${artVectors().layers[0].strokes.length > 5}`), "==", "drawn true"));
    await ev(() => unbroken.set({ madeFor: "printer" })); r = await now();
    checks.push(check("for the printer again: the size it had", `${Math.abs(r.letterHeightMM - was.letterHeightMM) < 0.1} ${line(r)}`, "==", "true 1"));
    await ev(() => unbroken.set({ badge: { name: "Ann", letterHeightMM: 20, joins: "Hidden" }, needle: "1.54" })); r = await now();
    checks.push(check("an agent: the needle and the letters together", `${r.name} ${r.letterHeightMM} ${r.joins} ${line(r)}`, "==", "Ann 20 hidden 1"));
    checks.push(check("a shape there isn't is refused, naming the ones there are", +/box, oval/.test(await ev(() => unbroken.set({ badge: { shape: "star" } }).then(() => "", (e) => e.message))), "==", 1));
    const s = await ev(() => unbroken.start("badge", { needle: "0.84", badge: { name: "Bo", number: 5, letterHeightMM: 11 } }));
    checks.push(check("start(\"badge\")", +(s.input === "badge" && s.badge.name === "Bo" && s.badge.number === "5"), "==", 1), check("page errors", errors.length, "==", 0));
    await close();
    return { checks, notes: errors.join("  \n") };
  },
};
