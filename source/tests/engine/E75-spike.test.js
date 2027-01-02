const UNB = require("../../engine/core.js"), { check } = require("../lib/check.js");
// shapes a spike goes under: [x, y] corners, mm, y down; points every 0.15 mm
const poly = (P) => { const x = [], y = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], k = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.15); for (let s = 0; s < k; s++) (x.push(p[0] + ((q[0] - p[0]) * s) / k), y.push(p[1] + ((q[1] - p[1]) * s) / k)); }); return [x, y]; };
const round = (r) => poly(Array.from({ length: 300 }, (_, i) => [20 + r * Math.cos((i * Math.PI) / 150), 20 + r * Math.sin((i * Math.PI) / 150)]));
const SHAPES = { circle: round(18), box: poly([[0, 0], [40, 0], [40, 25], [0, 25]]), "letter A": poly([[14, 0], [22, 0], [36, 30], [29, 30], [25, 21], [11, 21], [7, 30], [0, 30]]), "two legs": poly([[0, 0], [36, 0], [36, 20], [21, 20], [21, 6], [15, 6], [15, 20], [0, 20]]), heart: poly(Array.from({ length: 200 }, (_, i) => { const t = (i * Math.PI) / 100; return [20 + 1.2 * 16 * Math.sin(t) ** 3, 20 - 1.2 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; })) };
// the cells a line's bead covers under the piece, on a 0.07 mm grid
const G = 0.07;
function covered(r, bead, x0, y0, w, h) {
  const m = new Uint8Array(w * h), n = r.x.length;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, k = Math.max(1, Math.ceil(Math.hypot(r.x[j] - r.x[i], r.y[j] - r.y[i]) / (G / 2)));
    for (let s = 0; s < k; s++) { const c = Math.round((r.x[i] + ((r.x[j] - r.x[i]) * s) / k - x0) / G), d = Math.round((r.y[i] + ((r.y[j] - r.y[i]) * s) / k - y0) / G); if (c >= 0 && d >= 0 && c < w && d < h) m[d * w + c] = 1; } }
  const e = UNB.edt(m, w, h).dist, out = new Uint8Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = e[i] * G <= bead / 2 + G ? 1 : 0;
  return out;
}
module.exports = {
  id: "E75", title: "A spike under a piece: one line, the length asked, filled, and nothing overhanging",
  guards: "source/engine/23-spike.js",
  why: "Nicolaas, 1 January 2027: a 30 mm chocolate spike to stand a piece in a cupcake, in two kinds (walls straight up; walls sloped to a sharp point), \"mostly solid - filled - to try and make it as strong as possible\". The printer can't stop or cross its line, and chocolate can't bridge, so the spike has to be part of the one line and every layer has to sit on the one below.",
  how: "Puts both kinds of spike under five shapes (round, flat, a letter A, two legs with a gap in the middle, a heart's point) with the 18G, 16G and 14G needles, and looks at every 0.3 mm layer: crossings, how far the tip is below the piece, how much of the spike's inside the beads cover, and whether any of a layer's spike lies outside the layer below's. Then spikes two lines wide, a hollow spike, an open line, a layer above the spike, and one too far off to be joined. And with the flare off, under the shapes with a flat and a letter N.",
  pass: "Every layer is joined, with no crossings; the first layer's tip is the length asked within 0.1 mm, and a sharpened one's moves back layer by layer while a straight one's stays; the beads cover at least 92% of the first layer's spike and 82% of every layer's (the short last ones have the most joins); no layer reaches more than 0.45 mm past the outline of the one below (the round ends of the rows that fill the point leave notches that deep in its edge; the bead above rests on both sides of one), and over a gap inside it no more than 0.8 of a bead from its edge; two lines wide joins on every layer too (but for the heart with the 14G: its point is too narrow to hold 1.54 mm lines, and the app says so); with the flare off it is never wider than asked, stays under the piece and stands on a flat; rooted, every layer has the piece's walls and the fill running through the joint, no wider outside; hollow has one ring; an open line stays open with its ends where they were; a layer above the spike is the line untouched.",
  async run() {
    const bad = [], n = { layers: 0, cross: 0 }; let first = 1, least = 1, over = 0, off = 0, moved = 0, span = 0, still = 0, ms = 0;
    for (const bead of [0.84, 1.19, 1.54]) for (const [name, [x, y]] of Object.entries(SHAPES)) for (const kind of UNB.SPIKE_KINDS) {
      const o = { ...UNB.spikeDefaults(), kind, bead, spacing: bead, long: 30, thick: 6 }, place = UNB.spikePlace(x, y, true, UNB.spikeWidth(o.wide, bead), 0);
      const x0 = place.x - 8, y0 = place.bottom + bead, w = Math.ceil(16 / G), h = Math.ceil(33 / G);
      let below = null, tip0 = null, tip = null;
      for (let up = 0; up < 5.99; up += kind === "sharp" ? 0.3 : 3) {
        const t = Date.now(), r = UNB.spike(x, y, true, { ...o, up, place }); ms = Math.max(ms, Date.now() - t); n.layers++;
        if (!r.ok || r.dropped > 1) { bad.push(`${name} ${kind} ${bead} at ${up.toFixed(1)}: ${r.why || r.dropped + " rings dropped"}`); if (!r.ok) continue; }
        n.cross += UNB.findCrossings(r.x, r.y, true).length;
        tip = Math.max(...Array.from(r.y)) - place.bottom; if (tip0 == null) { tip0 = tip; off = Math.max(off, Math.abs(tip - 30)); }
        const c = covered(r, bead, x0, y0, w, h); const out = new Uint8Array(w * h); let all = 0, on = 0, past = 0;
        for (let row = 0; row < h; row++) { let a = -1, b = -1; for (let i = 0; i < w; i++) if (c[row * w + i]) { if (a < 0) a = i; b = i; } if (a >= 0) for (let i = a; i <= b; i++) { all++; on += c[row * w + i]; out[row * w + i] = 1; } }
        const share = on / all; if (up === 0) first = Math.min(first, share); least = Math.min(least, share);
        if (below) { const e = UNB.edt(below.out, w, h).dist, e2 = UNB.edt(below.c, w, h).dist; for (let i = 0; i < c.length; i++) if (c[i]) ((past = Math.max(past, e[i] * G)), (span = Math.max(span, (e2[i] * G) / bead))); over = Math.max(over, past); }
        below = { c, out };
      }
      if (kind === "sharp") moved = Math.max(moved, tip0 - tip - 18 * 0.95 > -0.3 ? 1 : 0); else still = Math.max(still, Math.abs(tip0 - tip));
    }
    const [bx, by] = SHAPES.box, d = { ...UNB.spikeDefaults(), bead: 0.84, spacing: 0.84, up: 0 };
    const hollow = UNB.spike(bx, by, true, { ...d, solid: false }), above = UNB.spike(bx, by, true, { ...d, up: 6 }), ends = UNB.spike(bx, by, false, d);
    const left = UNB.spike(bx, by, true, { ...d, shift: -10 }), pl = UNB.spikePlace(bx, by, true, 6, 0);
    // flare off: one width to the top, off the flat (Nicolaas, 2 January 2027: "come from just the flat part of the N", cleaner and narrower)
    const V = poly([[0, 0], [6, 0], [20, 22], [20, 0], [26, 0], [26, 30], [22.6, 30], [6, 6], [6, 30], [0, 30]]), plain = { bad: 0, cross: 0, wide: 0, high: 0, flat: 0 };
    for (const bead of [0.84, 1.19]) for (const kind of UNB.SPIKE_KINDS) for (const [name, [x, y]] of Object.entries({ ...SHAPES, N: V })) {
      if (name === "circle" || name === "heart") continue; // (no flat underneath)
      const o = { ...UNB.spikeDefaults(), kind, bead, spacing: bead, wide: 4 * bead, flare: false }, place = UNB.spikePlace(x, y, true, 4 * bead, 0, true); let low = Infinity;
      for (let i = 0; i < x.length; i++) if (Math.abs(x[i] - place.x) < 0.2) low = Math.min(low, place.bottom - y[i]);
      plain.flat = Math.max(plain.flat, low);
      for (let up = 0; up < 5.99; up += 0.6) { const r = UNB.spike(x, y, true, { ...o, up, place }); if (!r.ok) { plain.bad++; continue; } plain.cross += UNB.findCrossings(r.x, r.y, true).length;
        for (const p of r.outline) ((plain.wide = Math.max(plain.wide, 2 * Math.abs(p[0] - place.x) + bead - r.width)), (plain.high = Math.max(plain.high, place.bottom - p[1]))); } }
    // rooted (2 January 2027: "reinforce the attachment while keeping it narrow"): the piece's walls run on into the spike
    const root = { not: 0, cross: 0, few: 99, out: 0, over: 0, lost: 0 };
    for (const bead of [0.84, 1.19]) for (const kind of UNB.SPIKE_KINDS) for (const wide of [2, 4, 6]) for (const deep of [0, 6]) for (const [name, [x, y]] of Object.entries({ box: SHAPES.box, "two legs": SHAPES["two legs"], A: SHAPES["letter A"], N: V })) {
      const o = { ...UNB.spikeDefaults(), kind, bead, spacing: bead, wide: wide * bead, flare: false, root: deep }, place = UNB.spikePlace(x, y, true, wide * bead, 0, true); let below = null;
      const x0 = place.x - 12, y0 = place.bottom - 9, w = Math.ceil(24 / G), h = Math.ceil(42 / G);
      for (let up = 0; up < 5.99; up += 0.6) { const r = UNB.spike(x, y, true, { ...o, up, place }); if (!r.ok || !r.rooted) { root.not++; bad.push(`rooted ${name} ${wide} ${bead} ${kind} ${up.toFixed(1)}`); continue; } root.lost = Math.max(root.lost, r.dropped); root.cross += UNB.findCrossings(r.x, r.y, true).length;
        let c = 0; const J = place.bottom + bead / 2; for (let i = 0; i < r.y.length; i++) { const j = (i + 1) % r.y.length; if (r.y[i] < J !== r.y[j] < J) c++; if (r.y[i] > place.bottom + bead) root.out = Math.max(root.out, 2 * Math.abs(r.x[i] - place.x) + bead - r.width); } root.few = Math.min(root.few, c - (wide > 2 && deep ? 2 : 0));
        if (!deep) for (let i = 0; i < r.x.length; i++) if (Math.abs(r.x[i] - place.x) < r.width / 2 - 1.5 * bead && r.y[i] < place.bottom - 0.1 && r.y[i] > place.bottom - 2 * bead) root.up = (root.up || 0) + 1;
        const m = covered(r, bead, x0, y0, w, h); if (below) { const e = UNB.edt(below, w, h).dist; for (let i = 0; i < m.length; i++) if (m[i]) root.over = Math.max(root.over, (e[i] * G) / bead); } below = m; } }
    // and with no fill at all: the piece's line, down round the spike and back up
    const plainLine = { bad: 0, cross: 0, rings: 0 };
    for (const bead of [0.84, 1.19]) for (const kind of UNB.SPIKE_KINDS) for (const wide of [2, 4, 6]) for (let up = 0; up < 5.99; up += 0.6) {
      const r = UNB.spike(...V, true, { ...UNB.spikeDefaults(), kind, bead, spacing: bead, wide: wide * bead, flare: false, solid: false, up });
      if (!r.ok || !r.rooted) { plainLine.bad++; continue; } plainLine.cross += UNB.findCrossings(r.x, r.y, true).length; plainLine.rings = Math.max(plainLine.rings, r.rings); }
    const noInside = UNB.spike(bx, by, false, { ...d, flare: false, root: 6 });
    return { checks: [
      check("layers looked at", n.layers, ">=", 300),
      check("layers that couldn't be joined, or lost more than one ring", bad.length, "==", 0),
      check("crossings", n.cross, "==", 0),
      check("first layer's tip, off the 30 mm asked (mm)", off, "<=", 0.1),
      check("sharpened: the point moves back up the layers", moved, "==", 1),
      check("straight: the tip stays (mm moved)", still, "<=", 0.001),
      check("first layer: share of the spike's inside covered", first, ">=", 0.92),
      check("every layer: share covered", least, ">=", 0.82),
      check("a layer past the one below's outline (mm)", over, "<=", 0.45),
      check("over a gap inside the layer below, at the farthest (beads from it)", span, "<=", 0.8),
      ...[0.84, 1.19, 1.54].flatMap((bead) => UNB.SPIKE_KINDS.map((kind) => { let ok = 0, all = 0, x2 = 0, w2 = 0; for (const [x, y] of Object.entries(SHAPES).filter(([k]) => k !== "heart" || bead < 1.5).map((e) => e[1])) { const o = { ...UNB.spikeDefaults(), kind, bead, spacing: bead, wide: 1.5 }, place = UNB.spikePlace(x, y, true, 2 * bead, 0); for (let up = 0; up < 5.99; up += 0.6) { const r = UNB.spike(x, y, true, { ...o, up, place }); all++; ok += r.ok; if (r.ok) { x2 += UNB.findCrossings(r.x, r.y, true).length; w2 = Math.max(w2, r.width / bead); } } } return check(`two lines wide, ${kind}, ${bead} mm: layers not joined, crossings, lines`, [all - ok, x2, Math.round(w2)].join(), "==", "0,0,2"); })),
      check("no flare: layers not joined, crossings", [plain.bad, plain.cross].join(), "==", "0,0"),
      check("no flare: wider than asked anywhere (mm)", plain.wide, "<=", 0.15),
      check("no flare: reaches above the piece's lowest point (mm)", plain.high, "<=", 0),
      check("no flare: what's over its middle, above the lowest point (mm)", plain.flat, "<=", 0.3),
      check("rooted: layers not rooted, crossings, rings lost", [root.not, root.cross, root.lost].join(), "==", "0,0,0"),
      check("rooted: strands through the joint (two walls; four with a fill, less two)", root.few, ">=", 2),
      check("fill stopping at the flat: points of it above the flat", root.up || 0, "==", 0),
      check("rooted: wider than asked below the piece (mm)", root.out, "<=", 0.1),
      check("rooted: over a gap in the layer below, at the farthest (beads)", root.over, "<=", 0.8),
      check("no flare, no fill: layers not joined, crossings, rings", [plainLine.bad, plainLine.cross, plainLine.rings].join(), "==", "0,0,1"),
      check("rooted, an open line: hung under it instead", +(noInside.ok && !noInside.rooted), "==", 1),
      check("hollow: rings", hollow.rings, "==", 1),
      check("above the spike: the line untouched", +(above.ok && above.x === bx), "==", 1),
      check("an open line: its ends stay", Math.hypot(ends.x[0] - bx[0], ends.y[0] - by[0]) + Math.hypot(ends.x.at(-1) - bx.at(-1), ends.y.at(-1) - by.at(-1)), "<=", 1e-9),
      check("left 10 mm (mm from the middle)", left.place.x - pl.x, "<=", -9.5),
    ], notes: `${n.layers} layers; the slowest ${ms} ms${bad.length ? "  \n" + bad.slice(0, 8).join("  \n") : ""}` };
  },
};
