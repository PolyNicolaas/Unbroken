// Unbroken · web app · model.js
// 3D models as a source: load an STL (or the sample skull cup), turn it to the side it should print on, look at it in
// the preview, and hand it to the Print step, where it is sliced and every layer is fitted with a Fourier series
// (layers.js). Plain script (not a module) so the app also works opened straight from disk; files share top-level names
// and load in the order listed in index.html.
"use strict";

// ---------- the model ----------
// st.model = { name, tri (as loaded), turns { x, y, z } (quarter turns), om (UNB.orientMesh: standing on z = 0,
// centred), heightMM (the whole model's height; it is scaled evenly to it), cut { bottom, top } (the share of that
// height cut off below and above, 0–0.95 together: only the part between is printed), yaw, pitch (preview only), id }
const MODEL_TOL = 0.05; // mm: each layer's series keeps 95% of the slice within this
let modelSeq = 0;
st.model = null;

// The sample: a low-poly skull cup (sample-skull.js: "Low Poly Skull Pencil Cup" from Printables, CC BY-NC 4.0),
// scaled to 30 mm tall: a harder shape than a plain vase (the jaw, the eye sockets, the cheekbones and the brow step
// in and out from layer to layer), for test prints. It's already open at the top.
// The bottom 2% (0.6 mm) is cut off: there the jaw flares out faster than a bead can follow (0.47 mm a layer).
const SAMPLE_NAME = "sample skull cup",
  SAMPLE_CUT = { bottom: 0.02, top: 0 },
  SAMPLE_HEIGHT = 30 / (1 - SAMPLE_CUT.bottom); // (the whole model: 30 mm printed once its bottom is cut)
function sampleSkull() {
  const bin = atob(SAMPLE_SKULL.stl),
    bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return UNB.parseSTL(bytes);
}
function useSampleModel() {
  setModel(sampleSkull(), SAMPLE_NAME, SAMPLE_CUT, SAMPLE_HEIGHT);
}
// (cut, heightMM: the sample's own; otherwise uncut, and the model's own height kept on the plate)
function setModel(mesh, name, cut, heightMM) {
  vaseStl = null; // (an STL in use: nothing to go back to)
  const om = UNB.orientMesh(mesh.tri, {});
  st.model = {
    name,
    tri: mesh.tri,
    n: mesh.n,
    turns: { x: 0, y: 0, z: 0 },
    om,
    heightMM: heightMM || fitHeight(om.size),
    cut: cut ? { ...cut } : { bottom: 0, top: 0 },
    yaw: -0.6,
    pitch: 0.55,
    id: ++modelSeq,
  };
  modelChanged(true);
}
// a starting height: the model's own (STL units are mm), kept on the plate and under the printer's build height
function fitHeight(size) {
  const [w, d, h] = size;
  if (!(h > 0)) return 10;
  let k = 1;
  k = Math.min(k, (0.9 * BED.w) / Math.max(w, 1e-6), (0.9 * BED.h) / Math.max(d, 1e-6));
  if (CFG.printer.buildHeight) k = Math.min(k, (0.9 * CFG.printer.buildHeight) / h);
  if (h * k < 3) k = 3 / h; // tiny models (or ones in metres) come up to a printable size
  return +(h * k).toFixed(1);
}
const modelScale = () => (st.model ? st.model.heightMM / Math.max(st.model.om.size[2], 1e-9) : 1); // mm per model unit
// Cutting: the share of the model's height cut off at the bottom and the top, and what is left to print (mm)
const modelCut = () => (st.model && st.model.cut) || { bottom: 0, top: 0 };
const printedMM = () => (st.model ? st.model.heightMM * (1 - modelCut().bottom - modelCut().top) : 0);
// the printed height (mm), from the Height field on the Print step: the model is scaled so the part left after cutting
// is that tall
function setModelHeight(H) {
  if (st.model.vase) {
    // a vase grows taller, its radii kept (the profile's heights are shares of the height)
    useVase(Object.assign({}, st.model.vase, { height: Math.min(500, Math.max(2, H)) }), true);
    ask("modelSized"); // (vase.js: its Height box)
    return;
  }
  const c = modelCut();
  st.model.heightMM = Math.min(500, Math.max(0.5, H)) / Math.max(0.05, 1 - c.bottom - c.top);
  modelChanged(true);
}
// the Cut boxes (mm at the current size): a cut moves with the model when it's scaled, and is cleared when it's turned
function cutUI() {
  const M = st.model;
  if (!M) return;
  const c = modelCut();
  for (const [id, k] of [
    ["cutBottom", "bottom"],
    ["cutTop", "top"],
  ])
    if (document.activeElement !== $(id)) $(id).value = +(c[k] * M.heightMM).toFixed(1);
  $("cutInfo").textContent =
    c.bottom || c.top ? `prints ${fmt(printedMM(), 1)} of ${fmt(M.heightMM, 1)} mm` : `${fmt(M.heightMM, 1)} mm, whole`;
}
for (const [id, k] of [
  ["cutBottom", "bottom"],
  ["cutTop", "top"],
])
  $(id).addEventListener("change", () => {
    const M = st.model;
    if (!M) return;
    const other = modelCut()[k === "top" ? "bottom" : "top"],
      f = Math.max(0, +$(id).value || 0) / M.heightMM;
    M.cut = Object.assign({}, modelCut(), { [k]: Math.min(f, 0.95 - other) }); // at least 5% of the model is left
    modelChanged(true);
  });
