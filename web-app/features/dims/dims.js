// Unbroken · web app · dims.js
// The app by dimension (docs/DIMENSIONS-PLAN.md; Nicolaas, 27 November 2026): 2D, 2.5D and 3D in the header, in
// place of "For". A design's dimension is read from what it is, so nothing new is saved and an old design opens where
// it belongs:
//   2D    a line, for a pen plotter (the plot output);
//   2.5D  a line built up in layers, for a printer (a picture, text, pattern or molecule; one layer to start);
//   3D    a full shape, for a printer (a vase, a morph, a relief or an STL: the 3D model input).
// Going to 3D asks how: a vase or a morph from the line, a relief from the picture, text or pattern, a new vase or
// morph, or an STL. Coming back from 3D goes to the last line's source (the picture, text, pattern or molecule, kept
// as it was). The rail follows: Layers is on the design rail in 2.5D as in 3D; "Make it 3D" leaves the Picture and
// Line panels (it's the 3D button's menu now); Input lists only the line's sources. ?off=dims gives the For chips back.
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

const DIMS = [
  { key: "2d", cap: "2D", sub: "a line · pen plotter", rail: "Plotter" },
  { key: "2.5d", cap: "2.5D", sub: "a line in layers · printer", rail: "Layers" },
  { key: "3d", cap: "3D", sub: "a full shape · printer", rail: "Shape" },
];
let dimsLast2D = "picture"; // the line's source to come back to from 3D
const dimsNow = () => (OUTPUTS.plot && outputNow() === "plot" ? "2d" : st.art.kind === "model" ? "3d" : "2.5d");
let dimsSayTimer = 0; // (the tooltip saying what the design is: dimsSaySoon)

// ---------- the header ----------
document.body.dataset.dims = "1";
const dimsBar = document.createElement("div");
dimsBar.className = "dims-bar";
dimsBar.setAttribute("role", "group");
dimsBar.setAttribute("aria-label", "What it is: 2D, 2.5D or 3D");
for (const D of DIMS) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "chip-btn dims-chip";
  b.dataset.dim = D.key;
  b.innerHTML = "<b></b><small></small>";
  b.querySelector("b").textContent = D.cap;
  b.querySelector("small").textContent = D.rail;
  b.title = `${D.cap}: ${D.sub}`;
  b.addEventListener("click", (e) => dimsGo(D.key, e.currentTarget));
  dimsBar.append(b);
}
// (in the tool rail, above the tools: what it is comes first, and the tools under it follow; the header's For chips
// are hidden)
document.querySelector(".map").insertBefore(dimsBar, $("mapNodes"));
// (2D is the pen plotter's: without the plotter feature there's no 2D)
if (!OUTPUTS.plot) dimsBar.querySelector('[data-dim="2d"]').disabled = true;

let dimsKind = null;
function dimsUI() {
  // a full shape is printed, never plotted: an example or a file that brings one in leaves the plotter
  // (only as it comes in: plotting a model afterwards is Draw this view's way to 2D)
  if (st.art.kind === "model" && dimsKind !== "model" && $("artForPlot") && $("artForPlot").checked) {
    dimsKind = "model";
    return setTimeout(() => dimsOutput("print"));
  }
  dimsKind = st.art.kind;
  const now = dimsNow();
  document.body.dataset.dim = now;
  if (st.art.kind !== "model") dimsLast2D = st.art.kind;
  dimsBar.querySelectorAll(".dims-chip").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.dim === now)));
  dimsSaySoon();
}
on("artUI", dimsUI);
document.querySelectorAll('input[name="artFor"]').forEach((r) => r.addEventListener("change", dimsUI));
dimsUI();

