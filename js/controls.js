// Unbroken · web app · controls.js
// Control wiring: the run scheduler (launch / schedule / cancel), sliders, image loading, size and units, line spacing
// and needles. Plain script (not a module) so the app also works opened straight from disk; files share top-level names
// and load in the order listed in index.html.
"use strict";

// ---------- controls ----------
let pending = null,
  pendingFn = null,
  gen = 0,
  busyTimer = null;
const ORDER = [extract, signal, fit, finalize];
function guard(g) {
  if (g !== gen) throw CANCELLED;
} // a newer change has started: drop this run
function setBusy(on) {
  clearTimeout(busyTimer);
  if (on)
    busyTimer = setTimeout(() => {
      busyFor("trace", true);
      $("box").classList.add("working");
    }, 120);
  // no flicker on quick runs
  else {
    busyFor("trace", false);
    $("box").classList.remove("working");
  }
}
// Where an error came from, for the chip: the file of the first place on its stack (" · in pipeline.js:212"). One
// from outside the app (a browser extension's script, shown by Safari as webkit-masked-url) says so.
function errorWhere(e) {
  const stack = String((e && e.stack) || "").trim();
  if (!stack) return " · no file named (the browser gave no trace)";
  const m = stack.match(/([a-z][\w+.-]*):\/\/([^\s()]+):(\d+):\d+/i);
  if (m) {
    if (/extension|masked/i.test(m[1])) return " · in a browser extension (try with extensions off)";
    const file = m[2].split("?")[0].split("/").pop();
    if (file) return ` · in ${file}:${m[3]}`;
  }
  // No web address in the trace: code the browser added to the page (Edge, an app's in-app browser) or the browser
  // itself. Name its first frame as given, e.g. "user-script:4:1201" or "isForSelection@[native code]".
  const top = stack
    .split("\n")
    .map((l) => l.trim().replace(/^at\s+/, ""))
    .find((l) => l && !/^\w*Error\b/.test(l));
  return ` · not in Unbroken's files${top ? ` (${top.slice(0, 80)})` : ""}: try another browser`;
}
// Start a run now: cancels whatever is still being worked out, keeps the last result on screen until the new one is
// ready.
let autoRun = false;
function launch(fn) {
  clearTimeout(pending);
  pendingFn = null;
  const g = ++gen;
  ask("launch", fn);
  PIPE.cancel();
  stopPlay();
  setBusy(true);
  if (autoRun) autoRun = false;
  else recordSoon(); // automatic follow-ups (the size settling on its mark) aren't undo steps of their own
  Promise.resolve()
    .then(() => fn(g))
    .catch((e) => {
      if (e === CANCELLED) return;
      console.error(e);
      setChip("Something went wrong: " + (e && e.message ? e.message.split("\n")[0] : e) + errorWhere(e));
    })
    .finally(() => {
      if (g === gen && !(st.autoPending && AUX.busy)) setBusy(false);
    }); // a term-count pick is still coming
}
// Changes are gathered for a short pause (e.g. while a slider is dragged), then run once from the earliest stage they
// need.
function schedule(fn) {
  // a change can be held for a press (features/live: Live off); the app's own follow-ups never are
  if (!autoRun && answer("hold", fn)) return;
  if (!pendingFn || ORDER.indexOf(fn) < ORDER.indexOf(pendingFn)) pendingFn = fn;
  clearTimeout(pending);
  setBusy(true);
  appStir(); // ui.js
  pending = setTimeout(() => launch(pendingFn), 90);
}

const nFromSlider = (v) => Math.max(2, Math.round(2 * Math.pow(st.Nmax / 2, v / 1000)));
function setSliderFromN() {
  $("terms").value = Math.round((1000 * Math.log(st.N / 2)) / Math.log(st.Nmax / 2));
  $("termsVal").textContent = `${st.N} of ${st.Nmax}`;
}
$("terms").addEventListener("input", () => {
  st.N = nFromSlider(+$("terms").value);
  $("termsVal").textContent = `${st.N} of ${st.Nmax}`;
  drawChart();
  schedule(fit);
});
$("auto").addEventListener("click", applyAuto);