// body[data-vase="1"]: a vase or relief is what's in use (its rows shown, the STL-only ones such as Layers and Height
// hidden). Only while the model is the input: a picture or text picked after a vase is printed in layers, with its
// Layers and Height back (Nicolaas, 29 November 2026: "where do I [add] layers on the 2.5d print?").
function modelVaseMark() {
  const v = st.model && st.model.vase && document.body.dataset.src === "model" ? "1" : "";
  if (document.body.dataset.vase !== v) document.body.dataset.vase = v;
}
new MutationObserver(modelVaseMark).observe(document.body, { attributes: true, attributeFilter: ["data-src"] });
function modelChanged(record) {
  const M = st.model;
  if (!M) return;
  const [w, d, h] = M.om.size.map((v) => v * modelScale());
  $("modelInfo").textContent = M.vase
    ? `${fmt(w, 1)} × ${fmt(d, 1)} × ${fmt(h, 1)} mm`
    : `${M.n.toLocaleString()} triangles · ${fmt(w, 1)} × ${fmt(d, 1)} × ${fmt(h, 1)} mm`;
  modelVaseMark();
  $("mfVase").checked = !!M.vase;
  $("mfStl").checked = !M.vase;
  // the sample's credit (its licence asks for it wherever it's used)
  const credit = $("modelCredit"),
    S = SAMPLE_SKULL;
  credit.hidden = M.name !== SAMPLE_NAME;
  if (!credit.hidden && !credit.firstChild) {
    const a = document.createElement("a");
    a.href = S.source;
    a.target = "_blank";
    a.rel = "noopener";
    a.textContent = S.title;
    credit.append("The sample: ", a, ` from Printables, ${S.license} (not for commercial use), printed 30 mm tall.`);
  }
  cutUI();
  st.srcLabel = M.name;
  $("srcinfo").textContent = M.name;
  setChip(`${M.name} · ${fmt(w, 1)} × ${fmt(d, 1)} × ${fmt(h, 1)} mm`, true);
  plateCache = null;
  forgetLayers();
  showHeight();
  render();
  drawPlate();
  drawMini();
  if (record) recordSoon();
}
async function loadModelFile(file) {
  try {
    const mesh = UNB.parseSTL(new Uint8Array(await file.arrayBuffer()));
    setModel(mesh, file.name.replace(/\.stl$/i, ""));
    artModel(); // art.js: the model in use
  } catch (e) {
    toast(`Couldn't read ${file.name}: ${(e && e.message) || "not an STL file"}`, true);
  }
}
for (const [id, ax] of [
  ["turnX", "x"],
  ["turnY", "y"],
  ["turnZ", "z"],
])
  $(id).addEventListener("click", () => {
    const M = st.model;
    if (!M) return;
    M.turns[ax] = (M.turns[ax] + 1) % 4;
    M.om = UNB.orientMesh(M.tri, M.turns);
    M.heightMM = fitHeight(M.om.size);
    M.cut = { bottom: 0, top: 0 };
    modelChanged(true);
  });
$("turnReset").addEventListener("click", () => {
  const M = st.model;
  if (!M) return;
  M.turns = { x: 0, y: 0, z: 0 };
  M.om = UNB.orientMesh(M.tri, M.turns);
  M.heightMM = fitHeight(M.om.size);
  M.cut = { bottom: 0, top: 0 };
  modelChanged(true);
});
function enterModel() {
  if (!st.model) useSampleModel();
  else modelChanged(false);
  ask("redraw"); // (the pen plotter's page no longer shows the last picture's drawing)
}