// ---------- moving between them ----------
// each keeps its own size: a plot fills its page, a print is as big as it was made (the Size card) — the plotter's
// page fitting used to carry over when you went back to the printer
let dimsPrintW = 0;
function dimsOutput(key, from3d) {
  const r = $(key === "plot" ? "artForPlot" : "artForPrint");
  if (!r || r.checked) return;
  // (from 3D the width is the shape's, not the print's: keep the one from before 3D)
  if (key === "plot" && st.art.kind !== "model" && !from3d) dimsPrintW = +$("outW").value || 0;
  mapPick(r);
  if (key === "print") dimsSizeBack();
}
// (the print's own size, as it was before the plotter or a 3D shape made from it changed the width)
// The width as printed depends on the line traced (printedW): back from the plotter its strokes are still the line,
// so it's set again once the printer's own trace is in.
async function dimsSizeBack() {
  const want = dimsPrintW,
    set = () => {
      if (want > 0 && st.art.kind !== "model" && Math.abs(+$("outW").value - want) > 0.05) {
        $("outW").value = want;
        $("outW").dispatchEvent(new Event("change", { bubbles: true }));
      }
    };
  set();
  const was = st.final;
  for (let i = 0; i < 60; i++) {
    await new Promise((r) => setTimeout(r, 250));
    // (moved on)
    if (dimsPrintW !== want || st.art.kind === "model" || (OUTPUTS.plot && outputNow() === "plot")) return;
    if (st.final !== was && !$("chip").classList.contains("busy")) {
      // (part of going back to 2.5D, not a change of its own: one Undo takes both back)
      const pending = recTimer;
      set();
      if (!pending && typeof amendHistory === "function") {
        clearTimeout(recTimer);
        recTimer = null;
        setTimeout(amendHistory, 0);
      }
      return;
    }
  }
}
let dimsChoosing = false;
// Draw this view (the model tool's button): the drawing becomes the picture; done once the art is no longer the model
async function dimsDrawView() {
  $("drawView").click();
  for (let i = 0; i < 300 && st.art.kind === "model"; i++) await new Promise((r) => setTimeout(r, 100));
}
function dimsGo(key, chip) {
  const now = dimsNow();
  const wasFor = dimsMenuEl ? dimsMenuEl.dataset.for : "";
  dimsMenu(false);
  // 3D opens the menu, in 3D too (it's how to start another full shape); a second tap closes it
  if (key === "3d") {
    if (wasFor === "3d") return;
    if (now !== "3d") dimsPrintW = OUTPUTS.plot && outputNow() === "plot" ? dimsPrintW : +$("outW").value || dimsPrintW;
    return dimsMenu(true, chip);
  }
  if (key === now) return;
  // 3D → 2D (or 2.5D): a line drawing of the view (Draw this view), or back to the line you had. (2.5D straight from a
  // shape that came with no line, the skull or a vase example, used to open an empty picture)
  const flat = key === "2d" || key === "2.5d";
  if (now === "3d" && flat && wasFor === key) return; // (a second tap closes it)
  if (now === "3d" && flat && !dimsChoosing && st.model && st.model.om && $("drawView")) {
    const back =
      { picture: "picture", text: "lettering", pattern: "pattern", molecule: "molecule" }[dimsLast2D] || "picture";
    // (back only when there was a line before 3D: an example or STL opened straight into 3D has none)
    const had = dimsLast2D !== "picture" || !!st.art.picture;
    // (2.5D: the line goes back to the printer: the line traced in layers)
    const draw = async () => {
      await dimsDrawView();
      if (key !== "2.5d") return;
      // (the drawing lands as a pen plotter's: once it has, over to the printer)
      for (let i = 0; i < 200 && dimsNow() !== "2d"; i++) await new Promise((r) => setTimeout(r, 100));
      await new Promise((r) => setTimeout(r, 300));
      dimsChoosing = true;
      dimsGo("2.5d", chip);
      dimsChoosing = false;
    };
    // (from 2.5D straight to its own line: nothing to choose)
    if (key === "2.5d" && had) {
      dimsChoosing = true;
      dimsGo(key, chip);
      dimsChoosing = false;
      return;
    }
    return dimsMenu(
      true,
      chip,
      [
        { head: key === "2d" ? "2D from this shape" : "2.5D from this shape" },
        [
          "Draw this view",
          "A line drawing of the 3D preview as it's turned now: its outlines and folds as one line",
          draw,
          "plot",
          "plotter",
          "draw-view",
        ],
        had && [
          `Your ${back}`,
          `Back to the ${back} you had before 3D`,
          () => ((dimsChoosing = true), dimsGo(key, chip), (dimsChoosing = false)),
          "plot",
          { picture: "picture", text: "text", pattern: "pattern", molecule: "molecule" }[dimsLast2D] || "picture",
          "back",
        ],
      ].filter(Boolean)
    );
  }
  if (now === "3d") {
    artUse(dimsLast2D || "picture"); // (back to the line's source, as it was)
    if (key === "2.5d") setTimeout(dimsSizeBack, 0);
  }
  dimsOutput(key === "2d" ? "plot" : "print", now === "3d");
  dimsUI();
  setTimeout(() => {
    mapFollowStep();
    mapOpen("art");
  }, 0);
}