// a length on the working image, as mm at the drawing's current size ("–" until something is traced)
const mmAtSize = (px) => (st.bw ? `${fmt(px * scale(), px * scale() < 1 ? 2 : 1)} mm` : "–");
function labels() {
  const s = settings();
  $("sensLabel").textContent = s.mode === "edges" ? "Edge sensitivity" : "Ink threshold";
  $("sensVal").textContent = (s.sens > 0 ? "+" : "") + s.sens;
  $("blurVal").textContent = mmAtSize(s.blur); // these work on the image; shown as mm at the current size
  $("minLenVal").textContent = s.minLen ? mmAtSize(s.minLen) : "off";
  const cr = +$("corner").value / 10;
  $("cornerVal").textContent = cr ? `${fmt(cr, 1)} mm radius` : "off";
  $("farVal").textContent = s.far ? s.far + "% of image" : "keep all";
  // narrow gaps filled: an outline for a printer only; the width it fills under
  $("fillNarrowRow").hidden = !(s.mode === "edges" && !st.text && !artForPlot());
  const fg = fillGapMM();
  $("fillNarrowVal").textContent = fg > 0 ? `under ${fmt(fg, 1)} mm` : "";
  const p = s.prep;
  $("brightVal").textContent = (p.brightness > 0 ? "+" : "") + p.brightness;
  $("contrastVal").textContent = (p.contrast > 0 ? "+" : "") + p.contrast;
  $("bgTolVal").textContent = p.bgTol ? p.bgTol + "% tolerance" : "off";
  const on = [
    p.brightness && "brightness",
    p.contrast && "contrast",
    p.bgTol && "background",
    p.flatten && "lighting",
    answer("pictureCut") && "cut out",
  ].filter(Boolean);
  $("prepVal").textContent = on.length ? on.join(", ") : "off";
  if (on.length) $("h-prep").closest("section").classList.add("open"); // (in use: shown open)
  bgPickUI();
  ask("prepUI"); // (levels.js: its greys and their shares)
  if (typeof traceUI === "function") traceUI(); // trace.js: what's changed from standard (loads after this file)
}
// Image prep folds away while it's all off (most pictures need none of it): its heading opens and closes it
{
  const h = $("h-prep"),
    card = h.closest("section");
  card.classList.add("fold");
  h.tabIndex = 0;
  h.setAttribute("role", "button");
  const flip = () => {
    card.classList.toggle("open");
    h.setAttribute("aria-expanded", card.classList.contains("open"));
  };
  h.addEventListener("click", flip);
  h.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), flip()));
}
for (const id of ["sens", "blur", "minLen", "far", "bright", "contrast", "bgTol"])
  $(id).addEventListener("input", () => {
    labels();
    schedule(extract);
  });
for (const id of ["flatten", "loose"])
  $(id).addEventListener("change", () => {
    labels();
    st.autoPending = true;
    schedule(extract);
  });
$("prepReset").addEventListener("click", () => {
  $("bright").value = 0;
  $("contrast").value = 0;
  $("bgTol").value = 0;
  $("flatten").checked = false;
  if ($("levels")) $("levels").value = 1;
  st.bgAt = null;
  bgPickUI();
  ask("prepUI");
  labels();
  schedule(extract);
});
$("corner").addEventListener("input", () => {
  labels();
  schedule(signal);
});
$("endTurn").addEventListener("change", () => schedule(signal)); // (the stroke-end turns: pipeline.js endLoop)
$("showProb").addEventListener("change", () => {
  const n = +$("viewBadge").textContent || 0;
  $("viewBadge").hidden = !$("showProb").checked || !n;
  render();
}); // the marks and the count on the view switch
$("showDrift").addEventListener("change", () => {
  render();
  finalizeReadout();
});
$("lineView").addEventListener("change", render);
$("dims").addEventListener("change", render);
$("uncross").addEventListener("change", () => schedule(fit));
// Allow overlaps: the same // fit: lays out the line again and checks the size marks
$("overlaps").addEventListener("change", () => schedule(fit));
$("invert").addEventListener("change", () => schedule(extract));
$("fillNarrow").addEventListener("change", () => {
  labels();
  schedule(extract);
});
document.querySelectorAll('input[name="mode"], input[name="loop"]').forEach((r) =>
  r.addEventListener("change", () => {
    labels();
    st.autoPending = true;
    schedule(extract);
  })
);
$("bg").addEventListener("change", render);
$("showConn").addEventListener("change", render);