// ---------- a vase made here (the Vase switch in the 3D model card; vase.js edits it) ----------
// st.model.vase holds its settings (UNB.vaseStack). Its mesh (UNB.vaseMesh) is for the plate, the preview and Draw
// this view; the Print step writes its path straight from the settings (buildModelLayers), not by slicing the mesh.
// centre: the middle of the mesh's footprint (the mesh is centred on it, so the path is too); rows: laps as printed,
// drawn by the preview.
let vaseStl = null; // the STL that was in use before the vase, to go back to
function useVase(V, record) {
  const prev = st.model;
  if (prev && !prev.vase) vaseStl = prev;
  // (d: a morph's laps kept apart, as printed; not for a lap of thousands of points, where that would hold the page up
  // for seconds: the print and its check still do it)
  const mesh = UNB.vaseMesh(V, {
    h: layerHmm(),
    d: UNB.vaseLapPoints(V) <= 2500 ? Math.max(lineWidthMM(), spacingMM() || 0) : 0,
  });
  st.model = {
    // (a relief: a picture, text or pattern standing out from the wall; a feature can name it: "vaseName")
    name: ask("vaseName", V).find(Boolean) || (UNB.reliefOn(V) ? "relief" : "vase"),
    tri: mesh.tri,
    n: mesh.n,
    turns: { x: 0, y: 0, z: 0 },
    om: UNB.orientMesh(mesh.tri, {}),
    heightMM: V.height,
    cut: { bottom: 0, top: 0 },
    yaw: prev ? prev.yaw : -0.6,
    pitch: prev ? prev.pitch : 0.55,
    id: ++modelSeq,
    vase: structuredClone(V),
    centre: [mesh.cx, mesh.cy],
    rows: mesh.rows,
  };
  modelChanged(record);
}
// back to the STL that was in use (or the sample)
function leaveVase() {
  if (!st.model || !st.model.vase) return;
  if (vaseStl) {
    st.model = vaseStl;
    vaseStl = null;
    modelChanged(true);
  } else useSampleModel();
}

// ---------- the plate: the model's footprint ----------
// the convex hull of every corner seen from above (mm, y up), for packing copies and drawing the footprint
function modelPlate(n, gap, straight) {
  const M = st.model,
    k = modelScale(),
    C = modelCut(),
    key = [
      M.id,
      M.turns.x,
      M.turns.y,
      M.turns.z,
      k,
      C.bottom,
      C.top,
      n,
      gap,
      straight,
      lineWidthMM(),
      BED.w,
      BED.h,
    ].join("|");
  if (plateCache && plateCache.key === key) return plateCache.lay;
  // only the part left after cutting: its corners, and the outlines where the cuts go through it
  const t = M.om.tri,
    step = Math.max(1, Math.floor(t.length / 3 / 20000)),
    P = [],
    Zs = M.om.size[2],
    zb = C.bottom * Zs,
    zt = (1 - C.top) * Zs;
  for (let i = 0; i < t.length / 3; i += step)
    if (t[3 * i + 2] >= zb - 1e-9 && t[3 * i + 2] <= zt + 1e-9) P.push([t[3 * i] * k, t[3 * i + 1] * k]);
  for (const z of [C.bottom > 0 ? zb : null, C.top > 0 ? zt : null])
    if (z !== null)
      for (const f of UNB.sliceMesh(t, z)) for (let j = 0; j + 1 < f.length; j += 2) P.push([f[j] * k, f[j + 1] * k]);
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    lo = [],
    hi = [];
  for (const p of P) {
    while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop();
    lo.push(p);
  }
  for (let i = P.length - 1; i >= 0; i--) {
    const p = P[i];
    while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop();
    hi.push(p);
  }
  const hull = lo.slice(0, -1).concat(hi.slice(0, -1));
  const lay = UNB.plateLayout(
    Float64Array.from(hull, (p) => p[0]),
    Float64Array.from(hull, (p) => p[1]),
    { bedW: BED.w, bedH: BED.h, copies: n, gap, pad: 0.5 * lineWidthMM(), straight, extraAngles: [] }
  );
  plateCache = { key, lay };
  return lay;
}