// ---------- going to 3D: how ----------
let dimsMenuEl = null;
const dimsLine = () => !!(st.final && st.final.re && st.final.re.length >= 8 && st.art.kind !== "model");
// a line's source in use (a vase or morph can come from it; for a pen plotter it's traced as one line first)
const dimsSource = () => st.art.kind !== "model" && !isEmpty();
// the line traced for the printer (as one line), then go: from 2D the plotter's strokes are traced again first
async function dimsWithLine(go) {
  if (!(OUTPUTS.plot && outputNow() === "plot") && dimsLine()) return go();
  // (the plotter's line is at the page's size: wait for the printer's own trace, a new line at the design's size)
  const was = st.final;
  dimsOutput("print");
  for (let i = 0; i < 120; i++) {
    await new Promise((r) => setTimeout(r, 250));
    if (dimsLine() && st.final !== was && !$("chip").classList.contains("busy")) return go();
  }
  go(); // (the button says why when there's still no line)
}
function dimsMenu(open, chip, own) {
  if (dimsMenuEl) {
    dimsMenuEl.remove();
    dimsMenuEl = null;
  }
  if (!open) return;
  const m = document.createElement("div");
  m.className = "dims-menu";
  m.setAttribute("role", "menu");
  m.dataset.for = own ? (chip && chip.dataset && chip.dataset.dim) || "2d" : "3d";
  const src = dimsSource()
    ? { picture: "picture", text: "text", pattern: "pattern", molecule: "molecule" }[st.art.kind] || "drawing"
    : "";
  // tiles: an icon and a word or two; what each makes is its tooltip (Nicolaas: icons and few words, menus clean)
  const items = [];
  // from what's here: the line (vase, morph) and the source (relief)
  if (src && ($("vaseFromLine") || $("moFromLine") || $("reliefMake"))) items.push({ head: "From this line" });
  if (src && $("vaseFromLine"))
    items.push([
      "Vase",
      "A vase whose shape from above is this line",
      () => dimsWithLine(() => $("vaseFromLine").click()),
      null,
      "vase",
      "vase-line",
    ]);
  if (src && $("moFromLine"))
    items.push([
      "Morph",
      "A morph: this line at the bottom, a letter on top",
      () => dimsWithLine(() => $("moFromLine").click()),
      null,
      "morph",
      "morph-line",
    ]);
  if ($("reliefMake") && typeof reliefFromNow === "function" && reliefFromNow())
    items.push([
      "Relief",
      `A relief: this ${src || "picture"}'s greys stand out from an upright wall`,
      () => $("reliefMake").click(),
      null,
      "relief",
      "relief",
    ]);
  items.push({ head: "New" });
  if ($("mfVase"))
    items.push(["Vase", "A new vase: a profile, a shape, a texture", () => dimsModel("mfVase"), null, "vase", "vase"]);
  // (one morph: its Bottom and Top are each drawn or lettered, so letter to letter and drawing to drawing are the same)
  if ($("mfMorph"))
    items.push([
      "Morph",
      "A new morph: draw or letter the bottom and the top; it changes from one into the other as it rises",
      () => dimsModel("mfMorph"),
      null,
      "morph",
      "morph",
    ]);
  items.push([
    "STL file…",
    "A 3D model from a file, sliced and traced layer by layer",
    () => (dimsModel("mfStl"), $("anyFile").click()),
    null,
    "model",
    "stl",
  ]);
  // (the skull cup is in Examples)
  if (own) items.splice(0, items.length, ...own);
  let row = null;
  for (const it of items) {
    if (!it) continue;
    if (it.head) {
      m.append(Object.assign(document.createElement("div"), { className: "dims-head", textContent: it.head }));
      row = null;
      continue;
    }
    if (!row) m.append((row = Object.assign(document.createElement("div"), { className: "dims-row" })));
    const [cap, what, go, out, icon, key] = it,
      b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "menuitem");
    b.title = what;
    if (key) b.dataset.item = key; // (what it is, whatever it says)
    b.setAttribute("aria-label", `${cap}: ${what}`);
    b.innerHTML = `${typeof mapSvg === "function" ? mapSvg(icon || "dot") : ""}<b></b>`;
    b.querySelector("b").textContent = cap;
    b.addEventListener("click", async () => {
      dimsMenu(false);
      await go();
      dimsOutput(out || "print", true);
      dimsUI();
      recordSoon();
      setTimeout(() => {
        mapFollowStep();
        mapOpen("art");
      }, 0);
    });
    row.append(b);
  }
  const r = chip.getBoundingClientRect();
  // (beside the rail, level with the 3D button)
  m.style.left = `${r.right + 10}px`;
  m.style.top = `${Math.max(8, r.top)}px`;
  document.body.append(m);
  dimsMenuEl = m;
  m.querySelector("button").focus();
}
// a new model of a kind: the 3D model input, its kind picked
// a morph from one letter (or number) into another (the morph's own: both ends lettered on its canvas)
function dimsLetters(a, b) {
  dimsModel("mfMorph");
  if (typeof morphLetters === "function") morphLetters(a, b);
}
function dimsModel(id) {
  artUse("model");
  const r = $(id);
  if (r) mapPick(r);
}
document.addEventListener("pointerdown", (e) => {
  if (dimsMenuEl && !dimsMenuEl.contains(e.target) && !e.target.closest(".dims-chip")) dimsMenu(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && dimsMenuEl) {
    dimsMenu(false);
    e.preventDefault();
  }
});