// a file as it came in: { name, type, dataURL } (null past 25 MB: too big to carry in a design)
async function originalOf(f) {
  try {
    if (!f || f.size > 25 * 1048576) return null;
    const b = new Uint8Array(await f.arrayBuffer());
    let bin = "";
    for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return {
      name: f.name || "picture",
      type: f.type || "application/octet-stream",
      dataURL: `data:${f.type || "application/octet-stream"};base64,${btoa(bin)}`,
    };
  } catch {
    return null;
  }
}
function loadFile(f, label) {
  if (!f) return;
  if (f.type && !f.type.startsWith("image/")) {
    setChip("That file isn't an image. Try a PNG, JPG or SVG.");
    return;
  } // checked first, so a wrong file changes nothing
  busyFor("load", true); // until the picture is read (body data-state stays "working")
  const url = URL.createObjectURL(f),
    img = new Image(),
    svg = /svg/.test(f.type || "") || /\.svg$/i.test(f.name || "");
  img.onload = async () => {
    // An SVG is drawn at a size worth tracing (its longest side 1600 px), in the shape of its viewBox: one with only a
    // viewBox has no size of its own, and the browser would give it 300 × 150 or nothing.
    let w = img.naturalWidth,
      h = img.naturalHeight;
    if (svg) {
      const vb = ((await f.text().catch(() => "")).match(/viewBox\s*=\s*["']([^"']+)["']/i) || [])[1],
        n = vb
          ? vb
              .trim()
              .split(/[\s,]+/)
              .map(Number)
          : [];
      if (n.length === 4 && n[2] > 0 && n[3] > 0) [w, h] = [n[2], n[3]];
      const k = w > 0 && h > 0 ? 1600 / Math.max(w, h) : 0;
      if (k > 1) [w, h] = [Math.round(w * k), Math.round(h * k)];
    }
    const c = document.createElement("canvas");
    c.width = w || 800;
    c.height = h || 600;
    const g = c.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    keepClear(c, img); // a picture with a transparent background keeps it beside the white one (a relief reads it)
    URL.revokeObjectURL(url);
    // the file exactly as it came in (a logo's own SVG, a photo's own JPEG), kept with the design and every export
    // (history.js designFile, export.js exportBundle) so the print can always be gone back to
    c.__original = await originalOf(f);
    const name = label || f.name || "image";
    artUsePicture(c, name.length > 22 ? name.slice(0, 20) + "…" : name); // art.js: into the chosen picture layer
    toolText("selectBtn", "Select");
    busyFor("load", false);
  };
  img.onerror = () => {
    busyFor("load", false);
    URL.revokeObjectURL(url);
    setChip("That file couldn't be read as an image");
  };
  img.src = url;
}

