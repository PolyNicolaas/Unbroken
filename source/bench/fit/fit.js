/* The shared step (trial): a plain design made into one closed line that fits the needle. It knows nothing of badges or
   letters, and nothing in the design knows the needle.

   design: { shapes: [[[x, y] …]]     closed outlines, joined into one solid (mm, y up; may be empty)
             parts: [{ name, lines: [[[x, y] …] …],   thin lines, mm: one thing to be read (a letter, a leaf)
                       cut: true (let into the shape) | false (standing on it),
                       legs: [degrees]   ways its join may go (none given: any),
                       open: degrees     where its closed loops would rather be opened (or one for each, top down),
                       tie: degrees }] } the end a join to a neighbour would rather be at
   opt: { w: line width, gap (0.05 w), join: 0 Hidden … 1 Strong, g: grid mm }

   The piece is a solid whose outline is the printed line; one loop means the solid is in one piece with no holes, and
   so is what's round it. A part let into the shape belongs to what's round it, a part standing on it to the solid:
   the same problem twice, so one routine does both. */
const UNB = require("../../engine/core.js");
const { label4, isoContours, resampleLoop } = UNB._u;

const rad = (a) => (a * Math.PI) / 180;
function pts(lines, step) {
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
        out.push({ x: ax + ((bx - ax) * j) / m, y: ay + ((by - ay) * j) / m, tx: (bx - ax) / l, ty: (by - ay) / l, k,
          end: !closed && i === 1 && j === 0 });
      if (i === n - 1) out.push({ x: bx, y: by, tx: (bx - ax) / l, ty: (by - ay) / l, k, end: !closed });
    }
  });
  return out;
}