// what it is, for other parts (the examples tray)
on("dimNow", () => dimsNow());

// ---------- 3D: the Kind ----------
// The 3D model card is the Kind of full shape: Vase (or Relief, when the vase carries one), Morph, STL file, in that
// order, with short names (the card said "3D model: An STL file · Make a vase · Make a morph").
(function dimsKindCard() {
  // (the model card's heading: the card is the model feature's, not this one's)
  const h = document.querySelector("#h-model"),
    vase = $("mfVase") && $("mfVase").nextElementSibling,
    morph = $("mfMorph") && $("mfMorph").nextElementSibling,
    stl = $("mfStl") && $("mfStl").nextElementSibling;
  if (!h || !vase || !stl) return;
  h.textContent = "Kind";
  const names = { "Make a vase": "Vase", "A relief": "Relief", "Make a morph": "Morph", "An STL file": "STL file" };
  const rename = (L) => {
    const S = L.querySelector("span") || L, // (its words: the icon stays)
      t = names[S.textContent];
    if (t && S.textContent !== t) S.textContent = t;
  };
  for (const L of [vase, morph, stl].filter(Boolean)) {
    rename(L);
    new MutationObserver(() => rename(L)).observe(L, { childList: true, characterData: true, subtree: true });
  }
  // (the STL file last: making one comes first)
  stl.parentNode.append($("mfStl"), stl);
})();

// the 3D examples: one letter into another (next to the skull cup and the wavy vase)
addExample(
  130,
  "letters",
  "A into B",
  "a morph: one letter into another",
  () => dimsLetters("A", "B"),
  true,
  "3d",
  "M3 20l4-12 4 12 M4.5 16h5 M14 8h4a2 2 0 0 1 0 5h-4z M14 13h4.5a2.5 2.5 0 0 1 0 5H14z"
);