// ---------- slicing (the Print step) ----------
// Every layer of the model: sliced, moved in by half a line width, joined into one loop, filled for the filled base,
// and fitted with a Fourier series (UNB.modelStack, in the layers engine), then placed on the plate and stacked.
const modelStacks = new Map(); // key → UNB.modelStack result (mm, model centred)
// (o: h and z0 to slice at another layer thickness and first-layer Z than the Print step's, for the Test matrix)
async function buildModelLayers(o = {}) {
  const M = st.model,
    lay = plateNow();
  if (!M || !lay) return null;
  const S0 = layerSettings();
  if (o.h) S0.h = o.h;
  const z0 = o.z0 || firstZ(),
    w = lineWidthMM(),
    d = Math.max(w, spacingMM() || 0);
  const opt = Object.assign(
    {
      scale: modelScale(),
      z0,
      h: S0.h,
      base: S0.N,
      w,
      d,
      walls: intIn("wallCount", 1, 5, 1),
      tol: MODEL_TOL,
      cutBottom: modelCut().bottom * M.heightMM,
      cutTop: modelCut().top * M.heightMM,
      support: $("support").value === "off" ? null : $("support").value,
      overhang: overhangMM(),
    },
    S0.F
  ); // the base and infill (UNB.fillPlan)
  if (M.vase) Object.assign(opt, { cx: M.centre[0], cy: M.centre[1] }); // (the path centred as the mesh is)
  const key = JSON.stringify([M.id, M.turns, opt, M.vase || null]);
  let R = modelStacks.get(key);
  if (!R) {
    const verb = M.vase ? "writing the vase's path" : "slicing";
    if (!o.h) $("layerInfo").textContent = M.vase ? `${verb}…` : "slicing… (can take a while for a big or solid model)";
    R = await LAY.call(M.vase ? "vaseStack" : "modelStack", M.vase ? [M.vase, opt] : [M.om.tri, opt], (p) => {
      if (!o.h) $("layerInfo").textContent = `${verb} ${p.done} / ${p.of}`;
    });
    modelStacks.set(key, R);
    if (modelStacks.size > 6) modelStacks.delete(modelStacks.keys().next().value);
  }
  // (a spiral base's lines are open, rim to middle: UNB.layerStack doesn't close them)
  const place = (L) => Object.assign(UNB.plateLocal(L.x, L.y, lay.xf), L.open ? { open: true } : null);
  const base = R.base.map(place),
    walls = R.walls.map(place),
    N = base.length,
    Mw = walls.length;
  const stack = UNB.layerStack({ base, baseLayers: N, walls, wallLayers: Mw, h: S0.h, open: false });
  const S = { on: N > 0, pat: S0.pat, N, M: Mw, h: S0.h, F: S0.F, spiral: R.spiralBase };
  return {
    key: key + "|" + JSON.stringify(lay.xf),
    S,
    base,
    wall: walls[0] || null,
    stack,
    lay,
    walk: null,
    baseFinal: null,
    fillInfo: null,
    model: true,
    terms: R.terms,
    empty: R.empty,
    walls: opt.walls,
    overhang: R.overhang,
    support: R.support,
    vase: !!M.vase,
    tightest: R.tightest || null,
    lattice: R.lattice || null,
    morph: R.morph || null, // (a vase whose laps were kept apart: 17-vase.js)
  };
}

