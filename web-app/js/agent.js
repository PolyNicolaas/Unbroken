// Unbroken · web app · agent.js
// window.unbroken: the app driven from outside, by an agent, a script or a test, the way a person drives it, without
// reaching into the app's own functions and fields. Every call works through the same controls a person uses (so the
// app reacts exactly as it would to a click), waits until the app is ready, and answers with plain data. AGENT.md lists
// the calls; docs/AGENT-PLAYBOOK.md says how an agent uses them. Loaded after main.js (which keeps body[data-state]).
// Plain script (not a module) so the app also works opened straight from disk.
"use strict";

// a control set as a person would: its value, then the events its listeners wait for
function agentSet(id, v) {
  const el = $(id);
  if (!el) throw new Error(`no control #${id}`);
  if (el.type === "checkbox" || el.type === "radio") el.checked = !!v;
  else el.value = v;
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}
// a <select> by its value, or by part of an option's text ("18G", "0.84", "Dark")
function agentPick(id, v) {
  const el = $(id),
    s = String(v).toLowerCase(),
    o =
      [...el.options].find((o) => o.value === String(v)) ||
      [...el.options].find((o) => o.textContent.toLowerCase().includes(s));
  if (!o)
    throw new Error(
      `#${id} has no option "${v}" (options: ${[...el.options].map((o) => o.textContent.trim()).join(", ")})`
    );
  agentSet(id, o.value);
}
const agentReady = (ms) => window.unbroken.whenReady(ms);

// The settings unbroken.set() knows, in the order they're applied (what the design is before how it's traced, the
// size last, since the size follows the trace). Values are what a person would pick; numbers in mm where they're mm.
const AGENT_SETTINGS = [
  ["madeFor", (v) => agentSet(/plot/i.test(v) ? "artForPlot" : "artForPrint", true)],
  ["input", (v) => artUse(v)], // "picture", "text", "pattern", "molecule", "model"
  ["text", (v) => agentSet("textIn", v)],
  ["font", (v) => agentPick("font", v)],
  ["needle", (v) => agentPick("needle", v)],
  ["chocolate", (v) => agentPick("chocolate", v)],
  ["style", (v) => agentSet(/outline|edge/i.test(v) ? "modeOutline" : "modeCenter", true)],
  ["threshold", (v) => agentSet("sens", v)], // −60 … 60: higher takes in lighter parts
  ["smoothing", (v) => agentSet("blur", v)], // the Smoothing slider, 0 … 30 (tenths of a working pixel)
  ["ignoreSpecks", (v) => agentSet("minLen", v)], // 0 … 200
  ["fillNarrowGaps", (v) => agentSet("fillNarrow", v)], // an outline for a printer: gaps too narrow for the needle filled
  ["dropFarAway", (v) => agentSet("far", v)], // 0 … 40 (% of the picture)
  ["looseEnds", (v) => agentPick("loose", v)],
  ["cornersMM", (v) => agentSet("corner", Math.round(+v * 10))], // Round corners, radius in mm (0 = off)
  ["crossings", (v) => agentPick("uncross", v)],
  ["allowOverlaps", (v) => agentSet("overlaps", v)],
  ["lineGapMM", (v) => agentSet("lineGapMM", v)], // between lines, on top of the line width
  // (the drawing's width, as it always was; the Width box shows the size as printed since v171)
  ["widthMM", (v) => (st.text ? scaleText(+v / st.outW) : setSize(+v, true))],
  ["pieces", (v) => agentSet("picPieces", v === true || /piece/i.test(v) ? "pieces" : "one")], // a picture: a file a piece
  ["splitMM", (v) => agentSet("picSplit", v)], // a picture in pieces: split at gaps of (mm)
  [
    "heightMM",
    (v) => {
      const W = st.bh ? (+v * st.bw) / st.bh : +v;
      if (st.text) scaleText(W / st.outW);
      else setSize(W, true);
    },
  ],
  ["letterHeightMM", (v) => agentSet("capH", v)],
  [
    "fitInside",
    ([w, h]) => {
      $("fitW").value = w;
      $("fitH").value = h;
      $("fitBtn").click();
    },
  ],
  ["terms", (v) => (v === "auto" ? $("auto").click() : agentSet("terms", agentTermsSlider(+v)))],
  ["copies", (v) => agentSet("copies", v)],
  ["printHeightMM", (v) => agentSet("printHeightMM", v)],
  // a base under the walls (Layers: Base)
  ["baseLayers", (v) => agentSet("baseLayers", v)], // 0: none
  ["baseDensity", (v) => agentSet("baseDensity", v)], // %, 0 … 125
  ["basePattern", (v) => agentPick("basePattern", v)], // "lines" or "rings"
  ["baseCover", (v) => agentPick("baseCover", v)], // "outline" (the whole outline) or "inside"
  ["baseTurn", (v) => agentSet("baseTurn", v)], // rows turn 90° every … layers
  // ties: struts across the gaps between parts, for a large print (Layers: Ties)
  ["ties", (v) => agentSet("ties", v)],
  ["tieMaxMM", (v) => agentSet("tieMax", v)], // the longest tie, 2 … 20
  ["tieEveryMM", (v) => agentSet("tieEvery", v)], // ties at least … apart, 4 … 40
  ["tiesInsideLetters", (v) => agentSet("tieInside", v)], // ties across a letter's own notch or opening too
  ["tiesStandUp", (v) => agentSet("tieStand", v)], // a piece that stands up (a cake topper): ties row to row first
  ["name", (v) => agentSet("designName", v)],
];
// every setting set() knows: the core's, then the features' (addAgentSetting, state.js: a vase's after the line's), the
// name last
const agentSettingsAll = () => {
  const core = AGENT_SETTINGS.filter(([n]) => n !== "name");
  return [...core, ...AGENT_MORE.settings, ...AGENT_SETTINGS.filter(([n]) => n === "name")];
};
// the Complexity slider's position for a term count (controls.js maps it back the same way)
const agentTermsSlider = (n) =>
  Math.max(0, Math.min(1000, Math.round((1000 * Math.log(Math.max(2, n) / 2)) / Math.log(st.Nmax / 2))));

