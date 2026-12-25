/* Unbroken · engine · 21-fit.js
   20. Fitting a design to the needle — a plain design (closed shapes, and parts drawn as thin lines: a letter, a leaf)
   → one closed line that never crosses itself, for a line this wide. It knows nothing of badges or letters, and nothing
   in the design knows the needle, so any module that draws can use it (a badge: 22-badge.js).
   One part of the engine (no DOM), loaded after 20-morph.js; core.js lists every part and what's in it. */
(function (root) {
  "use strict";
  const UNB = root.UNB;
  const { label4, resampleLoop } = UNB._u;

  /* UNB.fitDesign(design, opt)
     design: { shapes: [[[x, y] …]]     closed outlines, joined into one solid (mm, y up; may be empty)
               parts: [{ name, group,   thin lines, mm: one thing to be read. The same group: pieces of one letter (an
                                        accent), which may sit closer than two letters may
                         lines: [[[x, y] …] …],
                         cut: true (let into the shape) | false (standing on it),
                         legs: [degrees]   ways its join may go (none given: any),
                         tied: true        rather joined to a neighbour than to the shape (a hyphen),
                         row               parts that move together when they sit closer, so they stay a row,
                         from: degrees     the side of it the join would rather leave from (none given: its middle),
                         open: degrees     where its closed loops would rather be opened (or one for each, top down),
                         tie: degrees }] } the end a join to a neighbour would rather be at
     opt: { w: line width, gap (between lines; 0.05 w at least), join: 0 Hidden, 1 Touching, 2 Strong; g: grid mm (a
            seventh of the spacing) }
     → { ok, line: [[x, y] …] mm, size: [w, h] as printed, lengthMM, closest (mm, the line to itself), notes: [{ code,
       part }] } codes: parts-touch, loop-closes, too-close (it prints, but reads badly); no-join, not-one-line (part of
       it is left out); nothing

     The piece is a solid whose outline is the printed line; one loop means the solid is in one piece with no holes, and
     so is what's round it. A part let into the shape belongs to what's round it, a part standing on it to the solid:
     the same problem twice, so one routine does both.
     The trials (24 December 2026): source/bench/fit/. */
  const toRadians = (a) => (a * Math.PI) / 180;
  // The closed outlines of a field where it crosses 0 (negative inside), as the engine's isoContours, for one field and
  // no labels: whole numbers for keys, and nothing made for the cells the line doesn't cross (nearly all of them)
  function fieldOutlines(F, W, H, x0, y0, g) {
    const next = new Map(), // an edge of the grid (2 q: along x, 2 q + 1: along y) → the two it's linked to
      link = (a, b) => {
        const A = next.get(a),
          B = next.get(b);
        if (A) A[1] = b;
        else next.set(a, [b, -1]);
        if (B) B[1] = a;
        else next.set(b, [a, -1]);
      };
    for (let y = 0; y < H - 1; y++)
      for (let q = y * W, e = q + W - 1; q < e; q++) {
        const a = F[q] <= 0 ? 1 : 0,
          b = F[q + 1] <= 0 ? 1 : 0,
          c = F[q + W + 1] <= 0 ? 1 : 0,
          f = F[q + W] <= 0 ? 1 : 0,
          n = a + b + c + f;
        if (n === 0 || n === 4) continue;
        const E = [];
        if (a !== b) E.push(2 * q);
        if (b !== c) E.push(2 * (q + 1) + 1);
        if (c !== f) E.push(2 * (q + W));
        if (f !== a) E.push(2 * q + 1);
        if (E.length === 2) link(E[0], E[1]);
        else if (a) {
          link(E[0], E[3]);
          link(E[1], E[2]);
        } // (a saddle: the inside corners kept apart)
        else {
          link(E[0], E[1]);
          link(E[2], E[3]);
        }
      }
    const loops = [],
      point = (k) => {
        const q = k >> 1,
          i = q % W,
          j = (q / W) | 0,
          z = k & 1 ? q + W : q + 1,
          t = F[q] / (F[q] - F[z]);
        return k & 1 ? [x0 + i * g, y0 + (j + t) * g] : [x0 + (i + t) * g, y0 + j * g];
      };
    const seen = new Set();
    for (const k0 of next.keys()) {
      if (seen.has(k0)) continue;
      const L = [];
      let was = -1,
        k = k0;
      do {
        seen.add(k);
        L.push(point(k));
        const n = next.get(k),
          to = n[0] === was ? n[1] : n[0];
        was = k;
        k = to;
      } while (k !== k0 && k >= 0 && !seen.has(k));
      if (k === k0 && L.length > 3) loops.push(L);
    }
    return loops;
  }
  function designPoints(lines, step) {
    const out = [];
    lines.forEach((L, k) => {
      const n = L.length,
        closed = Math.hypot(L[0][0] - L[n - 1][0], L[0][1] - L[n - 1][1]) < 1e-6;
      for (let i = 1; i < n; i++) {
        const [ax, ay] = L[i - 1],
          [bx, by] = L[i],
          l = Math.hypot(bx - ax, by - ay);
        if (l < 1e-9) continue;
        const m = Math.max(1, Math.ceil(l / step));
        for (let j = 0; j < m; j++)
          out.push({
            x: ax + ((bx - ax) * j) / m,
            y: ay + ((by - ay) * j) / m,
            tx: (bx - ax) / l,
            ty: (by - ay) / l,
            k,
            end: !closed && i === 1 && j === 0,
          });
        if (i === n - 1) out.push({ x: bx, y: by, tx: (bx - ax) / l, ty: (by - ay) / l, k, end: !closed });
      }
    });
    return out;
  }

  // (a gap that's just about a line wide can fall either side of the grid's cells, and a space be lost: tried again a
  // little finer and a little coarser before it's called a design that isn't one line)
  UNB.fitDesign = function (design, opt) {
    let first = null;
    for (const k of opt.g ? [1] : [1, 0.87, 1.13]) {
      const R = fitOnGrid(design, opt, k);
      if (!R.notes.some((n) => n.code === "not-one-line")) return R;
      first = first || R;
    }
    return first;
  };
  function fitOnGrid(design, opt, finer) {
    const o = Object.assign({ join: 0 }, opt),
      w = o.w,
      d = w + Math.max(o.gap || 0, 0.05 * w),
      g = o.g || (d / 7.35) * finer;
    const parts = design.parts.map((p) => Object.assign({}, p, { lines: p.lines.map((l) => l.map((q) => q.slice())) }));
    const notes = [];
    // ---- the grid
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const L of [...design.shapes, ...parts.flatMap((p) => p.lines)])
      for (const [x, y] of L) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
    const pad = (o.join >= 2 ? 7 : 3) * d; // (Strong: room for the band and what moves out with it)
    x0 -= pad;
    y0 -= pad;
    x1 += pad;
    y1 += pad;
    const W = Math.ceil((x1 - x0) / g) + 1,
      H = Math.ceil((y1 - y0) / g) + 1,
      N = W * H;
    const at = (F, x, y) => {
      const u = Math.max(0, Math.min(W - 1.001, (x - x0) / g)),
        v = Math.max(0, Math.min(H - 1.001, (y - y0) / g)),
        i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        q = j * W + i;
      return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + W] * (1 - a) + F[q + W + 1] * a) * b;
    };
    // the distance to some lines, exact within `reach` of them, FAR beyond: kept only for the window round the lines
    // (its corner in the grid's own cells, so windows line up; a part that moves takes its window with it: ox, oy)
    const FAR = 60;
    const stamp = (Q, W0, H0, X0, Y0, lines, reach) => {
      // (squared distances, into Q)
      for (const L of lines)
        for (let i = 1; i < L.length; i++) {
          const ax = L[i - 1][0] - X0,
            ay = L[i - 1][1] - Y0,
            bx = L[i][0] - X0,
            by = L[i][1] - Y0,
            vx = bx - ax,
            vy = by - ay,
            l2 = vx * vx + vy * vy || 1e-12,
            r2 = reach * reach,
            i0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach) / g)),
            i1 = Math.min(W0 - 1, Math.ceil((Math.max(ax, bx) + reach) / g)),
            j0 = Math.max(0, Math.floor((Math.min(ay, by) - reach) / g)),
            j1 = Math.min(H0 - 1, Math.ceil((Math.max(ay, by) + reach) / g));
          for (let j = j0; j <= j1; j++) {
            const py = j * g - ay;
            for (let c = i0, q = j * W0 + i0; c <= i1; c++, q++) {
              const px = c * g - ax;
              let t = (px * vx + py * vy) / l2;
              t = t < 0 ? 0 : t > 1 ? 1 : t;
              const ex = px - t * vx,
                ey = py - t * vy,
                e = ex * ex + ey * ey;
              if (e < Q[q] && e < r2) Q[q] = e;
            }
          }
        }
    };
    const field = (lines, reach) => {
      let a = 1e9,
        b = 1e9,
        c = -1e9,
        e = -1e9;
      for (const L of lines)
        for (const [x, y] of L) {
          a = Math.min(a, x);
          b = Math.min(b, y);
          c = Math.max(c, x);
          e = Math.max(e, y);
        }
      const i0 = Math.floor((a - reach - x0) / g) - 1,
        j0 = Math.floor((b - reach - y0) / g) - 1,
        i1 = Math.ceil((c + reach - x0) / g) + 1,
        j1 = Math.ceil((e + reach - y0) / g) + 1,
        w0 = i1 - i0 + 1,
        h0 = j1 - j0 + 1,
        D = new Float32Array(w0 * h0).fill(FAR * FAR),
        ox = x0 + i0 * g,
        oy = y0 + j0 * g;
      stamp(D, w0, h0, ox, oy, lines, reach);
      for (let q = 0; q < D.length; q++) D[q] = Math.sqrt(D[q]);
      return { D, w: w0, h: h0, ox, oy };
    };
    const of = (T, x, y) => {
      const u = (x - T.ox) / g,
        v = (y - T.oy) / g;
      if (u < 0 || v < 0 || u >= T.w - 1 || v >= T.h - 1) return FAR;
      const i = u | 0,
        j = v | 0,
        a = u - i,
        b = v - j,
        q = j * T.w + i,
        D = T.D;
      return (D[q] * (1 - a) + D[q + 1] * a) * (1 - b) + (D[q + T.w] * (1 - a) + D[q + T.w + 1] * a) * b;
    };
    // ---- the shape: signed distance, negative inside
    const S = new Float32Array(N).fill(FAR);
    for (const P of design.shapes) {
      const C = P.concat([P[0]]),
        D = new Float32Array(N).fill(FAR * FAR);
      stamp(D, W, H, x0, y0, [C], 9 * d); // (further from the edge than this, only which side matters)
      for (let j = 0; j < H; j++) {
        const y = y0 + j * g + 1e-7,
          xs = [];
        for (let i = 1; i < C.length; i++) {
          const [ax, ay] = C[i - 1],
            [bx, by] = C[i];
          if (ay > y !== by > y) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
        }
        xs.sort((a, b) => a - b);
        let n = 0;
        for (let c = 0; c < W; c++) {
          const x = x0 + c * g;
          while (n < xs.length && xs[n] < x) n++;
          const q = j * W + c,
            e = D[q] < FAR * FAR ? Math.sqrt(D[q]) : FAR,
            v = n % 2 ? -e : e;
          if (v < S[q]) S[q] = v;
        }
      }
    }
    const shape = design.shapes.length > 0;
    const partBox = (p) => {
      p.box = p.P.reduce(
        (b, q) => [Math.min(b[0], q.x), Math.min(b[1], q.y), Math.max(b[2], q.x), Math.max(b[3], q.y)],
        [1e9, 1e9, -1e9, -1e9]
      );
    };
    for (const p of parts) {
      p.T = field(p.lines, 2.8 * d);
      p.P = designPoints(p.lines, 0.3 * w);
      partBox(p);
    }
    const shift = (p, dx, dy) => {
      for (const L of p.lines)
        for (const q of L) {
          q[0] += dx;
          q[1] += dy;
        }
      for (const q of p.P) {
        q.x += dx;
        q.y += dy;
      }
      p.T.ox += dx;
      p.T.oy += dy;
      partBox(p);
    };
    const apart = (p, r) =>
      Math.hypot(
        Math.max(0, p.box[0] - r.box[2], r.box[0] - p.box[2]),
        Math.max(0, p.box[1] - r.box[3], r.box[1] - p.box[3])
      );
    // how far a point is from the body its part joins: the shape for one standing on it, the outside for one let in
    const toBody = (p, x, y) => (p.cut ? -at(S, x, y) : at(S, x, y));
    const along = (p, q, deg) => {
      // 0 at the part's end that way, 1 at the other
      const ux = Math.cos(toRadians(deg)),
        uy = Math.sin(toRadians(deg)),
        b = p.box,
        e = [
          [b[0], b[1]],
          [b[0], b[3]],
          [b[2], b[1]],
          [b[2], b[3]],
        ].map((c) => c[0] * ux + c[1] * uy),
        hi = Math.max(...e),
        lo = Math.min(...e);
      return (hi - (q.x * ux + q.y * uy)) / Math.max(1e-6, hi - lo);
    };
    const ANY = Array.from({ length: 24 }, (_, i) => i * 15);
    // ---- the joins: each part reaches the body, or a neighbour already joined to it, once
    const legTo = (p, target) => {
      let best = null;
      const others = parts.filter((r) => r !== p && r !== target && r.cut === p.cut),
        dirs = target ? ANY.filter((a) => a % 30 === 0) : p.legs || ANY;
      const max = target ? 9 * d : Math.max(16 * d, 2 * (p.box[3] - p.box[1])), // (a fine pen on a big design too)
        same = !!target && p.group != null && p.group === target.group, // (an accent and its own letter)
        way = dirs.map((a) => [Math.cos(toRadians(a)), Math.sin(toRadians(a))]);
      for (const q of p.P)
        for (const [ux, uy] of way) {
          let s = 0,
            ok = true,
            hit = false,
            x = q.x,
            y = q.y;
          while (s < max) {
            if (best && (target ? 1.4 * s + (same ? 0 : 2 * d) : s) > best.sc) {
              ok = false;
              break;
            } // (already longer than the best)
            const t = target ? of(target.T, x, y) : toBody(p, x, y);
            if (t <= (target ? 0.06 : 0.01)) {
              hit = true;
              break;
            }
            if (s > 0.6 * d && of(p.T, x, y) < Math.min(0.6 * s, 1.6 * d)) {
              ok = false;
              break;
            }
            if (target && shape && toBody(p, x, y) < 1.45 * d) {
              ok = false;
              break;
            }
            for (const r of others)
              if (of(r.T, x, y) < 1.95 * d) {
                ok = false;
                break;
              }
            if (!ok) break;
            s += Math.max(0.05, Math.min(0.25, t * 0.5));
            x = q.x + ux * s;
            y = q.y + uy * s;
          }
          if (!ok || !hit) continue;
          let sc = s;
          if (same) sc = 1.4 * s;
          else if (target) sc = 1.4 * s + 2 * d + (p.tie != null && !p.tied ? 6 * d * along(p, q, p.tie) : 0);
          else {
            // square to the edge it meets; and from a stroke's own end or corner rather than its middle
            const e = 0.3,
              nx = (at(S, x + e, y) - at(S, x - e, y)) / (2 * e),
              ny = (at(S, x, y + e) - at(S, x, y - e)) / (2 * e),
              c = Math.abs(nx * ux + ny * uy) / (Math.hypot(nx, ny) || 1);
            sc += 2.5 * d * (1 - c) + (p.tied ? 30 * d : 0);
            sc += p.from != null ? d * along(p, q, p.from) : 0.6 * d * Math.abs(along(p, q, dirs[0] + 90) - 0.5);
          }
          sc += 0.002 * (q.x - p.box[0]); // (two that cost the same, a U's arms: always the left one)
          if (!best || sc < best.sc) best = { sc, a: [q.x, q.y], b: [x, y], ux, uy, len: s, to: target || null, p };
        }
      return best;
    };
    const joinUp = () => {
      const legs = [],
        done = [];
      let todo = parts.slice();
      for (const p of parts) p.leg = null;
      if (!shape && todo.length) done.push(todo.shift());
      const direct = new Map(shape ? todo.map((p) => [p, legTo(p, null)]) : []);
      const ties = new Map();
      while (todo.length) {
        let best = null;
        for (const p of todo) {
          const c = [direct.get(p)],
            beat = Math.min(c[0] ? c[0].sc : 1e9, best ? best.sc : 1e9);
          for (const q of done) {
            if (q.cut !== p.cut) continue;
            const far = apart(p, q);
            if (far > 9 * d || 1.4 * far + (p.group != null && p.group === q.group ? 0 : 2 * d) >= beat) continue; // (can't be shorter than what there is)
            const k = parts.indexOf(p) * 1000 + parts.indexOf(q);
            if (!ties.has(k)) ties.set(k, legTo(p, q));
            c.push(ties.get(k));
          }
          for (const l of c) if (l && (!best || l.sc < best.sc)) best = l;
        }
        if (!best) {
          for (const p of todo) notes.push({ code: "no-join", part: p.name });
          break;
        }
        best.p.leg = best;
        legs.push(best);
        done.push(best.p);
        todo = todo.filter((p) => p !== best.p);
      }
      return legs;
    };
    let legs = joinUp();
    // ---- stronger: Touching, the parts sit closer, until their line touches the body's along the edge (1.5 d); Strong, a
    // band along the edge for them to stand on, so they stand two lines further off (3.5 d)
    const banded = shape && o.join >= 2;
    if (shape && o.join >= 1) {
      // (the shape grows round what's let into it, and what stands on it moves out with it)
      const inside = banded && parts.some((p) => p.cut);
      const went = new Map(); // (what's tied to a part goes with it: an accent with its letter; legs are in the order made)
      // (a row of parts goes as one, by what the closest of them has room for, so it stays a row)
      const roomOf = (p) => Math.min(p.leg.len, ...p.P.map((q) => toBody(p, q.x, q.y))) - 1.5 * d, // (its join: the field isn't kept that far)
        room = new Map();
      for (const l of legs)
        if (!l.to && !l.p.tied && l.p.row != null) room.set(l.p.row, Math.min(room.get(l.p.row) ?? 1e9, roomOf(l.p)));
      for (const l of legs) {
        if (l.to) {
          const v = went.get(l.to);
          if (v) shift(l.p, v[0], v[1]);
          went.set(l.p, v);
          continue;
        }
        if (l.p.tied) continue;
        let m = room.get(l.p.row) ?? roomOf(l.p);
        if (banded && !l.p.cut) m -= (inside ? 4 : 2) * d;
        if (Math.abs(m) <= 0.03) continue;
        went.set(l.p, [l.ux * m, l.uy * m]);
        shift(l.p, l.ux * m, l.uy * m);
      }
      if (inside) for (let q = 0; q < N; q++) S[q] -= 2 * d;
      notes.length = 0;
      legs = joinUp();
    }
    // ---- closed loops opened: a cut one line apart, so its two sides touch and it hardly shows
    const segD = (x, y, a, b) => {
      const vx = b[0] - a[0],
        vy = b[1] - a[1],
        t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1e-12)));
      return Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy);
    };
    const h = d / 2,
      // ---- a ball rolled in a field (depth(q) > 0: open), as big as the tightest turn the line can make: how far each
      // cell is from the nearest place its middle can be, mm. Over rho + slack, it can't reach: that's closed. (Its middle
      // can be wherever the field is deeper than the ball; worked out only from the edge of those, not over the grid; and
      // found only to a cell, so there's some slack: a stroke just d wide is never thinned.)
      rho = 0.4 * d,
      slack = 0.1 * d + 0.5 * g + 1e-3,
      ball = (() => {
        const reach = (rho + slack) / g + 1.5,
          R = Math.ceil(reach),
          at = [];
        for (let j = -R; j <= R; j++)
          for (let i = -R; i <= R; i++) if (Math.hypot(i, j) <= reach) at.push([i, j, Math.hypot(i, j) * g]);
        return { at, rim: R + 1, reach: reach * g };
      })(),
      roll = (depth, w0, h0) => {
        const B = new Float32Array(w0 * h0).fill(ball.reach),
          by = Int32Array.from(ball.at, (v) => v[1] * w0 + v[0]),
          e = Float32Array.from(ball.at, (v) => v[2]),
          m = ball.rim;
        const deep = new Uint8Array(w0 * h0);
        for (let q = 0; q < deep.length; q++) deep[q] = depth(q) > rho ? 1 : 0;
        for (let j = 0; j < h0; j++)
          for (let i = 0, q = j * w0; i < w0; i++, q++) {
            if (!deep[q]) continue;
            B[q] = 0;
            if (i < m || j < m || i >= w0 - m || j >= h0 - m) continue; // (the margin: open, and nothing near)
            if (deep[q - 1] && deep[q + 1] && deep[q - w0] && deep[q + w0]) continue;
            for (let k = 0; k < by.length; k++) if (e[k] < B[q + by[k]]) B[q + by[k]] = e[k];
          }
        return B;
      };
    for (const p of parts) {
      p.cuts = [];
      p.fill = [];
      const { D, w: pw, h: ph, ox, oy } = p.T,
        // (a space as the rounding below leaves it: one pinched in the middle is two, and each is opened)
        far = roll((q) => D[q] - h, pw, ph),
        L = label4(pw, ph, (q) => D[q] > h && far[q] <= rho + slack),
        out = L.lab[0],
        info = new Map();
      for (let q = 0; q < D.length; q++) {
        const l = L.lab[q];
        if (l < 0 || l === out) continue;
        const I = info.get(l) || { n: 0, sx: 0, sy: 0 };
        I.n++;
        I.sx += q % pw;
        I.sy += (q / pw) | 0;
        info.set(l, I);
      }
      // (too small to hold a line's width of air: it closes, and that's said)
      const any = label4(pw, ph, (q) => D[q] > h),
        size = new Map();
      for (let q = 0; q < D.length; q++) {
        const l = any.lab[q];
        if (l >= 0 && l !== any.lab[0]) size.set(l, (size.get(l) || 0) + (L.lab[q] >= 0 ? -1e9 : 1));
      }
      if ([...size.values()].some((n) => n * g * g > 0.3)) notes.push({ code: "loop-closes", part: p.name });
      const group = new Map([[out, out]]),
        find = (l) => {
          while (group.get(l) !== l) l = group.get(l);
          return l;
        };
      for (const l of info.keys()) group.set(l, l);
      p.lab = L.lab;
      const mine = legs.filter((l) => l.p === p || l.to === p);
      const labAt = (x, y) => L.lab[Math.round((y - oy) / g) * pw + Math.round((x - ox) / g)];
      for (let guard = 0; guard < 12; guard++) {
        const left = [...info.keys()].filter((l) => find(l) !== find(out));
        if (!left.length) break;
        let best = null;
        for (const q of p.P) {
          const nx = -q.ty,
            ny = q.tx,
            a = labAt(q.x + nx * d * 0.95, q.y + ny * d * 0.95),
            b = labAt(q.x - nx * d * 0.95, q.y - ny * d * 0.95);
          if (a == null || b == null || a < 0 || b < 0 || find(a) === find(b)) continue;
          // clear of the part's other strokes, and of its joins
          if (of(p.T, q.x + nx * d, q.y + ny * d) < 0.9 * d || of(p.T, q.x - nx * d, q.y - ny * d) < 0.9 * d) continue;
          let bend = 0;
          for (const s of [-1.3, -0.7, 0.7, 1.3])
            bend = Math.max(bend, of(p.T, q.x + s * d * q.tx, q.y + s * d * q.ty));
          if (bend > 0.8 * d) continue;
          let clash =
            of(p.T, q.x + nx * 1.8 * d, q.y + ny * 1.8 * d) < 1.6 * d ||
            of(p.T, q.x - nx * 1.8 * d, q.y - ny * 1.8 * d) < 1.6 * d
              ? 0.9
              : 0;
          for (const l of mine) if (segD(q.x, q.y, l.a, l.b) < 1.7 * d) clash = 1;
          if (find(a) !== find(out) && find(b) !== find(out)) continue; // (each loop straight to the outside)
          const inner = find(a) === find(out) ? b : a,
            I = info.get(inner) || info.get(b) || info.get(a),
            cx = ox + (I.sx / I.n) * g,
            cy = oy + (I.sy / I.n) * g,
            r = Math.hypot(q.x - cx, q.y - cy) || 1,
            rank = [...info.values()].filter((K) => K.sy / K.n > I.sy / I.n).length,
            open = Array.isArray(p.open) ? p.open[Math.min(rank, p.open.length - 1)] : p.open,
            up =
              open != null ? ((q.x - cx) * Math.cos(toRadians(open)) + (q.y - cy) * Math.sin(toRadians(open))) / r : 0;
          const sc = 0.002 * (q.x - p.box[0]) - up + 0.8 * (bend / d) + 6 * clash + 0.05 * r;
          if (!best || sc < best.sc) best = { sc, q, a, b };
        }
        if (!best) {
          for (const l of left) {
            p.fill.push(l);
            group.set(find(l), out);
          }
          notes.push({ code: "loop-closes", part: p.name });
          break;
        }
        group.set(
          find(best.a) === find(out) ? find(best.b) : find(best.a),
          find(best.a) === find(out) ? find(out) : find(best.b)
        );
        p.cuts.push(best.q);
      }
    }
    // ---- the band: from each part's join, out along the edge both ways and back, touching the edge, the feet and the
    // next join without joining them (a second join would split the loop). All the way round.
    const spurs = [];
    if (banded) {
      for (const l of legs) {
        if (l.to) continue;
        const p = l.p,
          near = (x, y) => {
            let m = 99;
            for (const r of parts) if (r.cut === p.cut) m = Math.min(m, of(r.T, x, y));
            for (const k of legs) if (k !== l && k.p.cut === p.cut) m = Math.min(m, segD(x, y, k.a, k.b));
            for (const s of spurs)
              if (s.leg !== l && s.cut === p.cut && x > s.box[0] && x < s.box[2] && y > s.box[1] && y < s.box[3])
                for (let i = 1; i < s.line.length; i++) m = Math.min(m, segD(x, y, s.line[i - 1], s.line[i]));
            return m;
          };
        const settle = (x, y) => {
          // onto the band's middle, 1.5 d off the edge
          for (let i = 0; i < 6; i++) {
            const e = 0.2,
              gx = (toBody(p, x + e, y) - toBody(p, x - e, y)) / (2 * e),
              gy = (toBody(p, x, y + e) - toBody(p, x, y - e)) / (2 * e),
              t = toBody(p, x, y) - 1.5 * d,
              n2 = gx * gx + gy * gy || 1;
            x -= (gx * t) / n2;
            y -= (gy * t) / n2;
          }
          return [x, y];
        };
        const o0 = settle(l.b[0] - l.ux * 1.5 * d, l.b[1] - l.uy * 1.5 * d);
        for (const s of [1, -1]) {
          let [x, y] = o0,
            tx = -l.uy * s,
            ty = l.ux * s,
            len = 0;
          const line = [[x, y]];
          while (len < 2000 * d) {
            const q = settle(x + tx * 0.15, y + ty * 0.15),
              e = Math.hypot(q[0] - x, q[1] - y) || 1;
            if (len > 0.3 && (near(q[0], q[1]) < 1.97 * d || (len > 6 * d && segD(q[0], q[1], l.a, l.b) < 1.97 * d)))
              break;
            tx = (q[0] - x) / e;
            ty = (q[1] - y) / e;
            [x, y] = q;
            len += e;
            line.push(q);
          }
          if (line.length > (1.2 * d) / 0.15) {
            // (every other point: the edge hardly turns in 0.3 mm)
            const thin = line.filter((_, i) => i % 2 === 0 || i === line.length - 1),
              X = thin.map((q) => q[0]),
              Y = thin.map((q) => q[1]);
            spurs.push({
              line: thin,
              leg: l,
              cut: p.cut,
              box: [Math.min(...X) - 3 * d, Math.min(...Y) - 3 * d, Math.max(...X) + 3 * d, Math.max(...Y) + 3 * d],
            });
          }
        }
      }
    }
    // ---- put together
    const F = S,
      near = 1.6 * d; // (past `near` a stroke changes nothing)
    const lay = (T, cut, ink) => {
      // a window's lines into the piece, as strokes d wide: added to it, or taken out
      const i0 = Math.max(0, Math.ceil((T.ox - x0) / g)),
        i1 = Math.min(W - 1, Math.floor((T.ox - x0) / g + T.w - 1)),
        j0 = Math.max(0, Math.ceil((T.oy - y0) / g)),
        j1 = Math.min(H - 1, Math.floor((T.oy - y0) / g + T.h - 1));
      for (let j = j0; j <= j1; j++)
        for (let c = i0, q = j * W + i0; c <= i1; c++, q++) {
          const x = x0 + c * g,
            y = y0 + j * g;
          let v = of(T, x, y) - h;
          if (v > near) continue;
          if (ink) v = ink(x, y, v);
          if (cut) {
            if (-v > F[q]) F[q] = -v;
          } else if (v < F[q]) F[q] = v;
        }
    };
    for (const cut of [false, true]) {
      // (each letter's own cuts are made in it before it's laid, so a join or a band over one stays whole)
      for (const p of parts) {
        if (!!p.cut !== cut) continue;
        const T = p.T,
          fill = p.fill.length ? new Set(p.fill) : null;
        lay(T, cut, (x, y, v) => {
          if (fill && fill.has(p.lab[Math.round((y - T.oy) / g) * T.w + Math.round((x - T.ox) / g)])) return -0.2;
          for (const c of p.cuts) {
            const dx = x - c.x,
              dy = y - c.y;
            if (dx * dx + dy * dy > 9 * d * d) continue;
            v = Math.max(v, -Math.max(Math.abs(dx * c.tx + dy * c.ty) - h, Math.abs(dy * c.tx - dx * c.ty) - 1.3 * d));
          }
          return v;
        });
      }
      for (const l of legs) {
        if (!!l.p.cut !== cut) continue;
        const e = l.to ? 0 : d;
        lay(field([[l.a, [l.b[0] + l.ux * e, l.b[1] + l.uy * e]]], near + h), cut);
      }
      // (a band goes round the whole piece: straight into the piece's own grid, no window)
      const mine = spurs.filter((b) => !!b.cut === cut);
      if (mine.length) {
        const Q = new Float32Array(N).fill(FAR * FAR);
        stamp(
          Q,
          W,
          H,
          x0,
          y0,
          mine.map((b) => b.line),
          near + h
        );
        for (let q = 0; q < N; q++) {
          if (Q[q] === FAR * FAR) continue;
          const v = Math.sqrt(Q[q]) - h;
          if (cut) {
            if (-v > F[q]) F[q] = -v;
          } else if (v < F[q]) F[q] = v;
        }
      }
    }
    // ---- sharp notches rounded (an M's, a W's): nowhere narrower than a turn the line can make, outside or in (both
    // from the line as it was: what one closes isn't thin to the other)
    const F0 = Float32Array.from(F);
    for (const side of [1, -1]) {
      const far = roll((q) => side * F0[q], W, H);
      for (let q = 0; q < N; q++) {
        const v = rho + slack - far[q],
          f = side * F0[q];
        if (v < 0 && f > v && f <= rho) F[q] = side * v;
      }
    }
    // ---- the outline
    let loops = fieldOutlines(F, W, H, x0, y0, g);
    const area = (L) => {
      let A = 0;
      for (let i = 0; i < L.length; i++) {
        const p = L[i],
          q = L[(i + 1) % L.length];
        A += p[0] * q[1] - q[0] * p[1];
      }
      return Math.abs(A / 2);
    };
    loops = loops
      .map((L) => [area(L), L])
      .filter((L) => L[0] > 0.15)
      .sort((a, b) => b[0] - a[0]);
    if (!loops.length) return { ok: false, notes: [{ code: "nothing" }] };
    if (loops.length > 1) notes.push({ code: "not-one-line", n: loops.length });
    let L = resampleLoop(loops[0][1], 0.1);
    const sig = (0.22 * d) / 0.1,
      K = Math.ceil(2.5 * sig),
      n = L.length,
      k = [];
    let sum = 0;
    for (let i = -K; i <= K; i++) sum += k[i + K] = Math.exp((-i * i) / (2 * sig * sig));
    const X = new Float64Array(n),
      Y = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      let x = 0,
        y = 0;
      for (let j = -K; j <= K; j++) {
        const p = L[(i + j + n) % n];
        x += k[j + K] * p[0];
        y += k[j + K] * p[1];
      }
      X[i] = x / sum;
      Y[i] = y / sum;
    }
    L = Array.from(X, (x, i) => [x, Y[i]]);
    // ---- the closest two stretches of the line come (from its own neighbour on, a turn and a half of the line away)
    const cw = Math.ceil((x1 - x0) / d) + 2,
      ch = Math.ceil((y1 - y0) / d) + 2,
      head = new Int32Array(cw * ch).fill(-1),
      next = new Int32Array(n),
      cellOf = (i) => Math.floor((Y[i] - y0) / d) * cw + Math.floor((X[i] - x0) / d);
    for (let i = 0; i < n; i++) {
      const c = cellOf(i);
      next[i] = head[c];
      head[c] = i;
    }
    let closest = 81,
      where = null,
      tight = 0;
    const skip = (2.4 * d) / 0.1,
      tooClose = 0.64 * w * w;
    for (let i = 0; i < n; i += 2) {
      let m = 81;
      const c = cellOf(i);
      for (let b = -cw; b <= cw; b += cw)
        for (let a = -1; a <= 1; a++)
          for (let j = head[c + a + b]; j >= 0; j = next[j]) {
            const e = Math.abs(i - j);
            if (Math.min(e, n - e) <= skip) continue;
            const dx = X[i] - X[j],
              dy = Y[i] - Y[j],
              v = dx * dx + dy * dy;
            if (v < m) m = v;
          }
      if (m < closest) {
        closest = m;
        where = L[i];
      }
      if (m < tooClose) tight += 2;
    }
    closest = Math.sqrt(closest);
    // ---- two parts so near that they'd print as one: under a quarter of a line of air between them
    parts.forEach((p, i) =>
      parts.slice(0, i).forEach((r) => {
        if (
          r.cut === p.cut &&
          (p.group == null || p.group !== r.group) &&
          apart(p, r) < 2.25 * d &&
          Math.min(...p.P.map((q) => of(r.T, q.x, q.y))) < 2.25 * d
        )
          notes.push({ code: "parts-touch", part: r.name + p.name });
      })
    );
    if (tight > 3) notes.push({ code: "too-close", mm: +closest.toFixed(2), at: where.map((v) => +v.toFixed(1)) });
    const xs = L.map((p) => p[0]),
      ys = L.map((p) => p[1]);
    return {
      ok: !notes.length,
      line: L,
      notes,
      w,
      d,
      closest,
      lengthMM: n * 0.1,
      size: [Math.max(...xs) - Math.min(...xs) + w, Math.max(...ys) - Math.min(...ys) + w],
    };
  }
  // The design at another size: everything of it, letters and shapes
  UNB.scaleDesign = (D, s) => ({
    shapes: D.shapes.map((P) => P.map(([x, y]) => [x * s, y * s])),
    parts: D.parts.map((p) => Object.assign({}, p, { lines: p.lines.map((l) => l.map(([x, y]) => [x * s, y * s])) })),
  });
  // The smallest the design can be with nothing to say against it: { scale (1: as drawn), size: [w, h] as printed }, or
  // null when nothing up to `max` is. Up in steps from `min` until it's fine, then back by halves to within 1%.
  UNB.fitSmallest = function (D, opt, min, max) {
    const at = (s) => UNB.fitDesign(UNB.scaleDesign(D, s), opt);
    let lo = min,
      hi = 0,
      R = null;
    for (let s = min; s <= max * 1.0001; s *= 1.08) {
      const r = at(s);
      // (and still fine a step up: a single lucky size isn't it)
      if (r.ok && at(s * 1.03).ok) {
        hi = s;
        R = r;
        break;
      }
      lo = s;
    }
    if (!R) return null;
    while (hi / lo > 1.01) {
      const s = Math.sqrt(lo * hi),
        r = at(s);
      if (r.ok) {
        hi = s;
        R = r;
      } else lo = s;
    }
    return { scale: hi, size: R.size };
  };
})(typeof window !== "undefined" ? window : globalThis);
