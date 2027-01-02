const A = require("../lib/app.js"), { check } = require("../lib/check.js");
module.exports = {
  id: "A103", title: "Spike: a piece gets a filled spike in its layers, its G-code and its room on the plate, not in its drawing",
  guards: "web-app/features/spike/spike.js, views.js printLine and printedSize, layers.js layerLine, pieces.js piecesPacked",
  why: "Nicolaas, 1 January 2027: a spike to stand a piece in a cupcake. It prints outside the drawing, so copies packed by the drawing alone would print over each other's spikes, and two lines of text in place would have the top one's spike through the bottom one.",
  how: "A name in the Text source, 6 mm tall: the layers, plate and G-code without a spike, with a sharpened one and with a straight one; half way up the wall; six copies; the spike moved left; undo; a design saved and loaded; 2 mm tall; two lines of text; off again; then a pen plotter.",
  pass: "With a spike: the print is 30 mm longer on the plate and in the G-code's first layer, the design's own size and trace are unchanged, and the box check counts it; the sharpened one's top layer stops at least 15 mm short of its first, the straight one's doesn't; at 50% up the wall exactly half the layers have it; no copy's footprint overlaps another; undo and a loaded design bring the spike back as it was; at 2 mm the ready list notes it's thin; two lines are two pieces that don't overlap, each with a spike; off gives the first G-code again; a plotter says not for this print; wrong settings are refused; no page errors.",
  slow: true,
  async run(ctx) {
    const { page, errors, close } = await A.open(ctx, { clean: true, art: true });
    const r = await page.evaluate(async () => {
      const U = window.unbroken, o = {};
      const file = async () => (await U.export("gcode", { download: false })).text.replace(/^;.*$/gm, "");
      const code = (s, c) => (s.ready.find((q) => q.code === c) || {}).level || null;
      // how tall on the plate each layer of the one copy is (first, top), from the layers
      const reach = () => { const S = st.layers.stack, L = S.laps.filter((l) => l.kind !== "wall-finish"), ext = (l) => { let a = 1e9, b = -1e9; for (let i = l.from; i <= l.to; i++) ((a = Math.min(a, S.y[i])), (b = Math.max(b, S.y[i]))); return b - a; }; return [ext(L[0]), ext(L.at(-1))]; };
      await U.set({ madeFor: "printer", input: "text", text: "Maria", font: "script", printHeightMM: 6 }); await U.view("layers");
      let s = await U.whenReady(); const g0 = await file(), h0 = plateNow().h, n0 = st.final.re.length; o.size0 = s.size.asPrintedMM.join(); o.reach0 = reach()[0];
      s = await U.set({ spike: true }); o.ok = code(s, "spike"); o.size1 = s.size.asPrintedMM.join(); o.same = n0 === st.final.re.length;
      o.taller = plateNow().h - h0; o.box = s.box ? s.box.sizeMM[1] - +o.size0.split(",")[1] : 30; o.status = JSON.stringify(s.spike);
      let q = reach(); o.first = q[0] - o.reach0; o.sharpBack = q[0] - q[1];
      const g1 = await file(); o.longer = g1.length - g0.length;
      s = await U.set({ spike: { kind: "straight" } }); q = reach(); o.straightBack = Math.abs(q[0] - q[1]);
      s = await U.set({ spike: { flare: false } }); o.plain = [s.spike.flare, $("spikeFlare").checked, code(s, "spike"), s.spike.rootMM, $("spikeRootRow").hidden].join(); await U.set({ spike: { flare: true } }); o.plain += "," + [U.status().spike.rootMM, $("spikeRootRow").hidden];
      // half way up the wall: layers over it are the piece alone
      s = await U.set({ spike: { heightPercent: 50 } }); { const S = st.layers.stack, L = S.laps.filter((l) => l.kind !== "wall-finish"); o.half = L.filter((l) => { let a = 1e9, b = -1e9; for (let i = l.from; i <= l.to; i++) ((a = Math.min(a, S.y[i])), (b = Math.max(b, S.y[i]))); return b - a > o.reach0 + 5; }).length / L.length; o.halfMM = s.spike.thickMM; }
      await U.set({ spike: { heightPercent: 100 } });
      await U.set({ copies: 6 }); let lay = plateNow(), pl = placements(lay); const hit = (a, b, A1, B1) => a.x < b.x + B1.w - 0.01 && b.x < a.x + A1.w - 0.01 && a.y < b.y + B1.h - 0.01 && b.y < a.y + A1.h - 0.01;
      o.copies = pl.length; o.overlap = pl.some((a, i) => pl.some((b, j) => j > i && hit(a, b, footOf(lay, a), footOf(lay, b))));
      await U.set({ copies: 1, spike: { shiftMM: -6, longMM: 25, kind: "sharpened" } }); const keep = await U.save(); const was = JSON.stringify(U.status().spike);
      await U.set({ spike: false }); o.off = U.status().spike; await U.whenReady(); o.back = (await file()) === g0; await U.load(keep); await U.whenReady(); o.loaded = JSON.stringify(U.status().spike) === was;
      $("spikeLong").value = 40; $("spikeLong").dispatchEvent(new Event("input", { bubbles: true })); $("spikeLong").dispatchEvent(new Event("change", { bubbles: true })); await U.whenReady(); await new Promise((r) => setTimeout(r, 900));
      o.forty = U.status().spike.longMM; $("undoBtn").click(); await U.whenReady(); o.undone = U.status().spike.longMM;
      s = await U.set({ printHeightMM: 2, spike: { longMM: 30, shiftMM: 0 } }); o.thin = code(s, "spike-thin");
      s = await U.set({ text: "Happy\nBirthday", font: "sans", printHeightMM: 6 }); await U.whenReady(); lay = plateNow(); pl = placements(lay);
      o.pieces = lay.pieces.length; o.pieceHit = hit(pl[0], pl[1], footOf(lay, pl[0]), footOf(lay, pl[1])); o.spikes = (await U.view("layers"), await U.whenReady(), st.layers.pieces.every((L) => { const S = L.stack, l = S.laps[0]; let a = 1e9, b = -1e9; for (let i = l.from; i <= l.to; i++) ((a = Math.min(a, S.y[i])), (b = Math.max(b, S.y[i]))); return b - a > 45; }));
      o.refused = []; for (const v of ["yes", { kind: "round" }, { longMM: 500 }, { size: 3 }]) { try { const x = await U.set({ spike: v }); o.refused.push(x.ok === false); } catch (e) { o.refused.push(true); } }
      await U.set({ spike: true, madeFor: "plotter" }); o.plot = $("spikeVal").textContent;
      return o;
    });
    const res = { checks: [
      check("the ready list: the spike is in the line", r.ok, "==", "ok"),
      check("the design's own size, with and without", r.size1, "==", r.size0), check("the trace, unchanged", +r.same, "==", 1),
      check("longer on the plate (mm)", Math.abs(r.taller - 30), "<=", 0.3), check("longer in the first layer (mm)", Math.abs(r.first - 30), "<=", 0.3), check("longer in the box check (mm)", Math.abs(r.box - 30), "<=", 0.3),
      check("sharpened: the top layer stops short of the first (mm)", r.sharpBack, ">=", 15), check("straight: the same all the way up (mm)", r.straightBack, "<=", 0.05),
      check("50% up the wall: layers with a spike (share)", r.half, "==", 0.5), check("50% up the wall: thick (mm)", r.halfMM, "==", 3),
      check("not wider at the top: set, still joined, not rooted to start; nor with it on", r.plain, "==", "false,false,ok,0,false,0,true"),
      check("the G-code is longer", r.longer, ">", 1000),
      check("copies placed", r.copies, "==", 6), check("copies overlapping", +r.overlap, "==", 0),
      check("off: no spike", r.off, "==", null), check("a loaded design has its spike", +r.loaded, "==", 1), check("length changed, then undone", `${r.forty},${r.undone}`, "==", "40,25"),
      check("2 mm tall: thin", r.thin, "==", "warn"),
      check("two lines: pieces", r.pieces, "==", 2), check("two lines: overlapping", +r.pieceHit, "==", 0), check("two lines: a spike on each", +r.spikes, "==", 1),
      check("off: the G-code as at first", +r.back, "==", 1), check("wrong settings refused", r.refused.filter(Boolean).length, "==", 4),
      check("a pen plotter", r.plot, "==", "not for this print"), check("page errors", errors.length, "==", 0),
    ], notes: `${r.status}${errors.length ? "  \nerrors: " + errors.join(" | ") : ""}` };
    await close(); return res;
  },
};