function fitDesign(design, opt) {
  const o = Object.assign({ join: 0 }, opt),
    w = o.w,
    d = w + (o.gap != null ? o.gap : 0.05 * w),
    g = o.g || 0.12;
  const parts = design.parts.map((p) => Object.assign({}, p, { lines: p.lines.map((l) => l.map((q) => q.slice())) }));
  const notes = [];
  // ---- the grid
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const L of [...design.shapes, ...parts.flatMap((p) => p.lines)])
    for (const [x, y] of L) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
  const pad = 7 * d;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  const W = Math.ceil((x1 - x0) / g) + 1, H = Math.ceil((y1 - y0) / g) + 1, N = W * H;
  const at = (F, x, y) => {
    const u = Math.max(0, Math.min(W - 1.001, (x - x0) / g)), v = Math.max(0, Math.min(H - 1.001, (y - y0) / g)),
      i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * W + i;
    return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + W] * (1 - a) + F[q + W + 1] * a) * b;
  };
  // the distance to some lines, exact within `reach` of them, FAR beyond
  const FAR = 60;
  const dist = (lines, reach = 1e9) => {
    const F = new Float32Array(N).fill(FAR);
    for (const L of lines)
      for (let i = 1; i < L.length; i++) {
        const [ax, ay] = L[i - 1], [bx, by] = L[i], vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1e-12,
          i0 = Math.max(0, Math.floor((Math.min(ax, bx) - reach - x0) / g)),
          i1 = Math.min(W - 1, Math.ceil((Math.max(ax, bx) + reach - x0) / g)),
          j0 = Math.max(0, Math.floor((Math.min(ay, by) - reach - y0) / g)),
          j1 = Math.min(H - 1, Math.ceil((Math.max(ay, by) + reach - y0) / g));
        for (let j = j0; j <= j1; j++)
          for (let c = i0; c <= i1; c++) {
            const px = x0 + c * g - ax, py = y0 + j * g - ay,
              t = Math.max(0, Math.min(1, (px * vx + py * vy) / l2)),
              e = Math.hypot(px - t * vx, py - t * vy), q = j * W + c;
            if (e < F[q]) F[q] = e;
          }
      }
    return F;
  };
  // ---- the shape: signed distance, negative inside
  const S = new Float32Array(N).fill(FAR);
  for (const P of design.shapes) {
    const C = P.concat([P[0]]), D = dist([C]);
    for (let j = 0; j < H; j++) {
      const y = y0 + j * g + 1e-7, xs = [];
      for (let i = 1; i < C.length; i++) {
        const [ax, ay] = C[i - 1], [bx, by] = C[i];
        if (ay > y !== by > y) xs.push(ax + ((y - ay) * (bx - ax)) / (by - ay));
      }
      xs.sort((a, b) => a - b);
      let n = 0;
      for (let c = 0; c < W; c++) {
        const x = x0 + c * g;
        while (n < xs.length && xs[n] < x) n++;
        const q = j * W + c, v = n % 2 ? -D[q] : D[q];
        if (v < S[q]) S[q] = v;
      }
    }
  }
  const shape = design.shapes.length > 0;
  const setup = () => {
    for (const p of parts) {
      p.D = dist(p.lines, 3 * d + 2);
      p.P = pts(p.lines, 0.25);
      p.box = p.P.reduce((b, q) => [Math.min(b[0], q.x), Math.min(b[1], q.y), Math.max(b[2], q.x), Math.max(b[3], q.y)],
        [1e9, 1e9, -1e9, -1e9]);
    }
  };
  // how far a point is from the body its part joins: the shape for one standing on it, the outside for one let in
  const toBody = (p, x, y) => (p.cut ? -at(S, x, y) : at(S, x, y));
  const along = (p, q, deg) => {
    // 0 at the part's end that way, 1 at the other
    const ux = Math.cos(rad(deg)), uy = Math.sin(rad(deg)), b = p.box,
      e = [[b[0], b[1]], [b[0], b[3]], [b[2], b[1]], [b[2], b[3]]].map((c) => c[0] * ux + c[1] * uy),
      hi = Math.max(...e), lo = Math.min(...e);
    return (hi - (q.x * ux + q.y * uy)) / Math.max(1e-6, hi - lo);
  };
  const ANY = Array.from({ length: 24 }, (_, i) => i * 15);
  // ---- the joins: each part reaches the body, or a neighbour already joined to it, once
  const legTo = (p, target) => {
    let best = null;
    const others = parts.filter((r) => r !== p && r !== target && r.cut === p.cut),
      dirs = target ? ANY.filter((a) => a % 30 === 0) : p.legs || ANY;
    const max = target ? 9 * d : 16 * d;
    for (const q of p.P)
      for (const a of dirs) {
        const ux = Math.cos(rad(a)), uy = Math.sin(rad(a));
        let s = 0, ok = true, hit = false, x = q.x, y = q.y;
        while (s < max) {
          const t = target ? at(target.D, x, y) : toBody(p, x, y);
          if (t <= (target ? 0.06 : 0.01)) { hit = true; break; }
          if (s > 0.6 * d && at(p.D, x, y) < Math.min(0.6 * s, 1.6 * d)) { ok = false; break; }
          if (target && shape && toBody(p, x, y) < 1.45 * d) { ok = false; break; }
          for (const r of others) if (at(r.D, x, y) < 1.95 * d) { ok = false; break; }
          if (!ok) break;
          s += Math.max(0.05, Math.min(0.25, t * 0.5));
          x = q.x + ux * s; y = q.y + uy * s;
        }
        if (!ok || !hit) continue;
        let sc = s;
        if (target) sc = 1.4 * s + 2 * d + (p.tie != null ? 6 * d * along(p, q, p.tie) : 0);
        else {
          // square to the edge it meets; and from a stroke's own end or corner rather than its middle
          const e = 0.3, nx = (at(S, x + e, y) - at(S, x - e, y)) / (2 * e), ny = (at(S, x, y + e) - at(S, x, y - e)) / (2 * e),
            c = Math.abs(nx * ux + ny * uy) / (Math.hypot(nx, ny) || 1);
          sc += 2.5 * d * (1 - c);
          sc += p.from != null ? d * along(p, q, p.from) : 0.6 * d * Math.abs(along(p, q, dirs[0] + 90) - 0.5);
        }
        if (!best || sc < best.sc) best = { sc, a: [q.x, q.y], b: [x, y], ux, uy, len: s, to: target || null, p };
      }
    return best;
  };
  const joinUp = () => {
    const legs = [], done = [];
    let todo = parts.slice();
    for (const p of parts) p.leg = null;
    if (!shape && todo.length) done.push(todo.shift());
    const direct = new Map(shape ? todo.map((p) => [p, legTo(p, null)]) : []);
    const ties = new Map();
    while (todo.length) {
      let best = null;
      for (const p of todo) {
        const c = [direct.get(p)];
        for (const q of done) {
          if (q.cut !== p.cut) continue;
          if (Math.hypot(Math.max(0, p.box[0] - q.box[2], q.box[0] - p.box[2]), Math.max(0, p.box[1] - q.box[3], q.box[1] - p.box[3])) > 9 * d) continue;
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
  setup();
  let legs = joinUp();
  // ---- stronger: 1, the parts sit closer, until their line touches the body's along the edge (1.5 d); 2, a band along
  // the edge for them to stand on, so they stand two lines further off (3.5 d)
  const banded = shape && o.join > 0.34, sit = banded ? 1 : Math.min(1, o.join / 0.33);
  if (sit > 0 && shape) {
    const move = (l, to, k) => {
      const m = (Math.min(...l.p.P.map((q) => toBody(l.p, q.x, q.y))) - to) * k;
      if (Math.abs(m) > 0.03) for (const L of l.p.lines) for (const q of L) { q[0] += l.ux * m; q[1] += l.uy * m; }
    };
    for (const l of legs) if (!l.to) move(l, 1.5 * d, sit);
    if (banded) {
      // (the shape grows round what's let into it, and what stands on it moves out with it)
      const inside = parts.some((p) => p.cut);
      if (inside) for (let q = 0; q < N; q++) S[q] -= 2 * d;
      for (const l of legs) if (!l.to && !l.p.cut) for (const L of l.p.lines) for (const q of L) { const m = (inside ? 4 : 2) * d; q[0] -= l.ux * m; q[1] -= l.uy * m; }
    }
    notes.length = 0; setup(); legs = joinUp();
  }
  // ---- closed loops opened: a cut one line apart, so its two sides touch and it hardly shows
  const segD = (x, y, a, b) => {
    const vx = b[0] - a[0], vy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1e-12)));
    return Math.hypot(x - a[0] - t * vx, y - a[1] - t * vy);
  };
  const h = d / 2, slots = [];
  for (const p of parts) {
    p.cuts = [];
    p.fill = [];
    const L = label4(W, H, (q) => p.D[q] > h), out = L.lab[0], info = new Map();
    for (let q = 0; q < N; q++) {
      const l = L.lab[q];
      if (l < 0 || l === out) continue;
      const I = info.get(l) || { n: 0, sx: 0, sy: 0, deep: 0 };
      I.n++; I.sx += q % W; I.sy += (q / W) | 0; I.deep = Math.max(I.deep, p.D[q] - h);
      info.set(l, I);
    }
    const group = new Map([[out, out]]), find = (l) => { while (group.get(l) !== l) l = group.get(l); return l; };
    for (const [l, I] of info) {
      group.set(l, l);
      if (I.deep < 0.4 * d) {
        // too small to hold a line's width of air
        p.fill.push(l); group.set(l, out);
        if (I.n * g * g > 0.3) notes.push({ code: "loop-closes", part: p.name });
      }
    }
    p.lab = L.lab;
    const mine = legs.filter((l) => l.p === p || l.to === p);
    const labAt = (x, y) => L.lab[Math.round((y - y0) / g) * W + Math.round((x - x0) / g)];
    for (let guard = 0; guard < 12; guard++) {
      const left = [...info.keys()].filter((l) => find(l) !== find(out));
      if (!left.length) break;
      let best = null;
      for (const q of p.P) {
        const nx = -q.ty, ny = q.tx, a = labAt(q.x + nx * d * 0.95, q.y + ny * d * 0.95), b = labAt(q.x - nx * d * 0.95, q.y - ny * d * 0.95);
        if (a == null || b == null || a < 0 || b < 0 || find(a) === find(b)) continue;
        // clear of the part's other strokes, and of its joins
        if (at(p.D, q.x + nx * d, q.y + ny * d) < 0.9 * d || at(p.D, q.x - nx * d, q.y - ny * d) < 0.9 * d) continue;
        let bend = 0;
        for (const s of [-1.3, -0.7, 0.7, 1.3]) bend = Math.max(bend, at(p.D, q.x + s * d * q.tx, q.y + s * d * q.ty));
        if (bend > 0.8 * d) continue;
        let clash = at(p.D, q.x + nx * 1.8 * d, q.y + ny * 1.8 * d) < 1.6 * d || at(p.D, q.x - nx * 1.8 * d, q.y - ny * 1.8 * d) < 1.6 * d ? 0.9 : 0;
        for (const l of mine) if (segD(q.x, q.y, l.a, l.b) < 1.7 * d) clash = 1;
        if (find(a) !== find(out) && find(b) !== find(out)) continue; // (each loop straight to the outside)
        const inner = find(a) === find(out) ? b : a, I = info.get(inner) || info.get(b) || info.get(a),
          cx = x0 + (I.sx / I.n) * g, cy = y0 + (I.sy / I.n) * g, r = Math.hypot(q.x - cx, q.y - cy) || 1,
          rank = [...info.values()].filter((K) => K.deep >= 0.4 * d && K.sy / K.n > I.sy / I.n).length,
          open = Array.isArray(p.open) ? p.open[Math.min(rank, p.open.length - 1)] : p.open,
          up = open != null ? ((q.x - cx) * Math.cos(rad(open)) + (q.y - cy) * Math.sin(rad(open))) / r : 0;
        const sc = -up + 0.8 * (bend / d) + 6 * clash + 0.05 * r;
        if (!best || sc < best.sc) best = { sc, q, a, b };
      }
      if (!best) {
        for (const l of left) { p.fill.push(l); group.set(find(l), out); }
        notes.push({ code: "loop-closes", part: p.name });
        break;
      }
      group.set(find(best.a) === find(out) ? find(best.b) : find(best.a), find(best.a) === find(out) ? find(out) : find(best.b));
      p.cuts.push(best.q);
    }
  }
  // ---- the band: from each part's join, out along the edge both ways and back, touching the edge, the feet and the
  // next join without joining them (a second join would split the loop). Behind the parts first, then all the way round.
  const spurs = [];
  if (banded) {
    const round = o.join > 0.84;
    for (const l of legs) {
      if (l.to) continue;
      const p = l.p, near = (x, y) => {
        let m = 99;
        for (const r of parts) if (r.cut === p.cut) m = Math.min(m, at(r.D, x, y));
        for (const k of legs) if (k !== l && k.p.cut === p.cut) m = Math.min(m, segD(x, y, k.a, k.b));
        for (const s of spurs) if (s.leg !== l && s.cut === p.cut) for (let i = 1; i < s.line.length; i++) m = Math.min(m, segD(x, y, s.line[i - 1], s.line[i]));
        return m;
      };
      const settle = (x, y) => {
        // onto the band's middle, 1.5 d off the edge
        for (let i = 0; i < 6; i++) {
          const e = 0.2, gx = (toBody(p, x + e, y) - toBody(p, x - e, y)) / (2 * e), gy = (toBody(p, x, y + e) - toBody(p, x, y - e)) / (2 * e),
            t = toBody(p, x, y) - 1.5 * d, n2 = gx * gx + gy * gy || 1;
          x -= (gx * t) / n2; y -= (gy * t) / n2;
        }
        return [x, y];
      };
      const o0 = settle(l.b[0] - l.ux * 1.5 * d, l.b[1] - l.uy * 1.5 * d);
      for (const s of [1, -1]) {
        let [x, y] = o0, tx = -l.uy * s, ty = l.ux * s, len = 0, met = false;
        const line = [[x, y]];
        while (len < (round ? 2000 : 40) * d) {
          const q = settle(x + tx * 0.15, y + ty * 0.15), e = Math.hypot(q[0] - x, q[1] - y) || 1;
          if (len > 0.3 && (near(q[0], q[1]) < 1.97 * d || (len > 6 * d && segD(q[0], q[1], l.a, l.b) < 1.97 * d))) { met = true; break; }
          tx = (q[0] - x) / e; ty = (q[1] - y) / e; [x, y] = q; len += e;
          line.push(q);
        }
        // (behind the parts only: not on round the far side to another row)
        if (!round && met) {
          const g0 = Math.max(...p.P.map((q) => (q.x - o0[0]) * -l.uy * s + (q.y - o0[1]) * l.ux * s), 0);
          if (len > g0 + 12 * d) met = false;
        }
        if (!met) {
          // (the last of a row: as far as the part itself goes)
          const far = Math.max(...p.P.map((q) => (q.x - o0[0]) * -l.uy * s + (q.y - o0[1]) * l.ux * s), 0);
          let n = 0;
          while (n < line.length && (line[n][0] - o0[0]) * -l.uy * s + (line[n][1] - o0[1]) * l.ux * s <= far) n++;
          line.length = Math.max(1, n);
        }
        if (line.length > (1.2 * d) / 0.15) spurs.push({ line, leg: l, cut: p.cut });
      }
    }
  }
  // ---- put together
  const F = Float32Array.from(S);
  const bar = (a, b, ea, eb) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    return dist([[[a[0] - ux * ea, a[1] - uy * ea], [b[0] + ux * eb, b[1] + uy * eb]]], 3 * d);
  };
  for (const cut of [false, true]) {
    const R = new Float32Array(N).fill(FAR);
    for (const p of parts) {
      if (!!p.cut !== cut) continue;
      const fill = new Set(p.fill);
      for (let q = 0; q < N; q++) {
        let v = p.D[q] - h;
        if (v > 3) continue;
        if (fill.has(p.lab[q])) v = -0.2;
        else if (p.cuts.length && v < 2) {
          const x = x0 + (q % W) * g, y = y0 + ((q / W) | 0) * g;
          for (const c of p.cuts) {
            const dx = x - c.x, dy = y - c.y, t = Math.abs(dx * c.tx + dy * c.ty), n = Math.abs(dy * c.tx - dx * c.ty);
            v = Math.max(v, -Math.max(t - h, n - 1.3 * d));
          }
        }
        if (v < R[q]) R[q] = v;
      }
    }
    for (const l of legs.concat(spurs)) {
      if (!!(l.p ? l.p.cut : l.cut) !== cut) continue;
      const D = l.p ? bar(l.a, l.b, 0, l.to ? 0 : d) : dist([l.line], 3 * d);
      for (let q = 0; q < N; q++) if (D[q] - h < R[q]) R[q] = D[q] - h;
    }
    for (let q = 0; q < N; q++) F[q] = cut ? Math.max(F[q], -R[q]) : Math.min(F[q], R[q]);
  }
  // ---- sharp notches rounded (an M's, a W's): nowhere narrower than a turn the line can make, outside or in
  for (const side of [1, -1]) {
    const rho = 0.42 * d, small = new Uint8Array(N), core = new Uint8Array(N);
    for (let q = 0; q < N; q++) small[q] = side * F[q] <= 0 ? 1 : 0;
    const A = UNB.edt(small, W, H).dist;
    for (let q = 0; q < N; q++) core[q] = A[q] * g > rho ? 1 : 0;
    const B = UNB.edt(core, W, H).dist;
    for (let q = 0; q < N; q++) {
      const v = rho + 0.09 - B[q] * g;
      if (v < 0 && side * F[q] > v && side * F[q] < 2 * d) F[q] = side * v;
    }
  }
  // ---- the outline
  const val = Float32Array.from(F, (v) => -v);
  let loops = isoContours(val, new Int32Array(N), 0, 0, W, H, { x0: [1], y0: [1], x1: [W - 2], y1: [H - 2] }, x0, y0, g);
  const area = (L) => { let A = 0; for (let i = 0; i < L.length; i++) { const p = L[i], q = L[(i + 1) % L.length]; A += p[0] * q[1] - q[0] * p[1]; } return Math.abs(A / 2); };
  loops = loops.map((L) => [area(L), L]).filter((L) => L[0] > 0.15).sort((a, b) => b[0] - a[0]);
  if (!loops.length) return { ok: false, notes: [{ code: "nothing" }] };
  if (loops.length > 1) notes.push({ code: "not-one-line", n: loops.length });
  let L = resampleLoop(loops[0][1], 0.1);
  const sig = (0.22 * d) / 0.1, K = Math.ceil(2.5 * sig), n = L.length, k = [];
  let sum = 0;
  for (let i = -K; i <= K; i++) sum += k[i + K] = Math.exp((-i * i) / (2 * sig * sig));
  L = L.map((_, i) => {
    let x = 0, y = 0;
    for (let j = -K; j <= K; j++) { const p = L[(i + j + n) % n]; x += k[j + K] * p[0]; y += k[j + K] * p[1]; }
    return [x / sum, y / sum];
  });
  // ---- the closest two stretches of the line come (from its own neighbour on, a turn and a half of the line away)
  const cell = new Map(), key = (x, y) => Math.floor(x / d) * 100003 + Math.floor(y / d);
  L.forEach((p, i) => { const q = key(p[0], p[1]); cell.has(q) ? cell.get(q).push(i) : cell.set(q, [i]); });
  let closest = 9, where = null, tight = 0;
  L.forEach((p, i) => {
    let m = 9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++)
      for (const j of cell.get(key(p[0] + a * d, p[1] + b * d)) || []) {
        const s = Math.abs(i - j), e = Math.min(s, n - s) * 0.1;
        if (e > 2.4 * d) m = Math.min(m, Math.hypot(p[0] - L[j][0], p[1] - L[j][1]));
      }
    if (m < closest) { closest = m; where = p; }
    if (m < 0.8 * w) tight++;
  });
  // ---- two parts so near that they'd print as one: under a quarter of a line of air between them
  parts.forEach((p, i) => parts.slice(0, i).forEach((r) => {
    if (r.cut === p.cut && Math.min(...p.P.map((q) => at(r.D, q.x, q.y))) < 2.25 * d) notes.push({ code: "parts-touch", part: r.name + p.name });
  }));
  if (tight > 3) notes.push({ code: "too-close", mm: +closest.toFixed(2), at: where.map((v) => +v.toFixed(1)) });
  const xs = L.map((p) => p[0]), ys = L.map((p) => p[1]);
  return { ok: !notes.length, line: L, notes, w, d, closest, lengthMM: n * 0.1,
    size: [Math.max(...xs) - Math.min(...xs) + w, Math.max(...ys) - Math.min(...ys) + w],
    legs: legs.map((l) => ({ part: l.p.name, len: l.len, to: l.to ? l.to.name : null, a: l.a, b: l.b })),
    band: spurs.length };
}
// The smallest the design can be for this needle: its scale (1: as drawn), or null when even `max` isn't enough
fitDesign.scaled = (D, s) => ({
  shapes: D.shapes.map((P) => P.map(([x, y]) => [x * s, y * s])),
  parts: D.parts.map((p) => Object.assign({}, p, { lines: p.lines.map((l) => l.map(([x, y]) => [x * s, y * s])) })),
});
fitDesign.smallest = (D, opt, lo = 0.5, max = 3) => {
  for (let s = lo; s <= max; s *= 1.05) if (fitDesign(fitDesign.scaled(D, s), opt).ok && fitDesign(fitDesign.scaled(D, s * 1.05), opt).ok) return s;
  return null;
};
module.exports = fitDesign;
