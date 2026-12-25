/* Unbroken · engine · 22-badge.js
   21. Badges — a name and a number on a shape, as a plain design: every size a share of the letters' height, nothing of
   the needle in it. The fitting to the needle is 21-fit.js's.
   One part of the engine (no DOM), loaded after 21-fit.js; core.js lists every part and what's in it. */
(function (root) {
  "use strict";
  const UNB = root.UNB;
  const { smoothLine } = UNB._u;

  // key → { name, where the words go }
  UNB.BADGE_SHAPES = {
    box: { name: "Box", note: "the words inside, hanging from its top and bottom edges" },
    oval: { name: "Oval", note: "the words round the outside, the name on top" },
  };
  // the characters a font hasn't got (a badge leaves them out)
  UNB.badgeMissing = (text, font) => [...new Set([...text].filter((c) => c.trim() && !font.glyphs[c]))];

  // One character: its lines in pieces that hold together (an i's stem and its dot are two), `cap` mm tall, its left
  // and the baseline at 0
  function badgeGlyph(c, cap, font) {
    const lay = UNB.textLayout(c, font, { cap: 1 }),
      base = lay.baselines[0].y,
      L = lay.strokes
        .filter((s) => s.length > 3)
        .map((s) => {
          const q = smoothLine(s, 3),
            r = [];
          for (let i = 0; i < q.length; i += 2) r.push([q[i], base - q[i + 1]]);
          return r;
        });
    if (!L.length) return null;
    const x0 = Math.min(...L.flat().map((p) => p[0])),
      x1 = Math.max(...L.flat().map((p) => p[0]));
    const lines = L.map((l) => l.map(([x, y]) => [(x - x0) * cap, y * cap])),
      of = lines.map((_, i) => i),
      find = (i) => (of[i] === i ? i : find(of[i])),
      near = (p, l) => {
        for (let i = 1; i < l.length; i++) {
          const [ax, ay] = l[i - 1],
            vx = l[i][0] - ax,
            vy = l[i][1] - ay,
            t = Math.max(0, Math.min(1, ((p[0] - ax) * vx + (p[1] - ay) * vy) / (vx * vx + vy * vy || 1e-12)));
          if (Math.hypot(p[0] - ax - t * vx, p[1] - ay - t * vy) < 0.03 * cap) return true;
        }
        return false;
      };
    lines.forEach((a, i) =>
      lines.forEach((b, j) => {
        if (find(i) !== find(j) && a.some((p) => near(p, b))) of[find(i)] = find(j);
      })
    );
    const pieces = new Map();
    lines.forEach((l, i) => pieces.set(find(i), [...(pieces.get(find(i)) || []), l]));
    return { pieces: [...pieces.values()], width: (x1 - x0) * cap };
  }
  // A row of letters, its middle at x 0 and its baseline at y; or on a circle of radius `bend` that touches y there.
  // hint: what every letter gets (UNB.fitDesign's cut, legs, open, tie).
  function badgeRow(text, font, cap, y, gap, hint, bend) {
    const G = [];
    let total = 0;
    for (const c of text) {
      const q = c.trim() && font.glyphs[c] ? badgeGlyph(c, cap, font) : null;
      if (q) {
        if (G.length) total += gap;
        G.push({ c, q, x: total });
        total += q.width;
      } else if (!c.trim() && G.length) total += 0.35 * cap; // (a space; a character the font hasn't got: nothing)
    }
    const parts = [];
    G.forEach(({ c, q, x }, i) => {
      const left = x - total / 2,
        m = left + q.width / 2,
        a = bend ? m / (bend + cap * 0.1) : 0, // (spaced by their feet, where they come closest)
        s = Math.sin(a),
        k = Math.cos(a),
        put = ([u, v]) =>
          bend
            ? [(u - q.width / 2) * k + (v + bend) * s, -(u - q.width / 2) * s + (v + bend) * k - bend + y]
            : [u + left, v + y];
      for (const lines of q.pieces)
        parts.push({
          name: c,
          group: `${y}:${i}`,
          lines: lines.map((l) => l.map(put)),
          ...hint,
          ...("-–—+=~".includes(c) ? { tied: true } : null),
          // (its join from the stem, where the letter has one on the left)
          ...("BDEFHKLMNPR".includes(c) ? { from: 180 } : null),
          // (an 8 opens at its free end and on its side: at its waist it reads as an a)
          ...(c === "8" ? { open: hint.open === 270 ? [0, 270] : [90, 0] } : null),
        });
    });
    // (how far it goes past the letters' own height: an accent over it, a tail under it)
    const ys = parts.flatMap((p) => (bend ? [] : p.lines.flat().map((q) => q[1] - y)));
    return {
      parts,
      width: total,
      n: G.length,
      over: Math.max(0, ...ys) - cap,
      under: Math.max(0, ...ys.map((v) => -v)),
    };
  }
  const boxShape = (w, h, r) =>
    [
      [1, 1, 0],
      [-1, 1, 90],
      [-1, -1, 180],
      [1, -1, 270],
    ].flatMap(([sx, sy, a]) =>
      Array.from({ length: 9 }, (_, k) => {
        const t = ((a + (k * 90) / 8) * Math.PI) / 180;
        return [sx * (w / 2 - r) + r * Math.cos(t), sy * (h / 2 - r) + r * Math.sin(t)];
      })
    );
  const ovalShape = (a, b) =>
    Array.from({ length: 160 }, (_, i) => [a * Math.cos((i * Math.PI) / 80), b * Math.sin((i * Math.PI) / 80)]);
  const UP = [90, 80, 100, 70, 110],
    DOWN = [270, 260, 280, 250, 290];

  // The badge as a plain design (UNB.fitDesign's), mm, its middle at 0, y up; null when there's nothing to write.
  // b: { name, number, shape: "box" | "oval", cap: the letters' height, mm }; font: a single-stroke one (fonts.js)
  UNB.badge = function (b, font) {
    const cap = b.cap,
      box = b.shape !== "oval",
      row = (t) => badgeRow(t || "", font, cap, 0, (box ? 0.28 : 0.3) * cap, {}),
      A = row(b.name),
      B = row(b.number),
      past = (v) => (v > 0.02 * cap ? v : 0),
      up = [A, B].map((r) => past(r.over)),
      down = [A, B].map((r) => past(r.under));
    if (!A.n && !B.n) return null;
    if (box) {
      const edge = 0.2 * cap,
        one = (r, i) => (r.n ? cap + up[i] + down[i] : 0),
        w = Math.max(A.width, B.width, 0.9 * cap) + 0.6 * cap,
        h = one(A, 0) + one(B, 1) + (A.n && B.n ? 0.36 : 0.15) * cap + 2 * edge,
        in1 = { cut: true, row: "name", legs: [90], open: 90, tie: 90 },
        in2 = { cut: true, row: "number", legs: [270], open: 90, tie: 270 };
      return {
        shapes: [boxShape(w, h, 0.24 * cap)],
        parts: [
          ...badgeRow(b.name || "", font, cap, h / 2 - edge - cap - up[0], 0.28 * cap, in1).parts,
          ...badgeRow(b.number || "", font, cap, -h / 2 + edge + down[1], 0.3 * cap, in2).parts,
        ],
      };
    }
    // (the name follows a circle close to the oval's own curve: tighter, and its feet run together)
    const p = Math.max(A.width * 0.5, B.width * 0.8, cap * 1.5),
      q = 0.62 * cap,
      sit = 0.2 * cap,
      R = Math.max(((p * p) / q) * 0.92, 2.2 * cap);
    return {
      shapes: [ovalShape(p, q)],
      parts: [
        ...badgeRow(
          b.name || "",
          font,
          cap,
          q + sit + down[0],
          0.3 * cap,
          { cut: false, legs: DOWN, open: 90, tie: 90 },
          R
        ).parts,
        ...badgeRow(b.number || "", font, cap, -q - sit - cap - up[1], 0.32 * cap, {
          cut: false,
          legs: UP,
          open: 270,
          tie: 270,
        }).parts,
      ],
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