// ---------- the preview: the model, shaded; on the Print step, its layers ----------
// Orthographic, turned by yaw (about the vertical) and pitch (tipped towards you); drag the preview to look around.
function modelProj(M, cv) {
  const k = modelScale(),
    [w, d, h] = M.om.size.map((v) => v * k),
    cy = Math.cos(M.yaw),
    sy = Math.sin(M.yaw),
    cp = Math.cos(M.pitch),
    sp = Math.sin(M.pitch);
  const P = (x, y, z) => {
    const X = x * cy - y * sy,
      Y = x * sy + y * cy,
      Zc = z - h / 2;
    return [X, -(Zc * cp + Y * sp), Zc * sp - Y * cp];
  }; // screen x, screen y (down), depth (towards you: seen from above when pitch > 0)
  // fitted to what it takes up: across, its widest turned any way round (so turning it doesn't zoom); up and down, its
  // height and depth as tilted. A tall narrow view (an iPad held upright) fills its width.
  const across = Math.hypot(w, d) || 1,
    upDown = Math.abs(h * cp) + across * Math.abs(sp) || 1,
    pad = 18 * (window.devicePixelRatio || 1),
    s = Math.min((cv.width - 2 * pad) / across, (cv.height - 2 * pad) / upDown);
  return { P, s, cx: cv.width / 2, cy: cv.height / 2, k };
}
function drawModel() {
  const M = st.model,
    cv = $("view");
  if (!M) return;
  const fit = fitCanvas(cv, true);
  if (!fit) return;
  const dpr = fit.dpr;
  const g = cv.getContext("2d");
  g.clearRect(0, 0, cv.width, cv.height);
  const { P, s, cx, cy, k } = modelProj(M, cv),
    L = st.layers;
  const choc = cssRGBA("--choc");
  if (document.body.dataset.view === "choc" && L && L.model) {
    // the sliced layers, darker towards the top
    const S = L.stack,
      lay = L.lay,
      laps = S.laps,
      inv = lay.xf;
    // stack points are plate-local; undo the placement to draw them where the model is
    const ca = Math.cos((inv.angle * Math.PI) / 180),
      sa = Math.sin((inv.angle * Math.PI) / 180);
    const back = (x, y) => {
      const X = x - inv.sx,
        Y = y - inv.sy;
      return [X * ca + Y * sa + inv.cx, -X * sa + Y * ca + inv.cy];
    }; // UNB.plateLocal, undone
    g.lineWidth = Math.max(0.8, 0.9 * dpr);
    g.lineJoin = g.lineCap = "round";
    laps.forEach((lap, li) => {
      g.strokeStyle = lap.kind === "base" ? css("--accent") : `rgb(${choc[0]}, ${choc[1]}, ${choc[2]})`;
      g.globalAlpha = 0.25 + (0.75 * (li + 1)) / laps.length;
      g.beginPath();
      for (let i = lap.from; i <= lap.to; i++) {
        const [x, y] = back(S.x[i], S.y[i]),
          q = P(x, y, S.z[i]);
        const X = cx + q[0] * s,
          Y = cy + q[1] * s;
        i === lap.from ? g.moveTo(X, Y) : g.lineTo(X, Y);
      }
      g.stroke();
    });
    g.globalAlpha = 1;
    return;
  }
  if ($("hlPreview").checked) {
    drawModelLines(g, cv);
    return;
  } // the line drawing this view would make
  if (M.vase) {
    drawVaseRows(g, M, P, s, cx, cy, choc, dpr);
    return;
  }
  // shaded triangles, back to front (painter's order), lit from the upper left
  const t = M.om.tri,
    n = t.length / 9,
    order = new Uint32Array(n),
    depth = new Float32Array(n),
    shade = new Float32Array(n),
    sc = [];
  // a light from the upper left, more from the side than the front so curves and steps read (the old one lit both
  // sides of every face alike and mostly from the front, which flattened the model)
  const lx = -0.62,
    ly = -0.58,
    lz = 0.53,
    ll = Math.hypot(lx, ly, lz);
  for (let i = 0; i < n; i++) {
    const o = 9 * i,
      a = P(t[o] * k, t[o + 1] * k, t[o + 2] * k),
      b = P(t[o + 3] * k, t[o + 4] * k, t[o + 5] * k),
      c = P(t[o + 6] * k, t[o + 7] * k, t[o + 8] * k);
    sc.push(a, b, c);
    order[i] = i;
    depth[i] = a[2] + b[2] + c[2];
    const ux = b[0] - a[0],
      uy = b[1] - a[1],
      uz = b[2] - a[2],
      vx = c[0] - a[0],
      vy = c[1] - a[1],
      vz = c[2] - a[2];
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      nl = Math.hypot(nx, ny, nz) || 1;
    const sg = nz < 0 ? -1 : 1; // the side facing us
    shade[i] = Math.max(0, (sg * (nx * lx + ny * ly + nz * lz)) / nl / ll);
  }
  order.sort((p, q) => depth[p] - depth[q]);
  // cut parts (Cut off, Line step) are drawn faint, and each cut is outlined where it goes through the model
  const C = modelCut(),
    Zs = M.om.size[2],
    zb = C.bottom * Zs,
    zt = (1 - C.top) * Zs;
  for (const i of order) {
    const o = 9 * i,
      zm = (t[o + 2] + t[o + 5] + t[o + 8]) / 3;
    g.globalAlpha = zm < zb || zm > zt ? 0.16 : 1;
    const [a, b, c] = [sc[3 * i], sc[3 * i + 1], sc[3 * i + 2]],
      d = shade[i],
      f = 0.38 + 0.98 * d,
      hi = 70 * Math.pow(d, 14); // diffuse, and a soft highlight
    g.fillStyle = `rgb(${Math.min(255, choc[0] * f + 12 + hi)}, ${Math.min(255, choc[1] * f + 10 + hi)}, ${Math.min(255, choc[2] * f + 8 + hi)})`;
    g.beginPath();
    g.moveTo(cx + a[0] * s, cy + a[1] * s);
    g.lineTo(cx + b[0] * s, cy + b[1] * s);
    g.lineTo(cx + c[0] * s, cy + c[1] * s);
    g.closePath();
    g.fill();
    g.strokeStyle = g.fillStyle;
    g.lineWidth = 0.6;
    g.stroke(); // close hairline gaps between neighbours
  }
  g.globalAlpha = 1;
  for (const z of [C.bottom > 0 ? zb : null, C.top > 0 ? zt : null]) {
    if (z === null) continue;
    g.strokeStyle = css("--accent");
    g.lineWidth = 2 * dpr;
    g.beginPath();
    for (const f of UNB.sliceMesh(t, z))
      for (let j = 0; j + 1 < f.length; j += 2) {
        const q = P(f[j] * k, f[j + 1] * k, z * k),
          X = cx + q[0] * s,
          Y = cy + q[1] * s;
        j ? g.lineTo(X, Y) : g.moveTo(X, Y);
      }
    g.stroke();
  }
}
// A vase: its laps as they print (every layer, or every few), the far side faint and the near side shaded by how it
// faces the light, so the texture and the movement read
function drawVaseRows(g, M, P, s, cx, cy, choc, dpr) {
  const rows = M.rows,
    lx = -0.62,
    lz = 0.53;
  g.lineWidth = Math.max(0.7, 0.8 * dpr);
  g.lineJoin = g.lineCap = "round";
  const col = (f) =>
    `rgb(${Math.min(255, choc[0] * f + 12)}, ${Math.min(255, choc[1] * f + 10)}, ${Math.min(255, choc[2] * f + 8)})`;
  for (const near of [false, true])
    rows.forEach((r) => {
      const n = r.x.length,
        Q = [];
      for (let i = 0; i < n; i++) Q.push(P(r.x[i], r.y[i], r.z + (r.dz ? r.dz[i] : 0)));
      // a run of points on one side (near: the outward normal turned towards you), drawn as one path per shade band
      for (let band = 0; band < (near ? 4 : 1); band++) {
        g.beginPath();
        let open = false;
        for (let i = 0; i <= n; i++) {
          const a = Q[i % n],
            b = Q[(i + 1) % n],
            ex = b[0] - a[0],
            ey = b[2] - a[2],
            el = Math.hypot(ex, ey) || 1,
            nx = -ey / el, // outward normal on screen (x) and towards you (depth), for anticlockwise laps
            nz = ex / el,
            front = nz > 0,
            lit = Math.max(0, nx * lx + nz * lz),
            want = near ? front && Math.min(3, Math.floor(lit * 4)) === band : !front;
          if (want) {
            if (!open) g.moveTo(cx + a[0] * s, cy + a[1] * s);
            g.lineTo(cx + b[0] * s, cy + b[1] * s);
            open = true;
          } else open = false;
        }
        g.strokeStyle = near ? col(0.45 + 0.3 * band) : col(0.9);
        g.globalAlpha = near ? 1 : 0.18;
        g.stroke();
      }
    });
  g.globalAlpha = 1;
}
// dragging the preview turns the model (the image tools' handlers are in tools.js; tools are off for a model)
let orbit = null;
$("view").addEventListener("pointerdown", (e) => {
  if (!isModel() || !st.model) return;
  orbit = { x: e.clientX, y: e.clientY, yaw: st.model.yaw, pitch: st.model.pitch };
  $("view").setPointerCapture(e.pointerId);
});
$("view").addEventListener("pointermove", (e) => {
  if (!orbit || !st.model) return;
  st.model.yaw = orbit.yaw + (e.clientX - orbit.x) * 0.01;
  st.model.pitch = Math.max(-1.5, Math.min(1.5, orbit.pitch + (e.clientY - orbit.y) * 0.01));
  if (!orbit.raf)
    orbit.raf = requestAnimationFrame(() => {
      if (orbit) orbit.raf = 0;
      render();
    });
});
for (const ev of ["pointerup", "pointercancel"])
  $("view").addEventListener(ev, () => {
    orbit = null;
  });