// The picture's parts: the ink's separate shapes (8-connected), grouped into bands and the groups side by side within
// them (below), each with its box and its size in mm when the whole picture's ink is widthMM wide (default: the size
// now, without a selection).
// strokeMM is the parts' typical stroke width (twice the ink's area over its outline), the number to hold against the
// needle: strokes under about two line spacings wobble or blob when traced (docs/AGENT-PLAYBOOK.md).
function agentParts(o = {}) {
  const src = st.source;
  if (!src || !src.getContext) return { parts: [], note: "no picture" };
  const k = Math.min(1, 900 / Math.max(src.width, src.height)),
    w = Math.max(1, Math.round(src.width * k)),
    h = Math.max(1, Math.round(src.height * k)),
    c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.drawImage(src, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data,
    light = $("invert") && $("invert").checked,
    ink = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const v = (d[4 * i] + d[4 * i + 1] + d[4 * i + 2]) / 3;
    ink[i] = light ? v > 160 : v < 160;
  }
  const P = inkParts(ink, w, h, {
    widthMM: +o.widthMM || (st.sel ? null : st.outW) || null,
    bandGapMM: o.bandGapMM,
    sideGapMM: o.sideGapMM,
  });
  if (!P) return { parts: [], note: "no ink found" };
  const { mmPerPx, big, groups } = P,
    widthMM = mmPerPx ? +((P.all.x1 - P.all.x0 + 1) * mmPerPx).toFixed(1) : null;
  const mm = (px) => (mmPerPx ? +(px * mmPerPx).toFixed(1) : null);
  const parts = groups.map((G) => ({
    box: [G.x0 / w, G.y0 / h, (G.x1 + 1) / w, (G.y1 + 1) / h].map((v) => +v.toFixed(4)), // fractions of the picture
    widthMM: mm(G.x1 - G.x0 + 1),
    heightMM: mm(G.y1 - G.y0 + 1),
    strokeMM: mm((2 * G.area) / Math.max(1, G.edge)),
    shapes: G.shapes,
    share: +(G.area / big.reduce((s, C) => s + C.area, 0)).toFixed(3), // of all the ink
  }));
  return {
    widthMM,
    bandGapMM: mmPerPx ? +o.bandGapMM || 1 : null,
    sideGapMM: mmPerPx ? +o.sideGapMM || "a fifth of each band's height, at least 4" : null,
    parts,
  };
}

