/* Unbroken · engine · 23-spike.js
   22. Spikes — a spike under a piece, to stand it up in a cupcake: printed flat with the piece, part of the one line.
   Every layer's spike is the region that layer's spike covers, filled with rings a bead apart (touching: solid), the
   rings joined into one loop and the loop joined into the piece's line where its top runs beside it. Two kinds:
     straight   the same pointed shape on every layer, its walls upright, like the rest of a print
     sharp      each layer's point starts a little further back than the one below, so the walls slope in to the point
                from above and from both sides; no layer reaches past the one under it, so nothing overhangs
   One part of the engine (no DOM), loaded after 22-badge.js; core.js lists every part and what's in it. */
(function (root) {
  "use strict";
  const UNB = root.UNB,
    { bbox, label4, labelBoxes, rasterPolyline, isoContours, resampleLoop } = UNB._u; // (00-util.js)

  UNB.SPIKE_KINDS = ["straight", "sharp"];
  // what a spike starts with: kind, long (mm, below the lowest point of the piece), wide (mm), thick (mm, at most the
  // print's own height), solid (rings all the way in; else its outline only), shift (mm sideways from where it goes
  // by itself), flare (its top widens and reaches up between the letters, to hold on to more of the piece; else it's as
  // wide as its shaft all the way, and comes straight off the nearest flat underneath)
  UNB.spikeDefaults = () => ({ kind: "sharp", long: 30, wide: 6, thick: 6, solid: true, shift: 0, flare: true });

  const POINT = 10, // mm: how long the point is, seen from above
    BACK = 18, // mm: sharp, how much further back the top layer's point starts than the bottom's (at most 0.6 × long)
    FLARE = 4, // mm: the top of the spike widens over this, by half its width (two lines wide: by 4.6 beads), to hold on to more of the piece
    CELL = 1, // grid cells: what stepping a ring in gains at the region's edge (the edge runs between cells), taken back
    FLAT = 0.3, // mm: how level a flat is (the trace rounds and waves a little)
    CLIMB = 4; // mm: how far up into a nook of the piece (between two letters) the top reaches past the first touch

  // The width a spike prints at: a whole number of pairs of beads, so its rings leave no gap down the middle. At
  // least one pair: two lines side by side.
  UNB.spikeWidth = (wide, bead) => 2 * bead * Math.max(1, Math.round(wide / (2 * bead)));

  // the lowest point (y down: the largest y) of the line in each column of x, 0.25 mm wide: { x0, step, low }
  function underside(x, y, closed) {
    const b = bbox(x, y),
      step = 0.25,
      m = Math.max(1, Math.ceil((b.x1 - b.x0) / step) + 1),
      low = new Float64Array(m).fill(-Infinity),
      n = x.length;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n,
        k = Math.max(1, Math.ceil(Math.hypot(x[j] - x[i], y[j] - y[i]) / (step / 2)));
      for (let s = 0; s <= k; s++) {
        const c = Math.round((x[i] + ((x[j] - x[i]) * s) / k - b.x0) / step),
          v = y[i] + ((y[j] - y[i]) * s) / k;
        if (v > low[c]) low[c] = v;
      }
    }
    return { x0: b.x0, step, low, b };
  }

  // the column for a spike on the flat of the piece's bottom nearest column c: a run of columns within FLAT of the
  // lowest point, 1 mm long or more; c itself where there's none
  function onFlat({ low, step, b }, c, wide) {
    let best = null;
    for (let i = 0; i < low.length; i++) {
      if (low[i] < b.y1 - FLAT) continue;
      const a = i;
      while (i + 1 < low.length && low[i + 1] >= b.y1 - FLAT) i++;
      if ((i - a) * step < 1) continue;
      const spare = Math.max(0, (i - a - wide / step) / 2), // (how far off its middle the spike still has flat all across)
        mid = (a + i) / 2,
        at = Math.max(mid - spare, Math.min(mid + spare, c));
      if (!best || Math.abs(at - c) < Math.abs(best - c)) best = at;
    }
    return best == null ? c : best;
  }

  // UNB.spikePlace(x, y, closed, wide, shift, flat): where the spike goes under a line (mm, y down): { x (its middle), bottom
  // (the piece's lowest point), touch (the lowest point of the piece over the spike) }. The middle of the piece, or
  // near it where more of the piece comes down to meet the spike, at most an eighth of the width or 5 mm away (further
  // off and the piece would lean); shift moves it from there, kept under the piece. flat: then onto the nearest flat of
  // the piece's bottom (the foot of an N), its middle, or as near it as a longer flat allows.
  UNB.spikePlace = function (x, y, closed, wide, shift, flat) {
    const U = underside(x, y, closed),
      { b, low, step } = U,
      half = Math.max(1, Math.round((0.75 * wide) / step)),
      m = low.length,
      mid = (m - 1) / 2,
      reach = Math.floor(Math.min(m / 8, 5 / step));
    const over = (c) => {
      let t = -Infinity,
        gap = 0,
        k = 0;
      for (let i = c - half; i <= c + half; i++, k++) {
        const v = i >= 0 && i < m ? low[i] : -Infinity;
        t = Math.max(t, v);
        gap += Math.min(8, b.y1 - v); // (how far short of the bottom each column is; one with nothing counts as 8 mm)
      }
      return { touch: t, cost: gap / k };
    };
    let best = null;
    for (let c = Math.ceil(mid - reach); c <= mid + reach; c++) {
      const o = over(c);
      if (o.touch === -Infinity) continue;
      const cost = Math.abs(c - mid) * step + o.cost;
      if (!best || cost < best.cost - 1e-9) best = { c, cost };
    }
    const c0 = best ? best.c : Math.round(mid),
      lim = Math.max(0, mid - half * 0.6),
      c = Math.max(mid - lim, Math.min(mid + lim, c0 + (shift || 0) / step)),
      on = flat ? onFlat(U, c, wide) : c,
      o = over(Math.round(on));
    return { x: b.x0 + on * step, bottom: b.y1, touch: o.touch === -Infinity ? b.y1 : o.touch };
  };

  // does this layer have spike? (up: how far this layer's bottom is above the plate, mm)
  UNB.spikeAt = (o, up) => up < o.thick - 1e-6;
  // how far back this layer's point starts (mm), and so which layers share a shape
  UNB.spikeBack = function (o, up) {
    if (o.kind !== "sharp" || !(o.thick > 0)) return 0;
    return (Math.min(BACK, 0.6 * o.long) * up) / o.thick;
  };

  // One layer's spike as a closed loop of [x, y] (mm), not yet joined to the line. place: UNB.spikePlace's (the same for
  // every layer, so they stack). o: the spike, bead (line width, mm), spacing (the line's own, mm), up (mm).
  function spikeLoop(x, y, closed, place, o) {
    const bead = o.bead,
      W = UNB.spikeWidth(o.wide, bead),
      half = (W - bead) / 2, // the outer ring's middle, from the spike's own middle
      tipHalf = bead / 2, // the narrowest two strands can run side by side
      tipY = place.bottom + bead / 2 + o.long - bead / 2 - UNB.spikeBack(o, o.up), // the outer ring's lowest point
      topY = place.bottom,
      roof = place.touch - (o.flare === false ? 0 : CLIMB), // (up into a nook at most this far)
      g = bead / 10,
      foot = o.flare === false ? 0 : W < 3 * bead ? 2.3 * bead : 0.25 * W, // (two lines wide, it has little to hold on by)
      wTop = half + foot,
      ox = place.x - wTop - 6 * g - bead,
      oy = roof - 6 * g - bead,
      w = Math.ceil((2 * (place.x - ox)) / g) + 1,
      h = Math.ceil((tipY + bead - oy) / g) + 6,
      N = w * h;
    // half its width s mm up from the tip: the point, then the shaft, then the flare up to the piece
    const halfAt = (Y) => {
      const s = tipY - Y;
      if (s < 0) return -1;
      const point = Math.min(half, tipHalf + ((half - tipHalf) * s) / POINT),
        up = Y >= topY ? Math.max(0, 1 - (Y - topY) / FLARE) : 1;
      return Math.max(0, point + (o.long > 2 * FLARE ? foot * up * up : 0));
    };
    // clear of the piece's line by its spacing (a bead at least): what's left under it is the spike
    const line = new Uint8Array(N),
      inBox = [],
      n = x.length,
      m = closed ? n : n - 1,
      X1 = ox + (w - 2) * g,
      Y1 = oy + (h - 2) * g;
    for (let i = 0; i < m; i++) {
      // (the part of the line over this box, in short steps)
      const j = (i + 1) % n,
        k = Math.max(1, Math.ceil(Math.hypot(x[j] - x[i], y[j] - y[i]) / (g / 2)));
      if (
        Math.max(x[i], x[j]) < ox ||
        Math.min(x[i], x[j]) > X1 ||
        Math.max(y[i], y[j]) < oy ||
        Math.min(y[i], y[j]) > Y1
      )
        continue;
      for (let s = 0; s <= k; s++) {
        const X = x[i] + ((x[j] - x[i]) * s) / k,
          Y = y[i] + ((y[j] - y[i]) * s) / k;
        if (X >= ox && X <= X1 && Y >= oy && Y <= Y1)
          inBox.push(Math.round((Y - oy) / g) * w + Math.round((X - ox) / g));
      }
    }
    if (!inBox.length) return { why: "nothing above it" };
    for (const q of inBox) line[q] = 1;
    const far = UNB.edt(line, w, h).dist,
      clear = Math.max(bead, Math.min(o.spacing || bead, 1.15 * bead)) / g, // (beads touch, so the two hold)
      region = new Uint8Array(N);
    for (let r = 0; r < h; r++) {
      const Y = oy + r * g,
        H = Y < roof ? -1 : halfAt(Y);
      for (let c = 0; c < w; c++)
        if (Math.abs(ox + c * g - place.x) <= H && far[r * w + c] >= clear) region[r * w + c] = 1;
    }
    // the part that holds the tip, with what's too narrow for two strands taken off (an opening by half a bead)
    const open = (R) => {
      const not = new Uint8Array(N);
      for (let i = 0; i < N; i++) not[i] = R[i] ? 0 : 1;
      const d = UNB.edt(not, w, h).dist,
        core = new Uint8Array(N),
        r = (0.47 * bead) / g;
      let any = false;
      for (let i = 0; i < N; i++) if (d[i] >= r) any = core[i] = 1;
      if (!any) return null;
      const e = UNB.edt(core, w, h).dist,
        f = new Float32Array(N); // (the opened region's edge at level 10)
      for (let i = 0; i < N; i++) f[i] = 10 + r - e[i];
      return f;
    };
    const midC = Math.round((place.x - ox) / g),
      seedR = Math.round((tipY - Math.min(POINT, 0.5 * o.long) - oy) / g);
    let F = open(region);
    if (!F) return { why: "too narrow" };
    {
      const L = label4(w, h, (q) => F[q] >= 10),
        id = L.lab[seedR * w + midC];
      if (id < 0) return { why: "too narrow" };
      for (let i = 0; i < N; i++) if (L.lab[i] !== id) F[i] = Math.min(F[i], 9);
    }
    const loops = []; // { p: [[x, y], …], ring }
    const step = bead / 8;
    for (let ring = 0; F && ring < 40; ring++) {
      const L = label4(w, h, (q) => F[q] >= 10),
        box = labelBoxes(L.lab, L.count, w, h);
      for (let id = 0; id < L.count; id++)
        for (const p of isoContours(F, L.lab, id, 10, w, h, box, ox, oy, g)) {
          const q = smoothRing(resampleLoop(p, step), 2);
          if (q.length * step > 3 * bead) loops.push({ p: q, ring });
        }
      if (!o.solid || !loops.length) break;
      const not = new Uint8Array(N);
      for (let i = 0; i < N; i++) not[i] = F[i] >= 10 ? 0 : 1;
      const d = UNB.edt(not, w, h).dist,
        inner = new Uint8Array(N);
      for (let i = 0; i < N; i++) inner[i] = d[i] >= bead / g + CELL ? 1 : 0;
      F = open(inner);
    }
    if (!loops.length) return { why: "too narrow" };
    if (o.solid)
      for (const L of loops) {
        const z = fillTip(L, loops, bead, place.x);
        if (z) ((L.p = z.p), (L.tip = z.at));
      }
    // the rings joined into one loop, outer to inner, each join away from the others
    let all = loops[0].p;
    // (and away from the middle of the top, where the whole joins the piece)
    const joins = [],
      door = [place.x, place.touch + clear * g],
      left = loops.slice(1);
    let dropped = 0;
    for (const L of left) {
      const not = [door, ...joins, ...loops.map((q) => q.tip).filter(Boolean)];
      // (three beads from every other join; closer where a short layer has no such place)
      const j = [3, 2, 1.3].reduce((got, apart) => got || joinLoops(all, L.p, bead, not, { apart }), null);
      if (j) {
        all = j.loop;
        joins.push(j.at);
      } else dropped++;
    }
    return { loop: all, outline: loops[0].p, joins, rings: loops.length - dropped, dropped };
  }

  // A ring's lower tip filled: where the point narrows, a ring's two sides stand more than a bead apart but too close for
  // the next ring, a hole up the middle of the point. The right side steps across it and back, in rows a bead apart.
  // L: { p (the loop), ring }; all: every ring's. Returns { p, at (the rows' middle: no join there) }, or null.
  function fillTip(L, all, bead, cx) {
    let P = L.p,
      t = 0;
    for (let i = 1; i < P.length; i++) if (P[i][1] > P[t][1]) t = i;
    if (Math.abs(P[t][0] - cx) > 1.5 * bead) return null; // (not the spike's own tip: a piece of ring up in a nook)
    P = [...P.slice(t), ...P.slice(0, t)];
    const n = P.length,
      q = Math.round(n / 12);
    if (P[q][0] < P[n - q][0]) P = [P[0], ...P.slice(1).reverse()]; // forwards: up the right side
    const top = Math.min(...P.map((p) => p[1])),
      tips = all.filter((R) => R.ring === L.ring + 1).map((R) => Math.max(...R.p.map((p) => p[1]))),
      end = (tips.length ? Math.max(...tips) : top) + 0.95 * bead,
      // the side's x at a height, from the tip up: right (dir 1) or left (−1), and the point after it
      side = (Y, dir) => {
        for (let i = 1; i < n / 2; i++) {
          const a = P[(dir * (i - 1) + n) % n],
            b = P[(dir * i + n) % n];
          if (b[1] <= Y && a[1] > Y) return { x: a[0] + ((b[0] - a[0]) * (a[1] - Y)) / (a[1] - b[1]), i };
        }
        return null;
      };
    const out = [P[0]],
      rows = [];
    let from = 1,
      Y = P[0][1] - 0.5 * bead;
    const line = (a, b) => {
      const k = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (bead / 8)));
      for (let s = 1; s <= k; s++) out.push([a[0] + ((b[0] - a[0]) * s) / k, a[1] + ((b[1] - a[1]) * s) / k]);
    };
    for (; Y - bead >= end;) {
      const r1 = side(Y, 1),
        l1 = side(Y, -1),
        r2 = side(Y - bead, 1),
        l2 = side(Y - bead, -1);
      if (!r1 || !l1 || !r2 || !l2) break;
      if (r1.x - l1.x < 1.5 * bead || r2.x - l2.x < 1.5 * bead) {
        Y -= bead / 8;
        continue;
      }
      // (clear of the rest of the ring: its top edge may hang down between its sides, round a heart's point)
      const x0 = Math.min(l1.x, l2.x) + 0.8 * bead,
        x1 = Math.max(r1.x, r2.x);
      if (P.slice(r2.i + 8, n - l2.i - 8).some((p) => p[0] > x0 && p[0] < x1 && p[1] > Y - 1.9 * bead)) break;
      for (let i = from; i < r1.i; i++) out.push(P[i]);
      const at = out[out.length - 1],
        A = [r1.x, Y],
        B = [l1.x + bead, Y],
        C = [Math.max(l2.x, l1.x) + bead, Y - bead],
        D = [r2.x, Y - bead];
      line(at, A);
      line(A, B);
      line(B, C);
      line(C, D);
      from = r2.i;
      rows.push((A[0] + B[0]) / 2, Y - bead / 2);
      Y -= 2 * bead;
    }
    if (!rows.length) return null;
    for (let i = from; i < n; i++) out.push(P[i]);
    const m = rows.length;
    return { p: out, at: [rows[2 * (m >> 2)], rows[2 * (m >> 2) + 1]] };
  }

  // a loop of evenly spaced points, each moved to the middle of its neighbours' (the grid's small steps taken out)
  function smoothRing(P, times) {
    for (let t = 0; t < times; t++)
      P = P.map((p, i) => {
        const a = P[(i - 1 + P.length) % P.length],
          b = P[(i + 1) % P.length];
        return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4];
      });
    return P;
  }

  // the direction of a run of points round i (k points either side), a unit vector
  function heading(P, i, k, closed) {
    const n = P.length,
      at = (j) => (closed ? P[((j % n) + n) % n] : P[Math.max(0, Math.min(n - 1, j))]),
      a = at(i - k),
      b = at(i + k),
      l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  }

  // Loop C joined into line P (closed or not) where the two run side by side about a bead apart: both cut open a bead
  // wide and linked by two short strands. closed: P is a loop (else its two ends are left alone). near: [x, y] to stay
  // close to (else the closest pair). beside: how nearly
  // parallel the two run there (the cosine, 0.94). apart: beads from every avoid
  // point (3). Returns { loop, at } or null.
  function joinLoops(P, C, bead, avoid, o) {
    const q = o || {},
      closed = q.closed !== false,
      reach = (q.reach || 1.35) * bead,
      G = UNB._u.cellGrid(reach),
      n = P.length,
      m = C.length;
    P.forEach((p, i) => G.add(p[0], p[1], i));
    const beside = [];
    for (let j = 0; j < m; j++) {
      const c = C[j];
      if (avoid.some((a) => Math.hypot(a[0] - c[0], a[1] - c[1]) < (q.apart || 3) * bead)) continue;
      let bi = -1,
        bd = reach;
      G.near(c[0], c[1], (i) => {
        const d = Math.hypot(P[i][0] - c[0], P[i][1] - c[1]);
        if (d < bd) ((bd = d), (bi = i));
      });
      if (bi >= 0) beside.push({ i: bi, j, d: bd, s: q.near ? Math.hypot(c[0] - q.near[0], c[1] - q.near[1]) : 0 });
    }
    beside.sort((a, b) => a.s + 2 * a.d - b.s - 2 * b.d);
    // along P from i: the point a bead (width) further on
    const walk = (Q, i, width, loop) => {
      let s = 0,
        k = i;
      for (let t = 0; t < Q.length; t++) {
        const nx = k + 1;
        if (!loop && nx >= Q.length) return -1;
        const a = Q[k % Q.length],
          b = Q[nx % Q.length];
        s += Math.hypot(b[0] - a[0], b[1] - a[1]);
        k = nx;
        if (s >= width) return k;
      }
      return -1;
    };
    for (const { i, j } of beside) {
      const a = heading(P, i, 3, closed),
        b = heading(C, j, 3, true),
        dot = a[0] * b[0] + a[1] * b[1];
      if (Math.abs(dot) < (q.beside || 0.94)) continue; // not side by side
      // C taken the way that runs against P, so the two links don't cross
      const D = dot > 0 ? C.slice().reverse() : C,
        jd = dot > 0 ? m - 1 - j : j,
        i1 = walk(P, i, bead, closed);
      if (i1 < 0 || (closed && i1 >= n)) continue; // (P's own start stays where it is)
      const e = P[i1];
      // where C comes alongside P's far side of the cut: C runs back towards it
      let j0 = -1,
        jb = 1.5 * bead;
      for (let t = -3; t <= Math.ceil((2.5 * bead) / (bead / 8)); t++) {
        const k = (((jd - t) % m) + m) % m,
          d = Math.hypot(D[k][0] - e[0], D[k][1] - e[1]);
        if (d < jb) ((jb = d), (j0 = k));
      }
      if (j0 < 0) continue;
      const span = (((jd - j0) % m) + m) % m; // the stretch of C taken out
      if (span < 3 || span > 3 * 8) continue;
      // P up to i, over to C just past the cut, all the way round C, back to P
      const out = P.slice(0, i + 1);
      for (let t = 0; t <= m - span; t++) out.push(D[(jd + t) % m]);
      for (let k = i1; k < n; k++) out.push(P[k]);
      return { loop: out, at: C[j] };
    }
    return null;
  }

  // UNB.spike(x, y, closed, o): a layer's line with its spike in it. x, y: the line, mm, y down (towards the spike's
  // tip). o: the spike (UNB.spikeDefaults) and bead (line width, mm), spacing (the line's own, mm), up (how far this
  // layer's bottom is above the plate, mm), place (UNB.spikePlace, found once on one layer's line and used for all).
  // Returns { x, y, place, width (as printed), rings, ok, why, dropped, outline }: the line as it was when the layer is above
  // the spike, or when there's no way to join it (ok: false, and why).
  UNB.spike = function (x, y, closed, o) {
    const W = UNB.spikeWidth(o.wide, o.bead),
      place = o.place || UNB.spikePlace(x, y, closed, W, o.shift, o.flare === false),
      same = (why) => ({ x, y, place, width: W, rings: 0, ok: !why, why: why || null, dropped: 0 });
    if (!UNB.spikeAt(o, o.up || 0)) return same();
    const S = spikeLoop(x, y, closed, place, { ...o, up: o.up || 0 });
    if (!S.loop) return same(S.why);
    // the line in short steps over the spike, so it can be cut where the two run side by side
    const P = [],
      n = x.length,
      reach = W + 4 * o.bead,
      fine = o.bead / 8;
    for (let i = 0; i < n; i++) {
      P.push([x[i], y[i]]);
      if (!closed && i === n - 1) break;
      const j = (i + 1) % n,
        L = Math.hypot(x[j] - x[i], y[j] - y[i]),
        by =
          Math.min(Math.abs(x[i] - place.x), Math.abs(x[j] - place.x)) < reach ||
          (x[i] - place.x) * (x[j] - place.x) < 0;
      if (by && L > fine) {
        const k = Math.ceil(L / fine);
        for (let s = 1; s < k; s++) P.push([x[i] + ((x[j] - x[i]) * s) / k, y[i] + ((y[j] - y[i]) * s) / k]);
      }
    }
    // (away from the rings' joins, then nearer them, and last, on a sharp corner of the piece, not quite side by side)
    const near = [place.x, place.touch],
      J = [[3], [2], [1.3], [1e-9], [1e-9, 0.7]].reduce(
        (got, [apart, beside]) => got || joinLoops(P, S.loop, o.bead, S.joins, { closed, near, apart, beside }),
        null
      );
    if (!J) return same("nowhere to join");
    return {
      x: Float64Array.from(J.loop, (p) => p[0]),
      y: Float64Array.from(J.loop, (p) => p[1]),
      place,
      width: W,
      rings: S.rings,
      ok: true,
      why: null,
      dropped: S.dropped,
      outline: S.outline, // (its outer ring, before it's joined: for a drawing of it)
    };
  };
})(typeof window !== "undefined" ? window : globalThis);