// Everything reads a picture on white paper (transparent parts are paper). A picture with transparent parts also keeps
// itself as loaded, transparency and all, as canvas.__clear, the same size: a relief makes those parts the bare wall
// whatever its style or swap (white art on a transparent background stands out with Swap out and in). Turning the
// picture turns it too (art.js turnedCanvas).
function keepClear(c, img) {
  const t = document.createElement("canvas");
  t.width = c.width;
  t.height = c.height;
  const g = t.getContext("2d");
  g.drawImage(img, 0, 0, t.width, t.height);
  const a = g.getImageData(0, 0, t.width, t.height).data;
  for (let i = 3; i < a.length; i += 4)
    if (a[i] < 250) {
      c.__clear = t;
      return;
    }
}
// A picture from a link (the Picture card's link box, a pasted link, or ?src= in the page's address): fetched and
// opened like a chosen file. An agent's own drawing comes in the same way, as a data: picture. Works when the site allows other pages to load its pictures (most image hosts and
// Wikimedia do); when it doesn't, the message says to save the picture and choose the file.
async function loadURL(url) {
  url = String(url || "").trim();
  if (!/^(https?:\/\/|data:image\/|blob:)\S+$/i.test(url)) {
    setChip("That isn't a link to a picture: it should start with https://");
    return false;
  }
  setChip("Opening the picture from the link…");
  busyFor("link", true);
  try {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`the site answered ${r.status}`);
    const b = await r.blob(),
      name = /^https?:/i.test(url)
        ? decodeURIComponent(new URL(url).pathname.split("/").pop() || "linked picture")
        : `drawing.${/svg/i.test(b.type) ? "svg" : "png"}`, // (a data: or blob: picture has no name of its own)
      type =
        b.type && b.type !== "application/octet-stream" ? b.type : /\.svg$/i.test(name) ? "image/svg+xml" : "image/png";
    if (!type.startsWith("image/")) throw new Error("the link isn't a picture");
    loadFile(new File([b], name, { type }));
    return true;
  } catch (e) {
    setChip(
      `Couldn't open that link (${/fetch|network/i.test(e.message) ? "the site doesn't share its pictures with other pages" : e.message}). Save the picture and choose the file instead.`
    );
    return false;
  } finally {
    busyFor("link", false);
  }
}

// the line traced again from its source, the number of terms picked again (trace.js: back to standard)
function retrace() {
  st.autoPending = true;
  schedule(extract);
}
// the export simplification, mm (trace.js)
function simplifyIs(mm) {
  st.simplify = +mm;
  syncSpacingUI();
}