// The printed line seen from above, drawn at a fixed scale (pxPerMM), as a PNG data URL: what a person would see if
// the print were laid on paper. A text printed as a piece per line shows its pieces as laid out. For option sheets:
// two snapshots at the same pxPerMM compare sizes truly.
function agentSnapshot(o = {}) {
  if (isModel() || o.view === "3d") return agentSnapshot3D(o);
  const ppm = +o.pxPerMM || 8,
    margin = (o.marginMM ?? 2) * ppm,
    lw = lineWidthMM() * ppm,
    lines = [];
  const lay = plateNow();
  if (lay && lay.pieces) {
    const set = lay.placed.slice(0, lay.pieces.length);
    for (const p of set) {
      const q = lay.pieces[p.piece].local;
      lines.push({ x: Array.from(q.x, (v) => v + p.x), y: Array.from(q.y, (v) => v + p.y) });
    }
  } else {
    const d = designMM();
    if (!d) return null;
    const f = st.final,
      x = [],
      y = [];
    for (let i = 0; i < f.re.length; i++) {
      x.push((f.re[i] - d.b.x0) * d.k);
      y.push((d.b.y1 - f.im[i]) * d.k);
    }
    lines.push({ x, y, closed: !st.open });
  }
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const L of lines)
    for (let i = 0; i < L.x.length; i++) {
      x0 = Math.min(x0, L.x[i]);
      x1 = Math.max(x1, L.x[i]);
      y0 = Math.min(y0, L.y[i]);
      y1 = Math.max(y1, L.y[i]);
    }
  const c = document.createElement("canvas");
  c.width = Math.ceil((x1 - x0) * ppm + lw + 2 * margin);
  c.height = Math.ceil((y1 - y0) * ppm + lw + 2 * margin);
  const g = c.getContext("2d");
  g.fillStyle = o.background || "#f6f4f0";
  g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = o.color || "#5b3a29";
  g.lineWidth = lw;
  g.lineJoin = g.lineCap = "round";
  const X = (v) => margin + lw / 2 + (v - x0) * ppm,
    Y = (v) => margin + lw / 2 + (y1 - v) * ppm; // y up in mm, down on the canvas
  for (const L of lines) {
    g.beginPath();
    L.x.forEach((v, i) => (i ? g.lineTo(X(v), Y(L.y[i])) : g.moveTo(X(v), Y(L.y[i]))));
    if (L.closed) g.closePath();
    g.stroke();
  }
  return {
    png: c.toDataURL("image/png"),
    widthMM: +(x1 - x0 + lineWidthMM()).toFixed(1),
    heightMM: +(y1 - y0 + lineWidthMM()).toFixed(1),
    pxPerMM: ppm,
  };
}

// A 3D shape (or a flat print with view: "3d") seen as the Print step's 3D layers view shows it (solid, as printed: each line a lit bead of chocolate,
// once the layers are built), as a PNG data URL. Not to a fixed
// scale like a line's snapshot: the view fits the shape, so compare shapes by the sizes given with it.
async function agentSnapshot3D(o = {}) {
  const was = $("viewChoc").checked ? null : document.querySelector('input[name="view"]:checked');
  setStage("layers");
  await agentReady();
  // (the solid beads come once the layers are built: until then the view shows the shape's lines)
  for (let i = 0; i < 600 && readyItems().some((r) => /still being worked out/i.test(r.text)); i++)
    await new Promise((r) => setTimeout(r, 100));
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  // the angle: turn (degrees about the vertical) and tilt (0 side on, 90 straight down). A flat print (a picture or
  // text in layers) starts at a slight angle, so its depth shows (Nicolaas, 1 December 2026); a 3D shape at the view's
  // own. Solid, and not From above, while it's taken; all put back after.
  const flat = !isModel(),
    keep = { az: stackTurn.az, el: stackTurn.el, above: $("pvAbove").checked, solid: $("pvSolid").checked },
    deg = Math.PI / 180;
  stackTurn.az = o.turn != null ? +o.turn * deg : flat ? 0 : STACK_TURN0.az;
  stackTurn.el = o.tilt != null ? Math.max(0, Math.min(90, +o.tilt)) * deg : flat ? 65 * deg : STACK_TURN0.el;
  $("pvAbove").checked = o.tilt >= 90;
  $("pvSolid").checked = true;
  if (typeof drawStack === "function") drawStack();
  const c = $("stackView"), // (the 3D layers view's own canvas, over the line's)
    s =
      st.model && st.model.om
        ? st.model.om.size
        : st.final
          ? [printedW(st.outW), printedH(st.outW), +$("printHeightMM").value || 0]
          : null;
  // (on a plain ground: the view's own is see-through)
  const g = document.createElement("canvas");
  g.width = c.width;
  g.height = c.height;
  const x = g.getContext("2d");
  x.fillStyle = o.background || "#f6f4f0";
  x.fillRect(0, 0, g.width, g.height);
  x.drawImage(c, 0, 0);
  const out = {
    png: g.toDataURL("image/png"),
    view: "3d",
    sizeMM: s ? s.map((v) => +v.toFixed(1)) : null, // width, depth, height
  };
  Object.assign(stackTurn, { az: keep.az, el: keep.el });
  $("pvAbove").checked = keep.above;
  $("pvSolid").checked = keep.solid;
  drawStack();
  if (o.back !== false && was) {
    was.checked = true;
    was.dispatchEvent(new Event("change", { bubbles: true }));
  }
  return out;
}
// an STL's (or any model's no feature describes): its name and size
const agentModelStatus = () =>
  st.model
    ? {
        kind: "model",
        name: st.model.name || null,
        sizeMM: st.model.om ? st.model.om.size.map((v) => +v.toFixed(1)) : null,
      }
    : null;