// Walls: model only, on the Print step (the base and infill settings are layers.js's)
$("wallCount").addEventListener("input", () => layersSoon(0));
$("support").addEventListener("change", () => layersSoon(0));
for (const ev of ["input", "change"])
  $("gOver").addEventListener(ev, () => {
    // (a third of the line width)
    $("fromOver").textContent = `default ${fmt(Math.round((lineWidthMM() / 3) * 100) / 100, 2)}`;
    if (st.model) layersSoon(0);
  });

// ---------- 3D → 2D: a line drawing of the view (after plotter.vision) ----------
// UNB.hiddenLines finds the outlines, open edges and folds sharper than the chosen angle, and keeps the parts nothing
// lies in front of. The preview can show it live; Draw this view renders it large and makes it the image to trace.
const creaseDeg = () => +$("crease").value;
function creaseUI() {
  const c = creaseDeg();
  $("creaseVal").textContent = c <= 1 ? "every fold" : `folds over ${c}°`;
}
function hlCanvas(r, lw) {
  const c = document.createElement("canvas");
  c.width = r.w;
  c.height = r.h;
  const g = c.getContext("2d");
  g.fillStyle = "#ffffff";
  g.fillRect(0, 0, r.w, r.h);
  g.strokeStyle = "#000000";
  g.lineWidth = lw;
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i < r.segs.length; i += 4) {
    g.moveTo(r.segs[i], r.segs[i + 1]);
    g.lineTo(r.segs[i + 2], r.segs[i + 3]);
  }
  g.stroke();
  return c;
}
function drawModelLines(g, cv) {
  // the preview as the drawing will come out (computed here, at the preview's size)
  const M = st.model,
    size = Math.min(cv.width, cv.height) * 0.9;
  const r = UNB.hiddenLines(M.om.tri, { yaw: M.yaw, pitch: M.pitch, size, crease: creaseDeg() });
  g.save();
  g.translate((cv.width - r.w) / 2, (cv.height - r.h) / 2);
  g.strokeStyle = css("--ink");
  g.lineWidth = Math.max(1, (window.devicePixelRatio || 1) * 1.2);
  g.lineCap = "round";
  g.beginPath();
  for (let i = 0; i < r.segs.length; i += 4) {
    g.moveTo(r.segs[i], r.segs[i + 1]);
    g.lineTo(r.segs[i + 2], r.segs[i + 3]);
  }
  g.stroke();
  g.restore();
}
$("crease").addEventListener("input", () => {
  creaseUI();
  if (!$("hlPreview").checked) $("hlPreview").checked = true;
  render();
});
$("hlPreview").addEventListener("change", render);
$("drawView").addEventListener("click", async () => {
  const M = st.model;
  if (!M) return;
  $("drawView").disabled = true;
  try {
    const r = await LAY.call("hiddenLines", [
      M.om.tri,
      { yaw: M.yaw, pitch: M.pitch, size: 1400, crease: creaseDeg() },
    ]);
    const c = hlCanvas(r, 3);
    traceUse(artKeepKind());
    ask("preset", "drawing", true); // first, so the trace already uses it (one trace, not two)
    artModelDrawing(c, `${M.name} · drawing`); // art.js: the drawing becomes the picture
    toast("Drawing made: tracing it as a line drawing");
  } catch (e) {
    if (e !== CANCELLED) toast(`Couldn't draw the view: ${(e && e.message) || "error"}`, true);
  } finally {
    $("drawView").disabled = false;
  }
});
creaseUI();
// the drawing as vectors, before any tracing: rendered at 2000 px for precision, pieces that meet joined into strokes,
// scaled to the model's size in mm (its height as set on the Print step)
async function modelViewSVG() {
  const M = st.model,
    r = await LAY.call("hiddenLines", [
      M.om.tri,
      { yaw: M.yaw, pitch: M.pitch, size: 2000, crease: creaseDeg(), pad: 0 },
    ]);
  const mm = modelScale() / r.k,
    lines = UNB.chainSegments(r.segs, 0.75).map((L) => L.map((v) => v * mm));
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const L of lines)
    for (let i = 0; i < L.length; i += 2) {
      x0 = Math.min(x0, L[i]);
      x1 = Math.max(x1, L[i]);
      y0 = Math.min(y0, L[i + 1]);
      y1 = Math.max(y1, L[i + 1]);
    }
  const shifted = lines.map((L) => L.map((v, i) => v - (i % 2 ? y0 : x0))),
    W = x1 - x0,
    H = y1 - y0;
  return {
    name: `${designSlug()}-view.svg`,
    data: UNB.exportLinesSVG(shifted, {
      W,
      H,
      margin: 5,
      pen: +$("penW").value || 0.3,
      title: `${M.name}, line drawing of a view`,
    }),
    info: `${fmt(W, 1)} × ${fmt(H, 1)} mm, ${lines.length} strokes (${r.segs.length / 4} visible edge pieces)`,
  };
}
$("drawSvg").addEventListener("click", () => exportAs("viewsvg", $("drawMsg")));

