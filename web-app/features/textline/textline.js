"use strict";
// Text as one line made from its strokes (Nicolaas, 28 November 2026: "the text is just not that clean"). Off
// (?off=textline), a text for a printer is drawn as a picture and traced, as before. On, its line is built straight
// from the font's strokes (UNB.textOutline, engine 20-morph.js): each stroke a ribbon the line runs round, the two
// sides one line spacing apart; the letters joined where they come closest, a little favouring low; each round letter
// opened at the top (picked from four, 28 November 2026); a dot on a stalk to its stem; lines joined at their
// left ends when printed as one piece. No picture, no skeleton: no ramps, notches or wobble from the pixels.
// The bench: source/bench/text-line/.

// the strokes' ribbons need room: neighbouring letters' strokes at least two spacings apart (one ribbon, one gap)
// the text's letters are made from their strokes (source.js shows them thin and sharp, no picture to trace)
on("textVector", (font) =>
  font && (!font.hairline || font.outlined) && !st.sel && !(st.erase && st.erase.length) ? true : null
);
on("textGap", (font) => (!font || !font.hairline ? 2.1 : font.outlined ? 1.6 : 0) * spacingMM());
// the core's tracing asks for the line (pipeline.js; pieces.js for one line of a text): a promise of the walk, or null
on("textWalk", (W, engine, li) => (textLineUse() ? textLineWalk(W, engine, li) : null));
// a text for a printer, in a single-stroke font or Desert (outlines made for it; not the Chocolate lettering, which is
// traced as before), nothing erased or selected (those need the picture: traced as before)
function textLineUse() {
  const font = UNB_FONTS[$("font").value] || {};
  return (
    !!st.text && textForPrinter() && (!font.hairline || font.outlined) && !st.sel && !(st.erase && st.erase.length)
  );
}
const textLineCache = new Map();
// The line for the whole text (li null) or one of its lines (li: the index into st.text.lines, inked lines in order),
// as a walk on the working image W, from engine (PIPE or LAY). null: nothing to make (the trace takes over).
async function textLineWalk(W, engine, li = null) {
  const T = st.text;
  if (!T || !T.layout) return null;
  const lay = T.layout,
    d = spacingMM(),
    inked = [...new Set(lay.lineOf)].sort((a, b) => a - b),
    which = li == null ? null : inked[li];
  const key = JSON.stringify([
    $("font").value,
    lay.strokes.length,
    lay.width,
    lay.height,
    T.cap,
    d,
    which,
    lay.strokes[0] && lay.strokes[0].slice(0, 4),
    lay.strokes.length && lay.strokes[lay.strokes.length - 1].slice(-4),
  ]);
  let R = textLineCache.get(key);
  if (R === undefined) {
    let L = lay;
    if (which != null) {
      const keep = lay.strokes.map((_, k) => lay.lineOf[k] === which);
      L = {
        ...lay,
        strokes: lay.strokes.filter((_, k) => keep[k]),
        lineOf: lay.lineOf.filter((_, k) => keep[k]),
        baselines: [lay.baselines[which]],
      };
    }
    // (a font whose letters are outlines, the Chocolate lettering or Desert: filled and outlined as a morph's letters
    // are, opened the font's own ways)
    const font = UNB_FONTS[$("font").value] || {},
      chars = (which == null ? T.lineNames || [] : [(T.lineNames || [])[li] || ""]).join("").replace(/\s/g, "");
    const opt = font.outlined
      ? {
          d,
          cap: T.cap,
          outline: true,
          font: { label: font.label, family: font.family, glyphs: font.glyphs },
          text: chars,
        }
      : { d, cap: T.cap, smooth: true, open: 90 };
    R = await engine.call("textOutline", [
      { strokes: L.strokes, lineOf: L.lineOf, baselines: L.baselines, width: lay.width, height: lay.height },
      opt,
    ]);
    if (R && R.loops !== 1) R = null; // (not one line: the trace takes over)
    textLineCache.set(key, R);
    if (textLineCache.size > 12) textLineCache.delete(textLineCache.keys().next().value);
  }
  if (!R) return null;
  const { sx, sy, kx, ky } = W.crop,
    m = T.margin,
    p = T.ppm;
  const W2 = await engine.call("stageVector", [
    Float64Array.from(R.x, (x) => ((x + m) * p - sx) * kx),
    Float64Array.from(R.y, (y) => ((-y + m) * p - sy) * ky),
    true,
    W.w,
    W.h,
    { startAt: st.start ? toWork(st.start, W.crop) : null },
  ]);
  // the joins between letters (and lines) are the line's connectors: shown as such, and a text printed a piece per line
  // lifts between its lines there (pieces.js)
  if (W2 && R.bars && R.bars.length) {
    const toW = (x, y) => [((x + m) * p - sx) * kx, ((y + m) * p - sy) * ky],
      // (a join shorter than two spacings mends a letter cut through by its opening: part of the letter)
      segs = R.bars
        .filter(([x0, y0, x1, y1]) => Math.hypot(x1 - x0, y1 - y0) > 2 * spacingMM())
        .map(([x0, y0, x1, y1]) => [...toW(x0, y0), ...toW(x1, y1)]),
      reach = 0.75 * spacingMM() * p * kx;
    for (let i = 0; i < W2.px.length; i++) {
      const x = W2.px[i],
        y = W2.py[i];
      for (const [ax, ay, bx, by] of segs) {
        const vx = bx - ax,
          vy = by - ay,
          L2 = vx * vx + vy * vy || 1,
          t = ((x - ax) * vx + (y - ay) * vy) / L2;
        if (t < 0.15 || t > 0.85) continue; // (the bar's ends are in the letters)
        if (Math.hypot(x - ax - t * vx, y - ay - t * vy) <= reach) {
          W2.jmp[i] = 1;
          break;
        }
      }
    }
  }
  return W2;
}