// Export a file: "gcode" (the Print step's G-code, zipped), "dxf" (DXF for choc OS) or "svg" (the pen plotter's page).
// download: false gives the file's contents instead of saving it (G-code as text). A ready list with a red line isn't
// exported unless anyway: true, as Export G-code asks for a second click.
async function agentExport(kind = "gcode", o = {}) {
  const fmtName = { gcode: "gcode", dxf: "chocdxf", svg: "svg" }[kind];
  if (!fmtName) throw new Error(`export: "${kind}" isn't gcode, dxf or svg`);
  if (fmtName !== "svg" && !layersWanted()) setStage("plate"); // the G-code needs the layers
  await agentReady();
  if (fmtName === "gcode") {
    const bad = readyUI().filter((r) => r.lvl === "bad");
    if (bad.length && !o.anyway) return { ok: false, notReady: bad.map((r) => r.text) };
  }
  if (o.download === false) {
    const f = await buildFile(fmtName);
    if (f.files) return { ok: true, name: f.name, info: f.info, files: f.files }; // a picture in pieces: a file each
    return {
      ok: true,
      name: f.text ? f.inner : f.name,
      info: f.info,
      text: f.text || (typeof f.data === "string" ? f.data : null),
    };
  }
  const msg = fmtName === "svg" ? $("exportMsg") : $("gcodeMsg");
  await exportAs(fmtName, msg);
  const t = (msg.textContent || "").trim();
  return { ok: /^Exported/.test(t), message: t };
}

