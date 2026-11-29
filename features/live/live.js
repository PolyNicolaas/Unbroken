"use strict";
// Live or on a press (Nicolaas, 29 November 2026: "a toggle for rendering in real time or only on a button press …
// this will help with more complex shapes"). The Live switch beside Trace: on (the start), a change is worked out as
// it's made, as before. Off, changes to the settings wait: ▶ Update shows how many, and one press works them all out
// at once, from the earliest stage any of them needs. A new picture, text or example, Undo of a whole design, and the
// app's own follow-ups (the terms settling on their pick) still run at once. Kept on this device, not in a design.
// Off (?off=live): every change runs as it's made.
const LIVE_KEY = "unbroken.live";
let liveWait = null, // the earliest stage a waiting change needs (controls.js ORDER)
  liveCount = 0;
const liveOn = () => $("liveOn").checked;
function liveShow() {
  const n = liveWait ? liveCount : 0;
  $("liveGo").hidden = liveOn() || !n;
  $("liveN").textContent = n;
  if (n) document.body.dataset.waiting = n;
  else delete document.body.dataset.waiting;
}
// the core's schedule() asks before it starts a change's run: held here when Live is off
on("hold", (fn) => {
  if (liveOn()) return null;
  if (!liveWait || ORDER.indexOf(fn) < ORDER.indexOf(liveWait)) liveWait = fn;
  liveCount++;
  liveShow();
  return true;
});
// a run started anyway (a new picture, Undo …): the waiting changes it covers are done
on("launch", (fn) => {
  if (liveWait && ORDER.indexOf(fn) <= ORDER.indexOf(liveWait)) ((liveWait = null), (liveCount = 0), liveShow());
});
// an agent's settings apply as they're set (agent.js)
on("runNow", () => liveRun());
function liveRun() {
  if (!liveWait) return;
  const fn = liveWait;
  liveWait = null;
  liveCount = 0;
  liveShow();
  launch(fn);
}
$("liveGo").addEventListener("click", liveRun);
$("liveOn").addEventListener("change", () => {
  try {
    localStorage.setItem(LIVE_KEY, liveOn() ? "" : "press");
  } catch (e) {}
  if (liveOn()) liveRun(); // back to Live: what was waiting is worked out now
  liveShow();
});
try {
  if (localStorage.getItem(LIVE_KEY) === "press") $("liveOn").checked = false;
} catch (e) {}
liveShow();
