// the font's polygons made smooth: Chaikin, 4 rounds, a corner sharper than 40° kept sharp
function smooth(st) {
  let P = [];
  for (let i = 0; i < st.length; i += 2) P.push([st[i], st[i + 1]]);
  if (P.length < 3) return st;
  const closed = Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6;
  const corner = (Q, i) => {
    if (i === 0 || i === Q.length - 1) return !closed;
    const a = Q[i - 1], b = Q[i], c = Q[i + 1];
    const t = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])));
    return t > (40 * Math.PI) / 180;
  };
  let fixed = P.map((_, i) => corner(P, i));
  for (let r = 0; r < 4; r++) {
    const Q = [], F = [];
    for (let i = 0; i < P.length; i++) {
      if (fixed[i]) { Q.push(P[i]); F.push(true); }
      if (i === P.length - 1) break;
      const a = P[i], b = P[i + 1];
      Q.push([0.75 * a[0] + 0.25 * b[0], 0.75 * a[1] + 0.25 * b[1]]); F.push(false);
      Q.push([0.25 * a[0] + 0.75 * b[0], 0.25 * a[1] + 0.75 * b[1]]); F.push(false);
    }
    if (fixed[P.length - 1] && !(Q.length && Q[Q.length - 1] === P[P.length - 1])) { Q.push(P[P.length - 1]); F.push(true); }
    if (closed && !fixed[0]) Q.push(Q[0]), F.push(false);
    P = Q; fixed = F;
  }
  return P.flat();
}
module.exports = smooth;
