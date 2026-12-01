const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A97",
  title: "An agent makes a 3D shape through the calls: make(), the vase's and morph's settings by name, status().shape, save() and load()",
  guards: "web-app/features/dims/dims.js make(), features/vase/vase.js and features/morph/morph.js addAgentSetting, js/agent.js status().shape, the 3D snapshot, save() and load(); AGENT.md's 3D shapes",
  why: "Nicolaas (1 December 2026) asked for the app calls an agent needs to make a cup (80 mm tall, an interesting shape) without the screen: the 3D shapes were only reached through their controls, and options couldn't be kept and brought back.",
  how: "Opens the app empty; make(\"vase\"); set() a tulip, 80 mm tall, a 7-petal flower from above, a 90° twist, ribs, a flared rim and 60 mm wide; reads status().shape; with no base, then 4 base layers, reads its capacity; takes a 3D snapshot; save(); sets the twist to 0; load() the saved one; asks for a texture that doesn't exist; make(\"morph\") with morphLetters U to N; exports its G-code as text.",
  pass: "make gives a vase; the settings come out in status().shape (80 mm tall, a flower of 7, twist 90, ribs, a flare) and the width is 60 mm as printed (±0.5); with no base there's no capacity and the hint says it's open at the bottom, with a base it holds 60–200 mL and the hint says so; the snapshot is a PNG with the same size, solid chocolate (more than 15% of it dark, not thin lines); load() brings the 90° twist back; a texture that doesn't exist is refused, naming the ones there are; the morph is a morph from U to N; its G-code exports; no page errors.",
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { viewport: { width: 1280, height: 860 } });
    const U = (f, ...a) => page.evaluate(f, ...a);
    o.made = await U(async () => (await window.unbroken.make("vase")).shape);
    checks.push(check("make(\"vase\"): a vase", +(o.made && o.made.kind === "vase"), "==", 1));
    const s = (
      await U(() =>
        window.unbroken.set({ vaseShape: "tulip", vaseHeightMM: 80, vasePlan: "flower", vaseSides: 7, vaseTwist: 90, vaseTexture: "ribs", vaseRim: "flare", vaseWidthMM: 60 })
      )
    ).shape;
    o.shape = s && { size: s.sizeMM, plan: s.plan, twist: s.twist, tex: s.texture.kind, rim: s.rim.kind };
    checks.push(
      check("the settings in status().shape", +(s.heightMM === 80 && s.plan.kind === "flower" && s.plan.sides === 7 && s.twist === 90 && s.texture.kind === "ribs" && s.rim.kind === "flare"), "==", 1),
      check("80 mm tall as printed (mm off)", Math.abs(s.sizeMM[2] - 80), "<=", 0.5),
      check("60 mm wide as printed (mm off)", Math.abs(s.sizeMM[0] - 60), "<=", 0.5)
    );
    o.cap = await U(async () => {
      const none = (await window.unbroken.set({ baseLayers: 0 })).shape;
      const based = (await window.unbroken.set({ baseLayers: 4 })).shape;
      return { none: none.capacityML, noneHint: none.hint, based: based.capacityML, hint: based.hint };
    });
    checks.push(
      check("no base: no capacity, the hint says it's open at the bottom", +(o.cap.none === null && /open at the bottom/.test(o.cap.noneHint)), "==", 1),
      check("a base: holds some mL (a 60 × 80 mm tulip: 60 … 200)", +(o.cap.based > 60 && o.cap.based < 200 && /holds about \d+ mL/.test(o.cap.hint)), "==", 1)
    );
    o.snap = await U(async () => {
      const r = await window.unbroken.snapshot();
      // (as printed: solid chocolate, not thin lines on the ground: many dark pixels)
      const im = new Image();
      await new Promise((ok) => ((im.onload = ok), (im.src = r.png)));
      const c = document.createElement("canvas");
      c.width = im.width;
      c.height = im.height;
      const g = c.getContext("2d");
      g.drawImage(im, 0, 0);
      const D = g.getImageData(0, 0, c.width, c.height).data;
      let dark = 0;
      for (let i = 0; i < D.length; i += 4) if (D[i] < 110 && D[i + 1] < 80) dark++;
      return { png: /^data:image\/png;base64,/.test(r.png) && r.png.length > 5000, size: r.sizeMM, view: r.view, solid: +(dark / (c.width * c.height)).toFixed(3) };
    });
    checks.push(
      check("a 3D snapshot: a PNG, its size as the shape's", +(o.snap.png && o.snap.view === "3d" && o.snap.size[2] === s.sizeMM[2]), "==", 1),
      check("… as printed: solid chocolate (share of the picture dark)", o.snap.solid, ">", 0.15)
    );
    o.back = await U(async () => {
      const d = await window.unbroken.save();
      await window.unbroken.set({ vaseTwist: 0 });
      const t0 = window.unbroken.status().shape.twist;
      const r = await window.unbroken.load(JSON.parse(JSON.stringify(d)));
      return { t0, t1: r.shape && r.shape.twist };
    });
    checks.push(check("save(), a change, load(): the twist back to 90°", +(o.back.t0 === 0 && o.back.t1 === 90), "==", 1));
    o.refused = await U(async () => {
      try {
        await window.unbroken.set({ vaseTexture: "bogus" });
        return "";
      } catch (e) {
        return e.message;
      }
    });
    checks.push(check("a texture that doesn't exist is refused, naming the ones there are", +/weave/.test(o.refused), "==", 1));
    o.morph = await U(async () => {
      await window.unbroken.make("morph");
      const r = await window.unbroken.set({ morphLetters: ["U", "N"], vaseHeightMM: 30 });
      const e = await window.unbroken.export("gcode", { download: false, anyway: true });
      return { kind: r.shape && r.shape.kind, m: r.shape && r.shape.morph, ok: e.ok, len: e.text ? e.text.length : 0, name: e.name };
    });
    checks.push(
      check("make(\"morph\") and morphLetters: a morph from U to N", +(o.morph.kind === "morph" && o.morph.m.bottom === "U" && o.morph.m.top === "N"), "==", 1),
      check("its G-code exports", +(o.morph.ok && o.morph.len > 1000), "==", 1),
      check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0)
    );
    await close();
    return { checks, notes: [JSON.stringify({ ...o, morph: { ...o.morph, len: undefined } })] };
  },
};
