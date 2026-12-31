"use strict";
// Print picture: a picture of what the G-code should print, put in every G-code export's zip (…-preview.png), to hold
// next to the print or send to someone (Nicolaas, 30 December 2026: "update the export to also include an image file
// of what it should print, maybe from a few angles"). One PNG: from above, at an angle and from the front, all at one
// scale, then the plate with its copies (or the side, when one copy is all there is), with the size and what it's
// printed with. Drawn from the layers the export has just stacked, so it's the same path as the G-code's, in the chosen
// chocolate's own colour on a light ground, whatever the app's view, theme, light or layer slider is set to; nothing on
// screen moves. With a graphics card it's lit like a photo (photo.js), and a second picture, …-photo.jpg, shows the
// print on a table; without one, as the app's lit beads (layers.js litBeads). Off (?off=printpicture): exports are as
// before.

const PP = { w: 1600, pad: 40, gap: 24, cellH: 520, head: 118, label: 34, foot: 40, ink: "#2b1d16", soft: "#75675d" };
// one set of what's printed: the copy, or the first of each piece (a text's lines, a molecule's or picture's parts)
function ppSet(lay, pl) {
  if (!lay.pieces) return pl.slice(0, 1);
  return lay.pieces.map((_, i) => pl.find((p) => p.piece === i)).filter(Boolean);
}
// the beads of some placements, plate mm: { segs, lapOf, offs } as litBeads takes them, no piece of line longer than
// 2 mm: litBeads draws the back of a layer first by each piece's middle, and a long wall's middle says little about
// what's in front of it
// (whole: pieces as long as the line is straight, for the photo look, which needs no such order)
function ppBeads(ps, whole) {
  const segs = [],
    lapOf = [],
    offs = [];
  for (const p of ps) {
    const S = pieceLayersOf(st.layers, p).stack,
      K = lapKeep(S, whole ? 40000 : 80000),
      O = lapOffsets(S, K);
    K.forEach((I, li) => {
      for (let q = 0; q < I.length - 1; q++) {
        const i = I[q],
          j = I[q + 1],
          o = 2 * (O.base[li] + q),
          dx = S.x[j] - S.x[i],
          dy = S.y[j] - S.y[i],
          dz = S.z[j] - S.z[i],
          n = whole ? 1 : Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
        for (let s = 0; s < n; s++) {
          for (const t of [s / n, (s + 1) / n])
            segs.push(S.x[i] + p.x + dx * t, S.y[i] + p.y + dy * t, S.z[i] + dz * t);
          lapOf.push(li);
          offs.push(O.off[o], O.off[o + 1]);
        }
      }
    });
  }
  return { segs, lapOf, offs, whole };
}
// a view's flat bounds in mm (a bead's width round them): turn (radians about the vertical), tilt (0 from the front,
// π/2 from above)
function ppView(B, turn, tilt) {
  const ca = Math.cos(turn),
    sa = Math.sin(turn),
    ce = Math.cos(tilt),
    se = Math.sin(tilt),
    proj = (x, y, z) => [x * ca - y * sa, -((x * sa + y * ca) * se + z * ce)];
  let a0 = Infinity,
    a1 = -Infinity,
    b0 = Infinity,
    b1 = -Infinity;
  for (let i = 0; i < B.segs.length; i += 3) {
    const [a, b] = proj(B.segs[i], B.segs[i + 1], B.segs[i + 2]);
    a0 = Math.min(a0, a);
    a1 = Math.max(a1, a);
    b0 = Math.min(b0, b);
    b1 = Math.max(b1, b);
  }
  // a bead is as wide as the needle and as thick as a layer: from the front its thickness shows, from above its width
  const lw = lineWidthMM(),
    bead = tilt < 0.1 ? Math.min(lw, layerHmm() * 1.15) : lw;
  // (a layer's height is its underside's: its beads' middles sit half a layer up)
  b0 -= (layerHmm() / 2) * ce;
  b1 -= (layerHmm() / 2) * ce;
  return { ca, sa, turn, tilt, proj, bead, a0: a0 - lw / 2, b0: b0 - bead / 2, w: a1 - a0 + lw, h: b1 - b0 + bead };
}
// the beads drawn in view V with its corner at X, Y, k px a mm: the photo look (photo.js), or the app's lit beads where
// the browser can't. ground: the background's [r, g, b], for the shadows on it (null: none). room: px round the view the
// shadows may fall on, at the sides and above and below
function ppDraw(g, B, V, X, Y, k, rgb, ground, side = 2, room = side) {
  if (!B.whole) return ppFlat(g, B, V, X, Y, k, rgb);
  const w = Math.ceil(V.w * k + 2 * side),
    h = Math.ceil(V.h * k + 2 * room),
    [mx, my] = V.proj(...photoBeads(B).mid),
    lens = { turn: V.turn, tilt: V.tilt, k, x: side + (mx - V.a0) * k, y: room + (my - V.b0) * k },
    pic = photoRender(B, w, h, lens, rgb, V.tilt < 0.1 ? null : ground, 700);
  if (!pic) throw new Error("the graphics card gave no picture");
  g.imageSmoothingQuality = "high";
  g.drawImage(pic, X - side, Y - room, w, h);
}
// the same as the app's lit beads (layers.js)
function ppFlat(g, B, V, X, Y, k, rgb) {
  const TP = (x, y, z) => {
    const [a, b] = V.proj(x, y, z);
    return [X + (a - V.a0) * k, Y + (b - V.b0) * k];
  };
  g.lineJoin = g.lineCap = "round";
  const turn = { az: V.turn, el: V.tilt },
    light = { mode: answer("lightDefault") || "front", from: 315 },
    c = { g, TP, B: V.bead * k, sa: V.sa, ca: V.ca, cx: 0, cy: 0, rgb, turn, light },
    top = Math.max(1, B.lapOf[B.lapOf.length - 1]);
  // from above, the beads' tops face you, not their sides: evenly lit, the lower layers darker
  if (V.tilt > 1.5) c.lit = (j, side) => 0.35 + (0.3 * B.lapOf[j]) / top + 0.2 * side;
  // level from the front, a layer's far side is right behind its near side: no streaks shining through
  if (V.tilt < 0.1) c.shine = false;
  litBeads(c, B.segs, (j) => B.lapOf[j], B.offs);
}
// The picture: a canvas (null when there are no layers to draw)
function printPicture() {
  const lay = plateNow(),
    L = st.layers;
  if (!lay || !L) return null;
  const pl = placements(lay),
    set = ppSet(lay, pl),
    whole = !!photoSetup(),
    B = ppBeads(set, whole);
  if (!B.segs.length) return null;
  // the plate may pack the copies turned (lay.angle): turned back, so the print faces the way it was designed
  const back = (-(lay.angle || 0) * Math.PI) / 180,
    tall = L.S.h + L.stack.height,
    deg = Math.PI / 180,
    // the angles the agent's pictures use (agent.js agentSnapshot3D): a flat print from high up, a tall one lower
    [turn, tilt] = isModel() ? [STACK_TURN0.az, STACK_TURN0.el] : [0, (tall >= 15 ? 25 : 65) * deg],
    many = pl.length > set.length;
  const above = ppView(B, back, Math.PI / 2),
    views = [
      ["From above", above],
      ["At an angle", ppView(B, back + turn, tilt)],
      ["From the front", ppView(B, back, 0)],
    ];
  if (!many) views.push(["From the side", ppView(B, back - Math.PI / 2, 0)]);
  const cw = (PP.w - 2 * PP.pad - PP.gap) / 2,
    k = Math.min(60, ...views.map(([, V]) => Math.min(cw / V.w, PP.cellH / V.h))), // one scale for every view
    kp = Math.min(cw / BED.w, PP.cellH / BED.h),
    row1 = Math.max(views[0][1].h, views[1][1].h) * k,
    row2 = Math.max(60, views[2][1].h * k, many ? BED.h * kp : views[3][1].h * k);
  const c = document.createElement("canvas"),
    y1 = PP.head + PP.label,
    y2 = y1 + row1 + PP.gap + PP.label;
  c.width = PP.w;
  c.height = Math.ceil(y2 + row2 + PP.gap + PP.foot);
  const g = c.getContext("2d"),
    choc = chocolateById($("chocolate").value),
    // (lifted a little: a dark chocolate's shaded side would be black)
    rgb = hexRGB(choc.color).map((v) => v + 0.1 * (255 - v)),
    text = (t, x, y, font, col) => {
      g.font = `${font} system-ui, sans-serif`;
      g.fillStyle = col;
      g.fillText(t, x, y);
    };
  // (a white chocolate on a darker ground, so it shows)
  const pale = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2] > 170;
  const back0 = pale ? "#cfc6bb" : "#f6f4f0",
    ground = hexRGB(back0);
  g.fillStyle = back0;
  g.fillRect(0, 0, c.width, c.height);
  const soft = pale ? "#4f443c" : PP.soft;
  // what it is
  const S = L.S,
    n = S.N + S.M,
    use = cartridgeUse(),
    name = ($("designName").value || "").trim() || autoName(),
    pieces = lay.pieces ? `${set.length} pieces · ` : "",
    facts = [
      `${pieces}${fmt(above.w, 1)} × ${fmt(above.h, 1)} × ${fmt(tall, 1)} mm`,
      `${n} layer${n === 1 ? "" : "s"} of ${fmt(S.h, 2)} mm`,
      `${fmt(lineWidthMM(), 2)} mm line`,
      choc.name,
      use ? `${fmt(use.total - use.purge, 1)} ml on the plate` : "",
    ].filter(Boolean);
  g.save();
  g.beginPath();
  g.rect(0, 0, PP.w - PP.pad, PP.head);
  g.clip(); // (a very long name stops at the edge)
  text(name, PP.pad, 58, "600 34px", PP.ink);
  text(facts.join("  ·  "), PP.pad, 94, "20px", soft);
  g.restore();
  // the views
  const cell = (i) => [PP.pad + (i % 2) * (cw + PP.gap), i < 2 ? y1 : y2, i < 2 ? row1 : row2];
  views.forEach(([label, V], i) => {
    const [x, y, h] = cell(i);
    ppDraw(
      g,
      B,
      V,
      x + (cw - V.w * k) / 2,
      y + (h - V.h * k) / 2,
      k,
      rgb,
      ground,
      ...(i < 2 ? [Math.min(120, (cw - V.w * k) / 2 + 10), 26] : [2])
    );
  });
  // (after the views: a shadow may reach up to a label)
  views.forEach(([label], i) => text(label, cell(i)[0], cell(i)[1] - 14, "600 18px", soft));
  if (whole) c.photo = photoPicture(B, back + (isModel() ? turn : -0.3), (tall >= 15 ? 25 : 48) * deg, rgb, ground);
  if (many) {
    // the whole plate from above, as the file prints it: each piece drawn once and put down at every place
    const [x, y, h] = cell(3),
      X = x + (cw - BED.w * kp) / 2,
      Y = y + (h - BED.h * kp) / 2,
      sets = Math.round(pl.length / set.length);
    text(
      `On the plate: ${sets} copies${lay.plates > 1 ? `, printed ${lay.plates} times for ${lay.asked}` : ""}`,
      x,
      y - 14,
      "600 18px",
      soft
    );
    g.strokeStyle = soft;
    g.lineWidth = 1.5;
    g.strokeRect(X, Y, BED.w * kp, BED.h * kp);
    for (const p0 of set) {
      const one = ppBeads([p0], whole),
        V = ppView(one, 0, Math.PI / 2),
        pic = document.createElement("canvas");
      pic.width = Math.ceil(V.w * kp) + 2;
      pic.height = Math.ceil(V.h * kp) + 2;
      ppDraw(pic.getContext("2d"), one, V, 1, 1, kp, rgb, null, 1);
      for (const p of pl)
        if (p.piece === p0.piece)
          g.drawImage(pic, X + (V.a0 + p.x - p0.x) * kp - 1, Y + (BED.h + V.b0 - (p.y - p0.y)) * kp - 1);
    }
  }
  // a length to measure by, for the views at one scale
  const bar = [50, 20, 10, 5, 2].find((v) => v * k <= 260) || 1,
    by = c.height - 24;
  g.fillStyle = PP.ink;
  g.fillRect(PP.pad, by - 6, bar * k, 4);
  text(`${bar} mm`, PP.pad + bar * k + 10, by, "18px", PP.ink);
  const say = "Drawn from the G-code's own path; not a photo of a print";
  g.textAlign = "right";
  text(say, PP.w - PP.pad, by, "18px", soft);
  return c;
}
// in the export's zip, after the G-code (export.js exportBundle); a picture that can't be drawn never holds back the
// G-code
on("exportFiles", (fmtName) => {
  if (fmtName !== "gcode") return null;
  try {
    let c;
    try {
      c = printPicture();
    } catch (e) {
      if (!photoGL) throw e;
      console.warn("the photo look failed, drawing the app's lit beads instead:", e);
      photoGL = false;
      c = printPicture();
    }
    if (!c) return null;
    const file = (name, dataURL, what) => ({ name, data: dataURLBytes(dataURL), dataURL, what }),
      out = [
        file(
          `${designSlug()}-preview.png`,
          c.toDataURL("image/png"),
          "what it should print: from above, at an angle and from the front, with its size"
        ),
      ];
    if (c.photo)
      out.push(
        file(
          `${designSlug()}-photo.jpg`,
          c.photo.toDataURL("image/jpeg", 0.92),
          "the print rendered like a photo (made by Unbroken, not a photo of a real print)"
        )
      );
    return out;
  } catch (e) {
    console.error("the print's picture couldn't be drawn:", e);
    return null;
  }
});
