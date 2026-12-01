/* Unbroken — background engine. Runs UNB functions off the page so the controls stay responsive.
   Message in:  { id, fn, args }   (fn is an UNB function name; crossing areas arrive as { allowMask, allowW, allowH })
   Messages out: { ready } once loaded; { id, progress } for each step of a step-by-step search; { id, result } or { id, error }. */
importScripts("core.js?v=v209");
// The same call asked again (an example opening traces its picture four or five times over, the size marks and the
// print each wanting it): the last answers are kept, by a fingerprint of the call. Only for stages that give the same
// answer for the same arguments and are worth keeping (MEMO); the page gets its own copy of the answer each time.
const MEMO = new Set(["stagePrep", "stageTrace", "smallestPrintSteps", "sweepSteps", "textOutline", "stageVector"]),
  kept = [];
function fingerprint(fn, args) {
  let h1 = 0x811c9dc5 | 0,
    h2 = 0,
    n = 0;
  const mix = (v) => {
    h1 = Math.imul(h1 ^ v, 16777619);
    h2 = (h2 + v + (h2 << 3)) | 0;
    n++;
  };
  const walk = (v) => {
    if (v == null || typeof v !== "object") {
      const s = typeof v + String(v);
      for (let i = 0; i < s.length; i++) mix(s.charCodeAt(i));
    } else if (ArrayBuffer.isView(v)) {
      const b = new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
      mix(b.length);
      for (let i = 0; i < b.length; i++) mix(b[i]);
    } else if (Array.isArray(v)) {
      mix(91);
      v.forEach(walk);
    } else {
      mix(123);
      for (const k of Object.keys(v)) {
        walk(k);
        walk(v[k]);
      }
    }
  };
  walk(fn);
  walk(args);
  return fn + ":" + h1 + ":" + h2 + ":" + n;
}
onmessage = (e) => {
  const { id, fn, args } = e.data;
  try {
    const key = MEMO.has(fn) ? fingerprint(fn, args) : null,
      hit = key && kept.find((k) => k[0] === key);
    if (hit) return void postMessage({ id, result: hit[1], kept: true });
    let r = UNB[fn](...UNB.decodeArgs(args));
    if (r && typeof r.next === "function") {
      let s;
      while (!(s = r.next()).done) postMessage({ id, progress: s.value });
      r = s.value;
    }
    if (key) {
      kept.unshift([key, r]);
      if (kept.length > 8) kept.pop();
    }
    postMessage({ id, result: r });
  } catch (err) {
    postMessage({ id, error: String((err && err.stack) || err) });
  }
};
postMessage({ ready: true });