// where an agent starts (llms.txt, written by source/tools/manual.js): the playbook, the calls, the manual
const AGENT_GUIDE = {
  start: "llms.txt",
  playbook: "manual/AGENT-PLAYBOOK.md",
  calls: "manual/AGENT.md",
  manual: "manual/MANUAL.md",
  note: "Read the playbook before making anything for a person. Never send a file to a printer: export it for them to check.",
};
window.unbroken = {
  // where to read how to use the app: links beside this page (the playbook first)
  guide() {
    const abs = (f) => new URL(f, location.href).href;
    return { ...Object.fromEntries(Object.entries(AGENT_GUIDE).map(([k, v]) => [k, k === "note" ? v : abs(v)])) };
  },
  // what's on screen, as data
  status() {
    const e = st.err,
      sc = st.final ? scale() : 0,
      lifted = answer("lineLifts"),
      ready = st.final || isModel() ? readyItems() : [];
    return {
      guide: "window.unbroken.guide(): the agent playbook and calls",
      state: document.body.dataset.state,
      waiting: +(document.body.dataset.waiting || 0), // changes held for ▶ Update (Live off)
      version: $("appVersion").textContent,
      madeFor: artForPlot() ? "pen plotter" : "printer",
      input: st.art ? st.art.kind : null,
      source: st.srcLabel || null,
      selection: st.sel ? true : false,
      name: $("designName").value.trim() || null,
      trace: st.final
        ? {
            style: $("modeOutline").checked ? "outline" : "centerline",
            terms: st.N,
            errorMM: e ? +(e.score * sc).toFixed(3) : null,
            connectors: Math.max(0, (st.connRuns || 0) - (lifted ? lifted.n : 0)),
            threshold: +$("sens").value,
            smoothing: $("blurVal").textContent,
            smoothingSlider: +$("blur").value,
          }
        : null,
      size: st.final
        ? {
            widthMM: +st.outW.toFixed(1),
            heightMM: +(st.bw ? (st.outW * st.bh) / st.bw : 0).toFixed(1),
            asPrintedMM: [+printedW(st.outW).toFixed(1), +printedH(st.outW).toFixed(1)],
            pickedByApp: sizePicked,
          }
        : null,
      line: {
        widthMM: lineWidthMM(),
        spacingMM: st.spacing,
        needle: $("needle").selectedOptions[0]?.textContent.trim() || null,
      },
      pieces:
        heard("piecesOn") && answer("piecesOn") && st.pieces
          ? st.pieces.list.map((D) => ({
              name: D.name,
              widthMM: +(D.outW || 0).toFixed(1),
              terms: D.N,
              open: D.open,
            }))
          : null,
      // the print's layers, as last built (the Print step), and what changed the walls' line (ties)
      layers: st.layers && !artForPlot() ? $("layerInfo").textContent.trim() || null : null,
      ties:
        st.layers && st.layers.wallChange
          ? {
              count: st.layers.wallChange.count,
              addedMMPerLayer: Math.round(st.layers.wallChange.addedMM),
              leftOut: (st.layers.wallChange.skipped || []).length,
            }
          : null,
      // a 3D shape (a vase, a morph, a relief, an STL): what it is and its size, from the feature that made it
      shape: isModel() ? answer("agentStatus") || agentModelStatus() : null,
      ready: ready.map((r) => ({ level: r.lvl, text: r.text })),
      lastExport: ($("gcodeMsg").textContent || "").trim() || null,
    };
  },
  // resolves with status() once the app is ready (or empty); rejects after ms
  whenReady(ms = 120000) {
    const t0 = Date.now();
    return new Promise((res, rej) => {
      const go = () =>
        ["ready", "empty"].includes(document.body.dataset.state)
          ? res(window.unbroken.status())
          : Date.now() - t0 > ms
            ? rej(new Error("still working after " + ms + " ms"))
            : setTimeout(go, 150);
      setTimeout(go, 300);
    });
  },
  // a picture from a link (the site must let other pages load it)
  async open(url) {
    const ok = await loadURL(url);
    return ok ? agentReady() : { ok: false, message: $("chip").textContent };
  },
  // settings by name (AGENT.md lists them); applied in a sensible order, then waits for the app
  async set(s = {}) {
    const all = agentSettingsAll(),
      unknown = Object.keys(s).filter((k) => !all.some(([n]) => n === k));
    if (unknown.length) throw new Error(`unknown setting${unknown.length > 1 ? "s" : ""}: ${unknown.join(", ")}`);
    for (const [n, fn] of all)
      if (n in s) {
        fn(s[n]);
        ask("runNow"); // a change held for a press (features/live) is run: an agent's settings are meant to apply
        await agentReady(); // each step settled before the next (a new input, a new trace, a new size)
      }
    return agentReady();
  },
  // trace only part of the picture: [x0, y0, x1, y1] as fractions of it (parts() gives boxes like that), or null for
  // the whole picture
  async select(box) {
    if (box && (box.length !== 4 || box.some((v) => !(v >= 0 && v <= 1))))
      throw new Error("select: a box is [x0, y0, x1, y1], each 0 … 1");
    applySel(
      box
        ? [
            [box[0], box[1]],
            [box[2], box[1]],
            [box[2], box[3]],
            [box[0], box[3]],
          ]
        : null
    );
    return agentReady();
  },
  parts: (o) => agentParts(o),
  // Optimize tracing; keep: false puts the settings back after seeing what it would change
  async optimize(o = {}) {
    if (!heard("optimize")) return { ok: false, message: "Optimize tracing is switched off" };
    await agentReady();
    const r = await answer("optimize", o);
    return { ...r, status: await agentReady() };
  },
  export: (kind, o) => agentExport(kind, o),
  // the design as data: the same as File → Save design's file (keep it to come back to an option)
  async save() {
    await agentReady();
    return designFile();
  },
  // a design from save() (or a .unbroken.json file's contents) back on screen; one undoable step, as Open design
  async load(file) {
    const ok = await openDesignData(typeof file === "string" ? JSON.parse(file) : file, "the design");
    if (!ok) return { ok: false, message: ($("toast") && $("toast").textContent) || "the design didn't open" };
    return agentReady();
  },
  snapshot: (o) => agentSnapshot(o),
  // which view the Print step shows: "line", "plate", "layers" (or "page" for the plotter)
  async view(v) {
    setStage(v);
    return agentReady();
  },
};
// the features' own calls (addAgentCall, state.js): make() from the 3D menu, …
Object.assign(window.unbroken, AGENT_MORE.calls);
// (an agent driving the page in a browser often reads the console: say where the guide is)
console.info("Unbroken: AI agents, start with window.unbroken.guide() (llms.txt: the agent playbook and the calls).");
