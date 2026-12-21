"use strict";
// Boxes: which of the boxes in settings.js (CFG.boxes) a print fits (docs/RULES.md: a piece that fits a box is
// preferred; a bigger one is fine, but needs extra handling). The smallest box it fits is the one named; a print that
// fits none gets a note in the ready list, never a red line, so it still exports. A piece fits either way round on its
// footprint, and in height when the box gives one. Pen-plotter drawings go by their paper, not a box.
// Answers on("boxFit") for window.unbroken.status().box (agent.js). Off (?off=boxes, or an empty boxes list): no box
// checks, and status().box is null.

// the print's size as it comes off the plate: [width, depth, height] in mm (height null when there's none yet)
function boxPieceSize() {
  if (isModel()) {
    const s = st.model && st.model.om && st.model.om.size;
    return s ? [s[0], s[1], s[2]] : null;
  }
  if (!st.final) return null;
  const h = layersWanted() && st.layers && typeof layerFacts !== "undefined" && layerFacts ? layerFacts.heightMM : null;
  return [printedW(st.outW), printedH(st.outW), h];
}
// does a piece of size s fit box b (footprint either way round; the height only when both have one)
function boxFits(b, s) {
  const long = Math.max(s[0], s[1]),
    short = Math.min(s[0], s[1]),
    e = 0.05;
  return (
    long <= Math.max(b.widthMM, b.depthMM) + e &&
    short <= Math.min(b.widthMM, b.depthMM) + e &&
    (b.heightMM == null || s[2] == null || s[2] <= b.heightMM + e)
  );
}
// { fits, box (the smallest it fits, or null), fitsIn (every box it fits, smallest first), sizeMM } or null
function boxFit() {
  if (artForPlot() || !CFG.boxes.length) return null;
  const s = boxPieceSize();
  if (!s) return null;
  const area = (b) => b.widthMM * b.depthMM * (b.heightMM || 1),
    fitsIn = CFG.boxes.filter((b) => boxFits(b, s)).sort((a, b) => area(a) - area(b));
  const plain = (b) => ({
    id: b.id,
    name: b.name,
    widthMM: b.widthMM,
    depthMM: b.depthMM,
    heightMM: b.heightMM ?? null,
  });
  return {
    fits: fitsIn.length > 0,
    box: fitsIn.length ? plain(fitsIn[0]) : null,
    fitsIn: fitsIn.map((b) => b.id),
    sizeMM: s.map((v) => (v == null ? null : +v.toFixed(1))),
  };
}
on("boxFit", boxFit);
addReadyCheck(
  "box",
  "warn",
  "The print fits none of the boxes in settings.js: a bigger piece needs extra handling.",
  "Smaller, to fit a box, or agree it with the owners (docs/RULES.md)."
);
// the ready list (export.js readyItems): a note when the print fits no box
on("readyDesign", (add) => {
  const f = boxFit();
  if (!f || f.fits) return;
  const [w, d, h] = f.sizeMM,
    size = `${fmt(w, 0)} × ${fmt(d, 0)}${h != null ? ` × ${fmt(h, 0)}` : ""} mm`,
    biggest = CFG.boxes.reduce((a, b) => (b.widthMM * b.depthMM > a.widthMM * a.depthMM ? b : a)),
    room = `${fmt(biggest.widthMM, 0)} × ${fmt(biggest.depthMM, 0)}${biggest.heightMM != null ? ` × ${fmt(biggest.heightMM, 0)}` : ""} mm`;
  add(
    "warn",
    CFG.boxes.length === 1
      ? `${size}: bigger than the ${biggest.name} (${room}), so it needs extra handling`
      : `${size}: fits none of the ${CFG.boxes.length} boxes (the biggest, ${biggest.name}, is ${room}), so it needs extra handling`,
    "h-size",
    "box",
    { sizeMM: f.sizeMM, biggest: biggest.id }
  );
});
