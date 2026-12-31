"use strict";
// Print picture, the photo look (Nicolaas, 30 December 2026: "is there a way to allow them to be rendered to a photo
// image?"): the beads as real 3D shapes, lit like a product photo. Every piece of the line is a rounded, squashed bead
// (the needle's width across, a layer thick), drawn once into position and normal pictures (WebGL2), then lit by many
// lights in turn, each with its own shadows: half of them a soft lamp at the upper left, half the light from all
// round, which gives soft shadows and the darkness in the grooves. The ground is the picture's own background with the
// shadows on it. Used by printpicture.js. It needs a graphics card: without one (a test's or an agent's browser on a
// server) the same picture takes 10–50 s, so printpicture.js draws the app's lit beads then, and no photo.
let photoAnyCard = false; // true: without a graphics card too, however long it takes (the tests)

const PHOTO_VS = `#version 300 es
in vec4 a; in vec3 p0, p1; in vec4 d; // a: which end, cos and sin round the bead, the end cap's angle
uniform mat4 M; uniform vec2 r; out vec3 P, N;
void main() {
  vec2 q = mix(d.xy, d.zw, a.x); q = length(q) > 1e-6 ? normalize(q) : vec2(1, 0);
  vec3 T = vec3(q, 0), S = vec3(-q.y, q.x, 0), Z = vec3(0, 0, 1);
  float c = cos(a.w), s = sin(a.w);
  P = mix(p0, p1, a.x) + S * r.x * a.y * c + Z * r.y * a.z * c + T * r.x * s;
  N = S * a.y * c / r.x + Z * a.z * c / r.y + T * s / r.x;
  gl_Position = M * vec4(P, 1);
}`;
const PHOTO_GBUF = `#version 300 es
precision highp float; in vec3 P, N; uniform float kind;
layout(location = 0) out vec4 oP; layout(location = 1) out vec4 oN;
void main() { oP = vec4(P, kind); oN = vec4(normalize(N), 1); }`;
const PHOTO_NONE = `#version 300 es
precision highp float; void main() {}`;
const PHOTO_GROUND = `#version 300 es
in vec2 g; uniform mat4 M; out vec3 P, N;
void main() { P = vec3(g, 0); N = vec3(0, 0, 1); gl_Position = M * vec4(P, 1); }`;
const PHOTO_FULL = `#version 300 es
in vec2 g; out vec2 uv; void main() { uv = g * 0.5 + 0.5; gl_Position = vec4(g, 0, 1); }`;
// one light: its share of diffuse light (r) and of sheen (g), where its shadow map says it reaches
const PHOTO_LIGHT = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec2 uv; uniform sampler2D tP, tN; uniform sampler2DShadow sh; uniform mat4 LM;
uniform vec3 L, eye, toEye; uniform float lamp, bias; out vec4 o;
void main() {
  vec4 p = texture(tP, uv); if (p.w < 0.5) discard;
  vec3 N = normalize(texture(tN, uv).xyz), V = length(toEye) > 0.5 ? toEye : normalize(eye - p.xyz);
  float nl = dot(N, L);
  if (lamp > 0.5 && nl <= 0.0) discard;
  vec3 q = (LM * vec4(p.xyz + N * bias, 1)).xyz * 0.5 + 0.5;
  float v = 1.0;
  if (all(greaterThan(q, vec3(0))) && all(lessThan(q, vec3(1)))) {
    // four looks round the point, turned from pixel to pixel; wider on the ground, where few lights would show as steps
    float e = p.w > 1.5 ? 0.007 : 1.4 / float(textureSize(sh, 0).x), t = 6.2832 * fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(0.06711, 0.00584))) + L.x * 7.0);
    vec2 s = e * vec2(cos(t), sin(t)), u = 0.55 * vec2(-s.y, s.x);
    v = 0.25 * (texture(sh, q + vec3(s, 0)) + texture(sh, q - vec3(s, 0)) + texture(sh, q + vec3(u, 0)) + texture(sh, q - vec3(u, 0)));
  }
  float dif = lamp > 0.5 ? 1.05 * nl : 1.1 * max(nl, 0.0);
  vec3 H = normalize(L + V); float nh = max(dot(N, H), 0.0), a2 = 0.035, k = nh * nh * (a2 - 1.0) + 1.0;
  float spec = p.w < 1.5 && nl > 0.0 ? (0.045 + 0.95 * pow(1.0 - max(dot(V, H), 0.0), 5.0)) * a2 / (k * k) * nl * (lamp > 0.5 ? 0.35 : 0.3) : 0.0;
  o = vec4(v * dif, v * spec, dif, 1);
}`;
// the lights added up, as a colour: chocolate, or the background darkened by the share of light it lost
const PHOTO_OUT = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D tP, tA; uniform vec3 choc, ground; uniform float n, fade; out vec4 o;
void main() {
  float w = texture(tP, uv).w; if (w < 0.5) { o = vec4(0); return; }
  vec3 l = texture(tA, uv).rgb / n, c;
  if (w < 1.5) { c = choc * (0.14 + l.r) + l.g; // (0.14: light the chocolate and table throw back)
    c = c / (1.0 + max(0.0, max(c.r, max(c.g, c.b)) - 0.8)); }
  else {
    vec2 m = min(uv, 1.0 - uv) / fade; // (no edge where the picture meets the page)
    c = ground * mix(1.0, 0.25 + 0.75 * l.r / max(l.b, 1e-4), smoothstep(0.0, 1.0, min(1.0, min(m.x, m.y))));
  }
  o = vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)), 1);
}`;
let photoGL = null; // the renderer, kept; false when the browser can't
function photoSetup() {
  if (photoGL !== null && !(photoGL && photoGL.gl.isContextLost())) return photoGL;
  photoGL = false;
  const cv = document.createElement("canvas"),
    gl = cv.getContext("webgl2", {
      premultipliedAlpha: false,
      antialias: false,
      failIfMajorPerformanceCaveat: !photoAnyCard,
    });
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) return false;
  // (some browsers don't own up to having no card: the renderer's name does)
  const info = gl.getExtension("WEBGL_debug_renderer_info"),
    card = gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
  if (!photoAnyCard && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(card)) return false;
  const prog = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ]) {
      const h = gl.createShader(t);
      gl.shaderSource(h, s);
      gl.compileShader(h);
      gl.attachShader(p, h);
    }
    ["a", "p0", "p1", "d", "g"].forEach((n, i) => gl.bindAttribLocation(p, i, n));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("photo look: " + gl.getProgramInfoLog(p));
    const u = {};
    return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) };
  };
  // a bead: 8 sides, a rounded cap at each end
  const SIDES = 8,
    rings = [
      [0, -1.4],
      [0, -0.75],
      [0, 0],
      [1, 0],
      [1, 0.75],
      [1, 1.4],
    ],
    v = [],
    ix = [];
  rings.forEach(([t, f], i) => {
    for (let s = 0; s <= SIDES; s++) {
      const q = (2 * Math.PI * s) / SIDES;
      v.push(t, Math.cos(q), Math.sin(q), f);
      if (i && s) {
        const b = i * (SIDES + 1) + s,
          a = b - SIDES - 1;
        ix.push(a - 1, a, b - 1, a, b, b - 1);
      }
    }
  });
  const buf = (type, data) => {
    const b = gl.createBuffer();
    gl.bindBuffer(type, b);
    gl.bufferData(type, data, gl.STATIC_DRAW);
    return b;
  };
  const bead = gl.createVertexArray();
  gl.bindVertexArray(bead);
  buf(gl.ARRAY_BUFFER, new Float32Array(v));
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix));
  const inst = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, inst);
  for (const [i, n, o] of [
    [1, 3, 0],
    [2, 3, 12],
    [3, 4, 24],
  ]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, o);
    gl.vertexAttribDivisor(i, 1);
  }
  const quad = gl.createVertexArray();
  gl.bindVertexArray(quad);
  const quadBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
  gl.enableVertexAttribArray(4);
  gl.vertexAttribPointer(4, 2, gl.FLOAT, false, 0, 0);
  photoGL = {
    gl,
    cv,
    bead,
    inst,
    count: ix.length,
    quad,
    quadBuf,
    gbuf: prog(PHOTO_VS, PHOTO_GBUF),
    ground: prog(PHOTO_GROUND, PHOTO_GBUF),
    depth: prog(PHOTO_VS, PHOTO_NONE),
    light: prog(PHOTO_FULL, PHOTO_LIGHT),
    out: prog(PHOTO_FULL, PHOTO_OUT),
    sent: null,
  };
  return photoGL;
}
// the beads for the graphics card: each piece's ends and the way the line runs there (shared with the next piece where
// the line bends gently, so a curve is smooth; its own at a corner, which the round caps fill)
function photoBeads(B) {
  if (B.photo) return B.photo;
  const s = B.segs,
    m = s.length / 6,
    out = new Float32Array(10 * m),
    dir = (j) => {
      const x = s[6 * j + 3] - s[6 * j],
        y = s[6 * j + 4] - s[6 * j + 1],
        l = Math.hypot(x, y) || 1;
      return [x / l, y / l];
    },
    meet = (a, b) => a >= 0 && b < m && [0, 1, 2].every((c) => Math.abs(s[6 * a + 3 + c] - s[6 * b + c]) < 1e-6);
  const h = layerHmm();
  for (let j = 0; j < m; j++) {
    const D = dir(j),
      end = (k, joined) => {
        const E = joined ? dir(k) : D;
        return E[0] * D[0] + E[1] * D[1] > 0.6 ? [E[0] + D[0], E[1] + D[1]] : D;
      };
    for (let c = 0; c < 6; c++) out[10 * j + c] = s[6 * j + c] + (c % 3 === 2 ? h / 2 : 0);
    out.set(end(j - 1, meet(j - 1, j)), 10 * j + 6);
    out.set(end(j + 1, meet(j, j + 1)), 10 * j + 8);
  }
  const lo = [Infinity, Infinity, 0],
    hi = [-Infinity, -Infinity, 0];
  for (let i = 0; i < s.length; i++) {
    lo[i % 3] = Math.min(lo[i % 3], s[i]);
    hi[i % 3] = Math.max(hi[i % 3], s[i]);
  }
  hi[2] += h;
  const mid = lo.map((v, i) => (v + hi[i]) / 2),
    R = Math.hypot(...hi.map((v, i) => v - lo[i])) / 2 + lineWidthMM();
  return (B.photo = { data: out, n: m, mid, R, h });
}
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// a column-major matrix from rows (each [x, y, z, 1] weights)
const rows4 = (r) => new Float32Array([0, 1, 2, 3].flatMap((c) => r.map((q) => q[c])));
// Light a view of the beads B: w × h px; lens: { turn, tilt, k (px a mm), x, y (px of the plate's middle point mid) } level
// on, or with { dist, fov } through a lens. rgb the chocolate's, ground the background's [r, g, b] or null (see-through).
// ms: about how long to spend; more lights make smoother shadows. Answers a canvas, good until the next call, or null.
function photoRender(B, w, h, lens, rgb, ground, ms) {
  const G = photoSetup();
  if (!G) return null;
  const { gl, cv } = G,
    F = photoBeads(B),
    SS = Math.min(3, Math.sqrt((G.slow ? 2e6 : 6e6) / (w * h))), // (drawn finer, for clean edges; within a tablet's memory)
    W = Math.round(w * SS),
    H = Math.round(h * SS),
    ca = Math.cos(lens.turn),
    sa = Math.sin(lens.turn),
    ce = Math.cos(lens.tilt),
    se = Math.sin(lens.tilt),
    X = [ca, -sa, 0], // right, up and towards the viewer
    Y = [sa * se, ca * se, ce],
    T = [-sa * ce, -ca * ce, se];
  cv.width = W;
  cv.height = H;
  let M,
    eye = [0, 0, 0],
    toEye = T;
  const at = lens.mid || F.mid;
  if (lens.dist) {
    const f = 1 / Math.tan(lens.fov / 2),
      near = Math.max(1, lens.dist - 4 * F.R),
      far = lens.dist + 12 * F.R;
    eye = at.map((v, i) => v + T[i] * lens.dist);
    toEye = [0, 0, 0];
    const row = (v, s, t) => [...v.map((q) => q * s), -vdot(v, eye) * s + t];
    M = rows4([
      row(X, (f * h) / w, 0),
      row(Y, f, 0),
      row(T, -(far + near) / (far - near), (-2 * far * near) / (far - near)),
      row(T, -1, 0),
    ]);
  } else {
    const sx = (2 * lens.k) / w,
      sy = (2 * lens.k) / h,
      far = 6 * F.R;
    M = rows4([
      [...X.map((q) => q * sx), -vdot(X, at) * sx + (2 * lens.x) / w - 1],
      [...Y.map((q) => q * sy), -vdot(Y, at) * sy + 1 - (2 * lens.y) / h],
      [...T.map((q) => -q / far), vdot(T, at) / far],
      [0, 0, 0, 1],
    ]);
  }
  const made = [],
    tex = (fmt, tw, th, compare) => {
      const t = gl.createTexture();
      made.push(() => gl.deleteTexture(t));
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texStorage2D(gl.TEXTURE_2D, 1, fmt, tw, th);
      const q = compare ? gl.LINEAR : gl.NEAREST;
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, q);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, q);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (compare) gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      return t;
    },
    target = (colors, depth) => {
      const f = gl.createFramebuffer();
      made.push(() => gl.deleteFramebuffer(f));
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      colors.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
      if (depth) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0);
      gl.drawBuffers(colors.length ? colors.map((_, i) => gl.COLOR_ATTACHMENT0 + i) : [gl.NONE]);
      return f;
    },
    bind = (P, name, t, i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.uniform1i(P.u(name), i);
    },
    quad = (pts) => {
      gl.bindVertexArray(G.quad);
      gl.bindBuffer(gl.ARRAY_BUFFER, G.quadBuf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STREAM_DRAW);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    beads = (P, m) => {
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u("M"), false, m);
      gl.uniform2f(P.u("r"), lineWidthMM() / 2, (F.h / 2) * 1.12); // (each layer presses into the last)
      gl.uniform1f(P.u("kind"), 1);
      gl.bindVertexArray(G.bead);
      gl.drawElementsInstanced(gl.TRIANGLES, G.count, gl.UNSIGNED_SHORT, 0, F.n);
    };
  try {
    if (G.sent !== F) {
      gl.bindBuffer(gl.ARRAY_BUFFER, G.inst);
      gl.bufferData(gl.ARRAY_BUFFER, F.data, gl.STATIC_DRAW);
      G.sent = F;
    }
    const tP = tex(gl.RGBA32F, W, H),
      tN = tex(gl.RGBA16F, W, H),
      tA = tex(gl.RGBA16F, W, H),
      SM = Math.min(2048, gl.getParameter(gl.MAX_TEXTURE_SIZE)),
      tS = tex(gl.DEPTH_COMPONENT24, SM, SM, true),
      fG = target([tP, tN], tex(gl.DEPTH_COMPONENT24, W, H)),
      fA = target([tA], null),
      fS = target([], tS);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fG);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) return null;
    gl.viewport(0, 0, W, H);
    gl.clearColor(0, 0, 0, 0);
    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    beads(G.gbuf, M);
    if (ground) {
      gl.useProgram(G.ground.p);
      gl.uniformMatrix4fv(G.ground.u("M"), false, M);
      gl.uniform1f(G.ground.u("kind"), 2);
      const [x, y] = F.mid,
        q = 60 * F.R;
      quad([x - q, y - q, x + q, y - q, x - q, y + q, x + q, y + q]);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, fA);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // the lights, a lamp and a bit of sky at a time (evenly spread, so stopping early still looks right)
    const t0 = performance.now(),
      vdc = (i, b) => {
        let r = 0,
          f = 1 / b;
        for (; i; i = Math.floor(i / b), f /= b) r += f * (i % b);
        return r;
      },
      norm = (v) => v.map((q) => q / Math.hypot(...v)),
      cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
      // the lamp: the viewer's upper left, a little behind the print from an angle, high enough to reach inside
      far = [sa, ca, 0],
      lamp = norm(
        [0, 1, 2].map(
          (i) =>
            -0.62 * X[i] + (lens.tilt < 0.1 ? -0.75 : 0.3) * far[i] + (i === 2 ? (lens.tilt < 0.1 ? 0.6 : 0.95) : 0)
        )
      ),
      la = norm(cross(lamp, [0, 0, 1])),
      lb = cross(lamp, la);
    let n = 0,
      t1 = t0;
    while (n < 64 && (n < 8 || performance.now() - t0 < ms)) {
      n++;
      for (const isLamp of [1, 0]) {
        const u = vdc(n, 2),
          v = 2 * Math.PI * vdc(n, 3);
        let L;
        if (isLamp) {
          const r = 0.24 * Math.sqrt(u);
          L = norm(lamp.map((q, i) => q + r * (Math.cos(v) * la[i] + Math.sin(v) * lb[i])));
        } else {
          const z = Math.max(0.12, u);
          L = [Math.sqrt(1 - z * z) * Math.cos(v), Math.sqrt(1 - z * z) * Math.sin(v), z];
        }
        const a = norm(cross(Math.abs(L[2]) > 0.95 ? [1, 0, 0] : [0, 0, 1], L)),
          b = cross(L, a),
          LM = rows4([
            ...[a, b].map((q) => [...q.map((c) => c / F.R), -vdot(q, F.mid) / F.R]),
            [...L.map((c) => -c / (4 * F.R)), vdot(L, F.mid) / (4 * F.R)],
            [0, 0, 0, 1],
          ]);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fS);
        gl.viewport(0, 0, SM, SM);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        beads(G.depth, LM);
        gl.bindFramebuffer(gl.FRAMEBUFFER, fA);
        gl.viewport(0, 0, W, H);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        const P = G.light;
        gl.useProgram(P.p);
        bind(P, "tP", tP, 0);
        bind(P, "tN", tN, 1);
        bind(P, "sh", tS, 2);
        gl.uniformMatrix4fv(P.u("LM"), false, LM);
        gl.uniform3fv(P.u("L"), L);
        gl.uniform3fv(P.u("eye"), eye);
        gl.uniform3fv(P.u("toEye"), toEye);
        gl.uniform1f(P.u("lamp"), isLamp);
        gl.uniform1f(P.u("bias"), Math.max(0.04, (3 * F.R) / SM));
        quad([-1, -1, 1, -1, -1, 1, 1, 1]);
      }
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.FLOAT, new Float32Array(4)); // (waits for the card, so the clock is right)
      // the second pair's time (the first also readies the card's programs): a very slow card, so give up on the photo
      // look rather than hold the export
      const now = performance.now();
      if (n === 2) G.slow = now - t1 > 400;
      if (G.slow && !photoAnyCard) return null;
      t1 = now;
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.BLEND);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const P = G.out,
      lin = (c) => c.map((v) => Math.pow(v / 255, 2.2));
    gl.useProgram(P.p);
    bind(P, "tP", tP, 0);
    bind(P, "tA", tA, 1);
    gl.uniform3fv(P.u("choc"), lin(rgb));
    gl.uniform3fv(P.u("ground"), lin(ground || [255, 255, 255]));
    gl.uniform1f(P.u("n"), n);
    gl.uniform1f(P.u("fade"), 0.1);
    quad([-1, -1, 1, -1, -1, 1, 1, 1]);
    const err = gl.getError();
    if (err) throw new Error(`the graphics card answered ${err}`);
    cv.lights = n;
    return cv;
  } finally {
    made.forEach((f) => f());
  }
}
// the print on a table, through a lens: 1600 × 1200 px (null without WebGL2)
function photoPicture(B, turn, tilt, rgb, ground) {
  const F = photoBeads(B),
    w = 1600,
    h = 1200,
    fov = 0.45,
    ca = Math.cos(turn),
    sa = Math.sin(turn),
    ce = Math.cos(tilt),
    se = Math.sin(tilt),
    f = 1 / Math.tan(fov / 2);
  // how far back the lens stands so the print fills four fifths of the picture, and where it looks
  let dist = 5 * F.R;
  const mid = [...F.mid];
  for (let it = 0; it < 8; it++) {
    let x0 = 9,
      x1 = -9,
      y0 = 9,
      y1 = -9;
    for (let i = 0; i < B.segs.length; i += 3) {
      const x = B.segs[i] - mid[0],
        y = B.segs[i + 1] - mid[1],
        z = B.segs[i + 2] - mid[2],
        d = dist - (-sa * ce * x - ca * ce * y + se * z),
        a = (f * (ca * x - sa * y)) / d / (w / h),
        b = (f * (sa * se * x + ca * se * y + ce * z)) / d;
      x0 = Math.min(x0, a);
      x1 = Math.max(x1, a);
      y0 = Math.min(y0, b);
      y1 = Math.max(y1, b);
    }
    const mx = (((x0 + x1) / 2) * dist * (w / h)) / f,
      my = (((y0 + y1) / 2) * dist) / f;
    mid[0] += mx * ca + my * sa * se;
    mid[1] += -mx * sa + my * ca * se;
    mid[2] += my * ce;
    dist *= Math.max((x1 - x0) / 1.6, (y1 - y0) / 1.5);
  }
  const cv = photoRender(B, w, h, { turn, tilt, dist, fov, mid }, rgb, ground, 2500);
  if (!cv) return null;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  g.fillStyle = `rgb(${ground.join(",")})`;
  g.fillRect(0, 0, w, h);
  g.imageSmoothingQuality = "high";
  g.drawImage(cv, 0, 0, w, h);
  return c;
}
