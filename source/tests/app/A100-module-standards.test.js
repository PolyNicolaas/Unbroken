const A = require("../lib/app.js"), { check } = require("../lib/check.js");
// Every input a feature adds (addArtKind) that pushes its own tracing settings, found in the app itself, so a new
// drawing module is covered as soon as it's added.
module.exports = {
  id: "A100", title: "An input pushes its own standard tracing settings; nothing locked, back to standard, the picture's own left as they were",
  guards: "web-app/js/trace.js, js/state.js addArtKind (trace, label, original), js/art.js artApply, js/agent.js (input, tracing, open), js/controls.js loadURL",
  why: "Nicolaas, 24 December 2026: a drawing module pushes specific settings to the tracing tool, which aren't locked, with a reset that affects only the tracing settings. Until then a molecule or a pattern ticked the person's own controls, and nothing put them back.",
  how: "Changes the picture's tracing settings, the size and the copies on the leaf, then goes through every input that pushes settings: its standards on the controls, one changed (kept when the drawing is made again), the Line panel's strip and ↺, Back to standard, an undo, and the picture again. A pattern that crosses itself, then one that doesn't. A design saved with a molecule in use and opened again. An agent: set({ tracing: \"standard\" }), an unknown input, and open() with a picture of its own (data:).",
  pass: "Each input starts with its own standards and nothing marked changed; a change stays when the drawing is made again; the strip counts it; ↺ and Back to standard put it back and leave the needle, size and copies; undo brings the change back; the picture has its own settings again. Allow overlaps is on for a spirograph only. The design comes back with both inputs' settings. The agent's reset works, an unknown input is refused naming the added ones, and its own drawing is traced.",
  async run(ctx) {
    const { page, errors, close } = await A.open(ctx), checks = [];
    const ev = (f, a) => page.evaluate(f, a);
    await A.setValue(page, "#blur", 20); await A.setValue(page, "#corner", 10); await A.setValue(page, "#copies", 3);
    await A.idle(page, 1500);
    const own = await ev(() => traceNow());
    checks.push(check("the picture: two settings changed", (await ev(() => traceChanged().sort().join())), "==", "corners,smoothing"));
    const kinds = await ev(() => Object.keys(ART_KINDS).filter((k) => ART_KINDS[k].trace));
    checks.push(check("inputs that push settings", kinds.length, ">=", 2));
    for (const k of kinds) {
      if (k === "molecule") await A.example(page, "theobromine"); else await ev((k) => artUse(k), k);
      await A.idle(page, 3000);
      const s = await ev((k) => { const std = traceStandard(k), t = ART_KINDS[k].trace(); return { now: st.art.kind, all: Object.keys(t).every((n) => String(traceGet(n)) === String(t[n])), n: traceChanged().length, blur: $("blur").value, std: std.smoothing, label: !!ART_KINDS[k].label }; }, k);
      checks.push(check(`${k}: in use, with its standards, nothing changed`, +(s.now === k && s.all && s.n === 0 && s.blur === s.std && s.label), "==", 1));
      // one changed: kept when the drawing is made again, counted, and put back by its ↺
      await ev(() => mapOpen("line"));
      await A.setValue(page, "#corner", 15); await A.idle(page, 1500); await ev(() => artApply()); await A.idle(page, 1500);
      const c = await ev(() => ({ v: $("corner").value, note: $("traceStdNote").textContent, name: $("traceStdName").textContent, shown: !$("mapTrace").hidden, back: !TRACE_BACK.corners.hidden, W: st.outW, copies: $("copies").value, lineW: $("lineW").value }));
      checks.push(check(`${k}: a change stays when it's drawn again`, c.v, "==", "15"), check(`${k}: the Line panel says 1 changed, under its name`, +(c.shown && c.note === "1 changed" && c.back && new RegExp(k, "i").test(c.name)), "==", 1));
      await ev(() => TRACE_BACK.corners.click()); await A.idle(page, 1500);
      checks.push(check(`${k}: ↺ puts it back`, await ev(() => $("corner").value + "/" + traceChanged().length), "==", "0/0"));
      // several, and the button
      await A.setValue(page, "#corner", 12); await page.selectOption("#uncross", "30"); await ev(() => { $("modeOutline").checked = true; $("modeOutline").dispatchEvent(new Event("change", { bubbles: true })); });
      await A.idle(page, 2000);
      const n = await ev(() => traceChanged().length);
      await ev(() => $("traceReset").click()); await A.idle(page, 2500);
      const r = await ev(() => ({ n: traceChanged().length, copies: $("copies").value, lineW: $("lineW").value, W: st.outW, dis: $("traceReset").disabled }));
      checks.push(check(`${k}: Back to standard: 3 changed, then none`, `${n}/${r.n}/${r.dis}`, "==", "3/0/true"), check(`${k}: the needle, size and copies left alone`, +(r.copies === c.copies && r.lineW === c.lineW && Math.abs(r.W - c.W) < 0.01), "==", 1));
      await page.click("#undoBtn"); await A.idle(page, 2500);
      checks.push(check(`${k}: undo brings the changes back`, await ev(() => traceChanged().length), "==", 3));
      await ev(() => $("traceReset").click()); await A.idle(page, 1500);
    }
    await ev(() => artUse("picture")); await A.idle(page, 2500);
    checks.push(check("the picture again: its own settings, as they were left", await ev((o) => Object.keys(o).filter((k) => String(traceGet(k)) !== String(o[k])).join() || "same", own), "==", "same"));
    // Allow overlaps follows the pattern's style, and doesn't stay on for the next one
    const ov = [];
    for (const s of ["spirograph", "labyrinth"]) { await A.example(page, s); await A.idle(page, 2500); ov.push(await ev(() => $("overlaps").checked)); }
    checks.push(check("Allow overlaps: on for a spirograph, off for a labyrinth", ov.join(), "==", "true,false"));
    // a design keeps every input's settings
    await A.example(page, "theobromine"); await A.setValue(page, "#corner", 8); await A.idle(page, 3000);
    const d = await ev(() => unbroken.save());
    await A.example(page, "leaf"); await ev(() => traceReset()); await A.idle(page, 2500);
    await ev((d) => unbroken.load(d), d); await A.idle(page, 3000);
    const m = await ev(() => traceChanged().join()); await ev(() => artUse("picture")); await A.idle(page, 2000);
    checks.push(check("a design opened again: the molecule's change, and the picture's own", `${m} · ${await ev(() => $("blur").value)}`, "==", "corners · 20"));
    // an agent
    await ev(() => unbroken.set({ threshold: 20, tracing: "standard" })); await ev(() => unbroken.set({ tracing: "standard" }));
    checks.push(check("an agent: tracing back to standard", JSON.stringify(await ev(() => unbroken.status().trace.changed)), "==", "[]"));
    const no = await ev(() => unbroken.set({ input: "nothing" }).then(() => "", (e) => e.message));
    checks.push(check("an unknown input is refused, naming the added ones", +kinds.every((k) => no.includes(k)), "==", 1));
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 30"><rect width="40" height="30" fill="#fff"/><path d="M5 5h30v20h-30z" fill="none" stroke="#000" stroke-width="2"/></svg>';
    const op = await ev(async (u) => { const r = await unbroken.open(u); return { ok: r.ok, src: st.srcLabel, state: r.state }; }, "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64"));
    checks.push(check("an agent's own drawing (a data: picture) opens and is traced", +(op.ok !== false && /drawing/.test(op.src) && op.state === "ready"), "==", 1));
    checks.push(check("page errors", errors.length ? errors.join(" | ").slice(0, 200) : 0, "==", 0));
    await close();
    return { checks };
  },
};