addExample(
  110,
  "skull",
  "Skull cup",
  "a 3D model",
  () => {
    // the skull itself, even with a vase, a morph or another STL in use (they kept the model: Nicolaas, 29 November
    // 2026)
    useSampleModel();
    artUse("model");
  },
  true,
  "3d",
  "M12 3c4.5 0 7 3 7 7 0 2.5-1 4-2.5 5v3h-9v-3C6 14 5 12.5 5 10c0-4 2.5-7 7-7z M9.5 10h.01M14.5 10h.01 M10.5 18v3M13.5 18v3"
);

// the ready list (export.js): does any part of the model reach out past what a bead can hold?
addReadyCheck("support", "ok", "Support is built into the line for the layers that need it.", "");
addReadyCheck(
  "overhang",
  "warn",
  "A layer of the model stands out further than the one below can hold.",
  "Turn on Support."
);
addReadyCheck("overhang-ok", "ok", "No layer stands out past what a bead can hold.", "");
addReadyCheck("overhang-in", "warn", "A layer steps in over the empty inside of a hollow model.", "Support: Slope.");
on("ready", (L, add) => {
  if (!(L.model && L.overhang) || L.vase) return;
  const step = overhangMM(),
    S = L.support,
    zAt = (k) => fmt(firstZ() + k * L.S.h, 1);
  const kind = { thin: "thin wall", slope: "slope", skirt: "flared skirt" }[$("support").value] || "flared skirt";
  // (a hollow single-wall print: a layer stepping in past its wall hangs over the empty inside; Support: Slope)
  const inward = L.overhang.inWorst > 0.02 && !(S && S.layers && $("support").value === "slope");
  if (S && S.layers)
    add(
      "ok",
      `Support (${kind}): ${S.layers} layer${S.layers === 1 ? "" : "s"} ${$("support").value === "slope" ? "sloped" : "widened"}, from ${zAt(S.from)} mm`,
      "h-layers",
      "support",
      { layers: S.layers }
    );
  else if (L.overhang.worst > step + 0.02)
    add(
      "warn",
      `Overhang: a layer steps out ${fmt(L.overhang.worst, 2)} mm at ${zAt(L.overhang.at)} mm (a bead holds ${fmt(step, 2)}): turn on Support`,
      "h-layers",
      "overhang",
      { stepMM: +L.overhang.worst.toFixed(2), holdsMM: +step.toFixed(2) }
    );
  else if (!inward) add("ok", `No overhang past ${fmt(step, 2)} mm a layer`, "h-layers", "overhang-ok");
  if (inward)
    add(
      "warn",
      `A layer steps in ${fmt(L.overhang.inWorst, 2)} mm at ${zAt(L.overhang.inAt)} mm, over the empty inside (the wall holds ${fmt(step, 2)}): Support: Slope`,
      "h-layers",
      "overhang-in",
      { stepMM: +L.overhang.inWorst.toFixed(2), holdsMM: +step.toFixed(2) }
    );
});
on("buildFile", (fmtName) => (fmtName === "viewsvg" ? modelViewSVG() : undefined)); // the line drawing of a view
// a 3D model as the art in use (the Art step, art.js): sliced on the Print step, not traced
addMapNode("art", { cards: ["h-model"] }); // (its card is on the Art tool)
addArtKind("model", {
  label: "3D object",
  radio: "srcModel",
  name: () => (st.model && st.model.name) || "",
  note: () => "A 3D model: it is sliced on the Print step.",
  apply() {
    if (!st.model) useSampleModel();
    useSource("model");
  },
});