// What the design is, in words, on the chosen D (its tooltip, and what a screen reader says):
// "2.5D: a line in layers · printer. Now: a picture, 1 layer: no base · 0.30 mm each"
function dimsSaySoon() {
  clearTimeout(dimsSayTimer);
  dimsSayTimer = setTimeout(dimsTell, 300);
}
function dimsTell() {
  const now = dimsNow(),
    D = DIMS.find((x) => x.key === now),
    b = dimsBar.querySelector(`[data-dim="${now}"]`);
  if (!D || !b) return;
  const name =
      st.art.kind === "model"
        ? (st.model && st.model.name) || "a 3D model"
        : { picture: "a picture", text: "lettering", pattern: "a pattern", molecule: "a molecule" }[st.art.kind] ||
          "a drawing",
    layers = now === "2.5d" && $("layerCount") ? $("layerCount").textContent.trim() : "",
    page = now === "2d" && $("pageHint") ? $("pageHint").textContent.trim().split(/[.:]/)[0] : "";
  b.title = `${D.cap}: ${D.sub}. Now: ${name}${layers ? ", " + layers : ""}${page ? ", " + page : ""}`;
  dimsBar.querySelectorAll(".dims-chip").forEach((x) => {
    if (x !== b) {
      const O = DIMS.find((y) => y.key === x.dataset.dim);
      x.title = `${O.cap}: ${O.sub}`;
    }
  });
}
for (const id of ["layerCount", "pageHint"])
  if ($(id)) new MutationObserver(dimsSaySoon).observe($(id), { childList: true, characterData: true, subtree: true });
// (and fresh whenever it's about to be read)
dimsBar.addEventListener("pointerenter", dimsTell);
dimsBar.addEventListener("focusin", dimsTell);

// ---------- for an agent: make(what) (window.unbroken.make, AGENT.md) ----------
// The 3D menu's choices, worked as a person taps them: "vase", "morph" (new), "vase from line", "morph from line",
// "relief" (from the picture, text or pattern in use); "2d", "2.5d" (back from 3D: to the line you had, or a drawing of
// the view when there was none). Answers status() once the app is ready, or what's missing.
async function dimsAgentMake(what) {
  const w = String(what).toLowerCase().replace(/\s+/g, " ").trim(),
    flat = { "2d": "2d", plotter: "2d", "2.5d": "2.5d", layers: "2.5d" }[w];
  const tap = (sel) => {
    const b = document.querySelector(sel);
    if (!b) return false;
    b.click();
    return true;
  };
  if (flat) {
    tap(`.dims-chip[data-dim="${flat}"]`);
    await new Promise((r) => setTimeout(r, 50));
    // (from 3D it asks: your line back, else a drawing of the view)
    if (dimsMenuEl && !tap('.dims-menu [data-item="back"]')) tap('.dims-menu [data-item="draw-view"]');
    return window.unbroken.whenReady();
  }
  const item = {
    vase: "vase",
    "new vase": "vase",
    morph: "morph",
    "new morph": "morph",
    "vase from line": "vase-line",
    "morph from line": "morph-line",
    relief: "relief",
  }[w];
  if (!item) throw new Error('make: "vase", "morph", "vase from line", "morph from line", "relief", "2d" or "2.5d"');
  if (!(dimsMenuEl && dimsMenuEl.dataset.for === "3d")) tap('.dims-chip[data-dim="3d"]');
  await new Promise((r) => setTimeout(r, 50));
  if (!tap(`.dims-menu [data-item="${item}"]`)) {
    dimsMenu(false);
    return {
      ok: false,
      message: `"${what}" isn't offered now${/line|relief/.test(item) ? " (it needs a picture, text or pattern in use)" : ""}`,
    };
  }
  // (a vase or morph from a line waits for the line; the new model then builds)
  for (let i = 0; i < 300 && !(st.art.kind === "model" && st.model && st.model.vase); i++)
    await new Promise((r) => setTimeout(r, 200));
  await new Promise((r) => setTimeout(r, 300));
  return window.unbroken.whenReady();
}
addAgentCall("make", dimsAgentMake);