// size + units
function syncSpacingUI() {
  $("simplify").value = Math.round((st.simplify / 0.5) * 100);
  $("simplifyVal").textContent = st.simplify ? `${fmt(st.simplify, 3)} mm tolerance` : "off";
}
// typed sizes apply when the box is left (or Enter), so typing "25" doesn't pass through 2 mm; never below the smallest
// that fits (the boxes are the size as printed: the drawing width that prints it is worked out from the line laid out
// now)
$("outW").addEventListener("change", () => {
  const v = +$("outW").value;
  if (!(v > 0)) {
    showSize();
    return;
  }
  const W = widthForPrinted(v);
  if (st.text) scaleText(W / st.outW);
  else setSize(W, true);
});
$("outH").addEventListener("change", () => {
  const v = +$("outH").value;
  if (!(v > 0 && st.bh)) {
    showSize();
    return;
  }
  const W = widthForPrintedH(v);
  if (st.text) scaleText(W / st.outW);
  else setSize(W, true);
});
// Fit inside a box: the biggest size whose width and height both fit (either box may be left empty)
$("fitBtn").addEventListener("click", () => {
  const bw = +$("fitW").value,
    bh = +$("fitH").value;
  if (!st.bw || !st.bh || !(bw > 0 || bh > 0)) {
    toast("Type the box's width, height or both");
    return;
  }
  const W = Math.min(bw > 0 ? widthForPrinted(bw) : Infinity, bh > 0 ? widthForPrintedH(bh) : Infinity);
  if (st.text) scaleText(W / st.outW);
  else setSize(W, true);
});
function afterSize() {
  if (!st.text && st.source && st.walk && workRes() !== st.resUsed) {
    st.autoPending = true;
    schedule(extract);
  } // a bigger (or smaller) print is traced at its own resolution (and gets its own term count, and its gaps too
  // narrow for the needle filled for that resolution's size: pipeline.js fillGapPx)
  else if (st.spacing > 0) schedule(signal);
  else if (st.err) {
    if (st.final) st.mbox = UNB.minBox(st.final.re, st.final.im, (0.5 * lineWidthMM()) / scale());
    labels();
    readouts();
    renderMath();
    render();
    drawPlate();
    drawMini();
  }
}
// The line: spacing (centre to centre) = line width + gap (edge to edge). The Print step's needle sets the width;
// typing a width picks the needle that matches, or Custom.
// The line spacing or width changed: text is laid out again, a model's layers rebuilt, an image's line re-fitted.
function spacingChanged() {
  if (textMode()) textChanged();
  else if (isModel()) {
    plateCache = null;
    layersSoon(0);
    drawPlate();
  } else schedule(signal);
}
function lineUI() {
  // the spacing (st.spacing, owned here) and the needle's look and hint
  // made for plotting (Art step): pen 1's width (Plot step) instead of the needle's
  const w = artForPlot() ? Math.max(0.05, +$("penW").value || 0.5) : lineWidthMM(),
    g = Math.max(0, +$("lineGapMM").value || 0);
  st.spacing = w + g;
  // (Custom… picked from the menu stays picked until a needle is: the width is typed on the Line step)
  const o = st.needleCustom
    ? null
    : [...$("needle").options].find((x) => x.value !== "custom" && Math.abs(+x.value - w) < 0.005);
  $("needle").value = o ? o.value : "custom";
  const opt = $("needle").selectedOptions[0];
  $("needleDot").style.background = opt.dataset.c;
  $("needleDot").title = opt.textContent;
  $("needleHint").textContent = o
    ? `Sets the line width on the Line step (${fmt(w, 2)} mm) and, with the ${CFG.printer.cartridge || "cartridge"}, how fast the plunger pushes (E per mm, under Material).`
    : st.needleCustom
      ? `Custom: type the width in Line width (mm) on the Line step (now ${fmt(w, 2)} mm).`
      : `Custom: the Line step's line width (${fmt(w, 2)} mm) doesn't match a needle in settings.js.`;
  if (!$("spacingHint").classList.contains("warn")) $("spacingHint").textContent = spacingText();
}
const spacingText = () =>
  artForPlot()
    ? `Made for plotting: pen 1 (${fmt(+$("penW").value || 0.5, 2)} mm, Plot step) + the gap, lines ${fmt(st.spacing, 2)} mm apart, centre to centre.`
    : `Lines ${fmt(st.spacing, 2)} mm apart, centre to centre; stroke ends loop back ${fmt(lineWidthMM() + st.spacing, 2)} mm wide.`;
function lineChanged() {
  lineUI();
  spacingChanged();
  printSettingsChanged();
} // the needle or line width (also after a chocolate change)
$("needle").addEventListener("change", () => {
  st.needleCustom = $("needle").value === "custom"; // Custom… picked: kept until a needle is picked
  if (!st.needleCustom) $("lineW").value = $("needle").value;
  lineChanged();
});
for (const id of ["lineW", "lineGapMM"]) $(id).addEventListener("input", lineChanged);
// (made for: the spacing and the size follow: pipeline.js pageFit)
document.querySelectorAll('input[name="artFor"]').forEach((r) =>
  r.addEventListener("change", () => {
    lineChanged();
  })
);
$("simplify").addEventListener("input", () => {
  st.simplify = (+$("simplify").value / 100) * 0.5;
  syncSpacingUI();
  recordSoon();
  layersSoon();
  ask("lineReady");
}); // exports and the 3D / Plot steps simplify the line too

// ---------- Tap the background (a tool: tools.js handles the tap) ----------
function bgPickUI() {
  $("bgPickInfo").textContent = st.bgAt ? "from the point you tapped" : "";
}
function bgTapped(p) {
  st.bgAt = p; // source-normalised (u, v), like the start point
  if (!+$("bgTol").value) $("bgTol").value = 20; // a tap means "remove it": start with some tolerance
  labels(); // (its readouts: the tap's note, the greys)
  recordSoon();
  schedule(extract);
}
$("bgBorder").addEventListener("click", () => {
  st.bgAt = null;
  labels(); // (its readouts: the tap's note, the greys)
  recordSoon();
  schedule(extract);
});
$("bgDone").addEventListener("click", () => exitTool());