// ---------- with a design (history.js) ----------
// A model is recognised by what it is, not by its id: the id is a counter that starts again every session, so a saved
// design could put its turns and height on a different model loaded later. The fingerprint is the model's name, its
// triangle count and its size as loaded (to 0.001), worked out once per mesh.
const modelPrints = new WeakMap();
function modelPrint(M) {
  let p = modelPrints.get(M.tri);
  if (!p) {
    const t = M.tri,
      lo = [Infinity, Infinity, Infinity],
      hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < t.length; i++) {
      const a = i % 3;
      if (t[i] < lo[a]) lo[a] = t[i];
      if (t[i] > hi[a]) hi[a] = t[i];
    }
    p = [M.name, M.n, ...hi.map((v, a) => (v - lo[a]).toFixed(3))].join("|");
    modelPrints.set(M.tri, p);
  }
  return p;
}
on("save", () => ({
  model: st.model
    ? {
        id: st.model.id,
        print: modelPrint(st.model),
        turns: { ...st.model.turns },
        heightMM: st.model.heightMM,
        cut: { ...modelCut() },
        ...Object.assign({}, ...ask("modelSave")), // (a vase made here: made again from its settings)
      }
    : null,
}));
// A design restored: its turns and height come back when the same model is loaded; the mesh itself isn't saved.
// Designs saved before the fingerprint also match by id, but only when the model's name is the same too. Returns a
// note when the model isn't the one loaded.
on("modelRestore", (s) => {
  const m = s.model;
  ask("modelRestoring", m); // (vase.js: a vase made here is made again, or steps aside)
  const same =
    st.model &&
    m &&
    !m.vase &&
    (m.print ? m.print === modelPrint(st.model) : m.id === st.model.id && s.srcLabel === st.model.name);
  if (same) {
    st.model.turns = { ...m.turns };
    st.model.om = UNB.orientMesh(st.model.tri, st.model.turns);
    st.model.heightMM = m.heightMM;
    st.model.cut = m.cut ? { ...m.cut } : { bottom: 0, top: 0 };
  } else if (m && st.model && !m.vase)
    return `made with ${s.srcLabel ? `“${s.srcLabel}”` : "another model"}: load that STL to get its turns and height back`;
  return "";
});
// what the core asks of a model
on("modelEnter", () => {
  document.body.dataset.src = "model";
  enterModel();
});
on("modelFile", loadModelFile); // an STL dropped or chosen
on("modelDraw", drawModel); // the preview
on("modelPlate", modelPlate); // its footprint on the plate
on("modelLayers", buildModelLayers); // sliced into layers
on("modelPrintedMM", printedMM); // the height it prints at
on("modelHeight", setModelHeight); // scaled evenly to a height

// ---------- the spiral base ----------
// A model's or a vase's base can spiral (the Base settings' Pattern): round the rim and in to the middle on one layer,
// up, and out again on the next, ending where the wall starts. So it takes two layers at a time: an odd number goes
// up by one. The choice is only there for a model (a drawing's base is the line's own fill).
function spiralBaseUI() {
  const sel = $("basePattern"),
    opt = sel.querySelector('option[value="spiral"]'),
    model = isModel();
  opt.hidden = opt.disabled = !model;
  if (!model && sel.value === "spiral") {
    sel.value = "rings";
    sel.dispatchEvent(new Event("input", { bubbles: true }));
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }
  const spiral = model && sel.value === "spiral",
    n = $("baseLayers");
  n.step = spiral ? 2 : 1;
  if (spiral && +n.value % 2) {
    n.value = +n.value + 1;
    n.dispatchEvent(new Event("input", { bubbles: true }));
    n.dispatchEvent(new Event("change", { bubbles: true }));
  }
}
for (const id of ["basePattern", "baseLayers"]) $(id).addEventListener("change", spiralBaseUI);
on("artUI", spiralBaseUI);
