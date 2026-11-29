const A = require("../lib/app.js"),
  { check } = require("../lib/check.js");
module.exports = {
  id: "A91",
  title: "Live or on a press: off, changes wait for ▶ Update, then run once",
  guards: "features/live/live.js (the hold and launch moments), js/controls.js schedule() asking hold and launch() saying so, js/agent.js (its settings run at once; status().waiting)",
  why: "Nicolaas (29 November 2026): \"I think we need to add a toggle for rendering in real time or only on a button press. I think this will help with more complex shapes.\"",
  how: "Opens the leaf; turns Live off; moves the terms slider twice; reads the line, the button and the state; presses ▶ Update; reloads; uses unbroken.set with Live off.",
  pass: "With Live off two changes leave the line as it was, the app ready, ▶ Update showing 2; one press works them out (the terms change) and hides the button; Live off is kept after a reload; an agent's set() applies at once; Live back on runs changes as they're made. No page errors.",
  slow: true,
  async run(ctx) {
    const checks = [],
      o = {};
    const { page, errors, close } = await A.open(ctx, { example: "leaf", viewport: { width: 1180, height: 820 } });
    await A.idle(page, 1500);
    const ver = () => page.evaluate(() => st.finalVer);
    const slide = (v) => page.evaluate((v) => { $("terms").value = v; $("terms").dispatchEvent(new Event("input", { bubbles: true })); }, v);
    o.before = await ver();
    checks.push(check("Live is on to start", +(await page.isChecked("#liveOn")), "==", 1));
    await page.click("label:has(#liveOn)");
    await slide(300); await page.waitForTimeout(200); await slide(250);
    await A.idle(page, 600);
    o.held = await page.evaluate(() => ({ N: st.finalVer, go: !$("liveGo").hidden, n: $("liveN").textContent, state: document.body.dataset.state, waiting: window.unbroken.status().waiting }));
    checks.push(check("Live off: the line as it was (not redone)", +(o.held.N === o.before), "==", 1));
    checks.push(check("Live off: the app ready, not working", +(o.held.state === "ready"), "==", 1));
    checks.push(check("▶ Update shown, counting 2 changes", +(o.held.go && o.held.n === "2" && o.held.waiting === 2), "==", 1));
    await page.click("#liveGo");
    await A.idle(page, 1000);
    o.ran = await page.evaluate(() => ({ N: st.finalVer, go: !$("liveGo").hidden }));
    checks.push(check("▶ Update: the changes worked out (a new line)", +(o.ran.N > o.before), "==", 1));
    checks.push(check("▶ Update hidden again", +o.ran.go, "==", 0));
    await page.reload();
    await A.idle(page, 1500);
    checks.push(check("Live off kept after a reload", +(await page.isChecked("#liveOn")), "==", 0));
    o.agent = await page.evaluate(async () => { await window.unbroken.set({ widthMM: 60 }); return { w: Math.round(st.outW), waiting: window.unbroken.status().waiting }; });
    checks.push(check("an agent's set() applies at once (width mm)", o.agent.w, "==", 60));
    checks.push(check("… nothing left waiting", o.agent.waiting, "==", 0));
    await page.click("label:has(#liveOn)");
    const n0 = await ver();
    await slide(200);
    await A.idle(page, 1000);
    o.live = await page.evaluate(() => ({ N: st.finalVer, go: !$("liveGo").hidden }));
    checks.push(check("Live back on: a change runs as it's made", +(o.live.N > n0 && !o.live.go), "==", 1));
    checks.push(check("no page errors", errors.filter((e) => !/favicon/.test(e)).length, "==", 0));
    await close();
    return { checks, notes: [JSON.stringify(o)] };
  },
};
