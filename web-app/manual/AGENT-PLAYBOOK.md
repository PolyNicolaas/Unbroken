# Agent playbook · 1 January 2027 (v227)

How an agent takes someone's request ("a cake topper of this logo", "a small cup that holds 25 mL") to a file that
prints, using Unbroken through `window.unbroken` without the screen. The calls are in `web-app/AGENT.md`; this page
says how to use them with a person. Written from the trials: the Polimeks and +Jakarta logos (23–24 November), the
Gateway City Big Band topper and the 25 mL cups (1 December), the N centerpiece topper (3 December), a logo, a text
and a molecule topper (20 December), and FRED / 80, sixty small badges (22 December). The trials are in `AGENT-TRIAL.md` and `AGENT-TRIAL-2.md`.

## The rules

**Read [Rules and guidelines](RULES.md) first.** It's the one place for them: never send anything to a printer,
pieces should fit one of our boxes, words and molecules through their own generators, a piece for each line of
text, options before questions, show what will be printed, and the recommended starting points for each kind of
piece. This page says how to follow them; where the two disagree,
RULES.md wins.

## The loop

### 1 · Ask two things, and what it's for

- **Printer or pen plotter.** Assume the printer (the choc mate 2, 0.84 mm needle) when the person talks about
  chocolate.
- **A rough size**, if they have one, and **how many**.
- **What it's for**, when that changes how it's made: a cake topper is a centerpiece that sits upright on the cake
  as printed (below); a cupcake topper is a small piece on a spike; a set goes in a box; a cup holds something.

Don't ask about style, thickness, ties, texture or tracing settings: show them as options.

### 2 · Pick the kind of piece

Start from the kind's starting point: `await unbroken.start("cake-topper")` applies the Recommendations' settings
(`settings.js` `starts`) and answers what to aim for; then set the size (and the text or molecule). The table below
says the same in full.

| The request | Make it as | How |
|---|---|---|
| Words: a name, a message, a date | The Text source, with the app's single-line fonts (Rules: words) | `set({ input: "text", text: "Happy birthday", font, letterHeightMM })` |
| A molecule | The Molecule source (Rules: molecules), **centerline**: each bond one wall | `set({ molecule: "caffeine", style: "centerline" })`: a name, one of the examples, or a SMILES |
| A **molecule cake topper** | The topper, but **centerline on the 16G**: outline goes round every bond and label (twice the chocolate, labels in zigzags) | `set({ molecule, needle: "1.19", style: "centerline", fitInside: [120, 120], printHeightMM: 25, baseLayers: 0, ties: false })`: about 37 ml, 87 min for caffeine |
| A logo or picture, flat, as one piece | One line traced from the picture, built up in layers (2.5D) | `open()` or the file, `set({ … })` |
| A set of small pieces (a logo's mark and word, names for a box) | Picture pieces: split at the gaps, every piece at the picture's own scale, a G-code file each | `set({ pieces: true, splitMM })` |
| A **badge**: a name, a number or both on a shape, as one piece (Rules: words) | The Badge input: a **box** with the words inside, or an **oval** with them round the outside | `start("badge")`, then `set({ badge: { name: "Fred", number: "80", shape: "oval", joins: "touching", letterHeightMM: 11 } })` |
| Something simple nobody has a picture of (a cup, a cat, a sign) | A picture you draw yourself, solid black on white, traced in Outline | "Making your own picture" below; `start("drawing")`, `open("data:image/svg+xml;base64,…")` |
| A **cupcake topper**: a name or a small picture on a spike (Rules: words) | The piece, 6 mm tall, with the Spike: sharpened, 30 mm, filled | `start("cupcake-topper")`, then the text or picture; `set({ spike: { kind: "straight" } })` as the other option |
| A **cake topper** (Rules: words) | A centerpiece: the outline built up tall in layers, printed upright and set on the cake as it comes off the plate. Not solid, no ties. About **120 mm** across its longest side, so it fits the box, and **25 mm** tall, on a **larger needle** (14G, 1.54 mm, or 16G, 1.19 mm) | `set({ needle: "1.54" })`, then `set({ style: "outline", fitInside: [120, 120], printHeightMM: 25, baseLayers: 0, ties: false })` |
| A flat piece stood on edge (only when asked for one) | One line, printed flat, stood on edge; **ties** hold the rows together | `set({ ties: true, tiesStandUp: true, printHeightMM: 8 })` |
| A cup, a vase, a bowl | A vase: a profile turned round, one spiralling line | `make("vase")`, then the vase's settings |
| A letter that becomes another, or a shape into a letter | A morph | `make("morph")`, `set({ morphLetters: ["A", "B"] })` |
| A picture standing out from a wall | A relief | `make("relief")` (its own settings are still on screen only) |

### 3 · Read the picture before tracing (flat prints)

- Open it: `await unbroken.open(url)`, or the file input. Every call waits until the app is ready, and calls run one
  at a time in the order made.
- `await unbroken.parts({ widthMM })` gives its parts: the bands (a mark, a word, a tagline), the groups side by side
  in each, their sizes and their **stroke width** in mm at that width, read with the trace's own threshold.
- Hold the small parts against the needle. The line is the needle's width (0.84 mm) and the lines sit a line spacing
  apart (0.84 mm since v207, when the gap went to 0; 1.34 mm in the November trials, with a 0.5 mm gap):
  - letters under about **10 mm** tall, or strokes under about **2.5 mm**, wobbled or blobbed in the trials;
  - small text (a 4 mm tagline) can't be traced at a sensible size: drop it, or retype it as its own piece (the Text
    card says the smallest readable height for each font);
  - these numbers were measured with the old gap: with no gap, smaller lettering may work. Check against a print.
- **Always set the size; don't keep the app's.** Since v225 a picture opens inside 40 × 40 mm (nine to a
  box), and lettering usually needs more: the app picked 51–79 mm for the November logos; both needed about
  90 mm or more. The Gateway logo read well at 110 mm wide.

**Many copies: work out the cartridge first.** Copies in one run = (50 ml − 0.5 ml for the purge line) ÷ the ml a copy
(`status().layers.chocolateML`), rounded down with a little to spare; the plate is rarely what runs out. If it divides
badly, offer the piece a little smaller or lower, with the runs and hours for each: sixty FRED badges went from 10 runs
at 76 mm wide and 12.9 mm tall to 4 at 44 mm and 7.8 mm. Always give a one-copy file to print first.

### Making your own picture

For what no module makes. Write an SVG and open it: `await unbroken.start("drawing")`, then
`await unbroken.open("data:image/svg+xml;base64," + btoa(svg))`, then the width. The line follows the **edge** of
whatever is black, so draw the solid piece, not its lines.

**Draw it so it prints**

- **Solid black on white, no greys.** Shading, gradients and textures are lost: a shaded ball traced as a plain circle.
- **One connected shape.** Joined parts stay where you put them. A part that floats gets a connector, and so does every
  hole, wherever the app finds the shortest way: a cat's two eyes were joined through its nose, and the nose was gone.
  Few holes, well apart, and **draw the join yourself** where it matters: a white cut one needle wide from a hole to the
  nearest edge, a short black leg from a part to the shape.
- **Work in millimetres.** Make the viewBox the size in mm it will print at, with a white margin all round, so a stroke
  of 0.88 in the file is 0.88 mm of chocolate. Changing the size afterwards changes every stroke: draw it again instead.
- **Thin strokes one needle wide** (about 0.88 mm for the 0.84 mm needle; the needle's width + 5%). The line goes up one
  side and down the other, so the two strands touch and the stroke looks solid. At 0.5 mm the ends pinched; at 1.3 mm
  and wider it came out hollow. Anything meant to be hollow: 3 mm or more.
- **Cut-outs narrower than about two needles** (letters, slits): set `fillNarrowGaps: false`, or they may be filled in.
  It ruined four of six badges with letters cut out of them.
- **Rounded corners and few details.** At 44 mm wide, nothing smaller than about 3 mm.

**Letters in it** (a plain badge is the Badge input's; this is for letters in a drawing of your own): use the app's own strokes, `UNB.textLayout(char, UNB_FONTS.sans, { cap })` in the page gives
them in mm, drawn one needle wide, about 10 mm tall or more. Leave one strand of air between the letters' feet and a
shape under them, with a short leg down from each stem: without it an E's bottom arm melts into the shape and an F reads
as an E.

**Then look at it.** `snapshot()` and check it against what you meant: is every part and hole still there, does each
letter read, did a connector cross something? The ready list doesn't know what it was supposed to be: hollow letters
and the cat without its nose were all green.

**Don't** trace a finished single line as a picture (it doubles it), trace in Centerline when the drawing is solid, or
use a photo-like generated image: if you make a picture with an image model, ask for a flat black silhouette on white
with no shading, no outline and no text, and hold it to the same list. (An image model's pictures haven't been tried.)

If you keep drawing the same kind of thing, say so: it's a sign the app should have a module for it.

### 4 · Make 3–4 options that differ in kind

Different in kind, not in one setting: a size that works and a larger one, outline and centerline, one piece and
pieces, plain and textured. Keep at least one inside the box (`status().box.fits`). Some starting points:

- **Flat logo**: Outline at a size where the letters work · larger, after `optimize()` run at the final size (its
  smoothing is in mm, so it no longer fits once the size changes) · pieces · simplified (small text dropped).
  Try both styles: Outline read best on the Gateway logo, while Centerline collapsed its T, E and W; on Polimeks
  Outline lost the P's bowl.
- **Cake topper**: the centerpiece. Outline, 25 mm tall (`printHeightMM: 25`), about 120 mm on its longest side so
  it fits the box, no fill and no ties, on the 14G and the 16G needle. Set the needle first, then the size:
  `fitInside: [120, 120]` sizes the print's outside (a size typed as `heightMM` or `widthMM` is the line's centre:
  take off one needle width). A bigger topper (140 mm read a little smoother on the N) is the option over the box.
  A solid face (a filled base) or a flat piece stood on edge is not what a topper means.
- **Cupcake topper**: the piece on a spike, **sharpened** and **straight**, and the same piece a size or a font apart.
  Whether a spike is right at all, and which settings, is in Rules (When to use a spike). `start("cupcake-topper")`
  doesn't set a size: short names stay near their smallest (Maria 45–61 mm wide, Elizabeth 77 mm); a picture about
  40–60 mm. Two lines get a spike each (Rules 4); `textLines: "one"` joins them over one spike: an option, not the
  start.
- **A flat piece stood on edge** (only when asked): Outline, 8 mm thick (`printHeightMM`; 6–10 mm is plenty),
  `ties: true, tiesStandUp: true`, at two sizes. The legs go into the cake: on the Gateway logo the arch's two legs,
  about 35 mm long at 110 mm wide.
- **Molecule topper**: centerline on the 16G at 25 mm and at 15 mm (less chocolate, quicker), inside 120 mm. Read
  `status().layers.chocolateML` against the 50 ml cartridge.
- **Badge**: the box and the oval, **Touching**, then **Strong** beside the one they like; one a size smaller when they
  want many. Read `status().badge`: `smallestLetterMM`, `notes` (what reads badly) and `missing` (characters the font
  hasn't got: try `font: "pebble"`).
- **Cup or vase**: one plain (a tulip or footed profile), one shaped from above (a flower or star, with a twist), one
  with a texture, one with a moving wall (a wave or zigzag) or a shaped rim. Set the height, then `vaseWidthMM` last.
  For a cup that holds something, add a base (`baseLayers: 4, baseDensity: 100, basePattern: "spiral"`) and read
  `status().shape.capacityML`; it's for reference only (Nicolaas: "the volume is only for reference"): say it, don't
  aim for it unless asked.
- Name each option (`set({ name: "gateway-topper-110mm" })`) and `save()` it.
- Give the size one way per call: `widthMM`, `heightMM`, `fitInside` or `letterHeightMM`. Two at once are refused.
  When `set()` answers `adjusted`, the app changed what you asked (a letter height raised to the smallest readable,
  a text that can't come down inside the box): say so.
- **Copies**: when the ready list says only some fit the plate, say how many a plate takes and offer that, or two
  plates; don't export with `anyway`.
- **Words**: each line is its own piece (Rules); leave the Plate's Lines of text as the app starts it. Try Sans and
  Script (joined) first. Script's readable size can be bigger than the box: show it anyway,
  as the option over the box (Rules: the box).

### 5 · Show them side by side, as printed

- **A flat print, from above**: `await snapshot({ pxPerMM })` at one scale for all options: the line at the needle's
  width, as it lies on the plate.
- **A flat print, at a slight angle**: `await snapshot({ view: "3d" })`: one copy, solid, from the front and a little
  above (65°), so the thickness and the ties show; a cake topper (15 mm or taller) from the side at 25°, as it will
  stand on the cake. Scale these to the same mm per pixel yourself: the view fits the print,
  and `sizeMM` gives width, depth and height.
- **A 3D shape**: `await snapshot()`: the solid view as printed. Scale by `sizeMM` as above.
- **One sheet**: `await unbroken.compare([{ design, label }, …])` with the options you saved draws it: each option's
  size and box, time and chocolate, notes, from above at one scale and at an angle. Add the capacity for a cup, and
  one line on what's good and bad about each, in your reply.
- End with **your recommendation and why**, then ask which to refine.

### 6 · Refine in plain words

- Turn the person's words into settings: "bigger" (`widthMM`, `vaseWidthMM`), "thicker" (`printHeightMM`), "more
  twist" (`vaseTwist`), "a flared rim" (`vaseRim`), "clean up the letters" (`optimize()` at the size), "fewer lines
  between the letters" (`looseEnds`, or pieces), "make 12" (`copies`). AGENT.md has every name.
- Show the new version next to the last one, the same way as step 5. A few variants a round at most.
- When nothing works, say so and why ("the strokes are 2.5 mm, too narrow for two strands"), and the next thing to
  try (bigger, another style, a finer needle, retyping the text).

### 7 · Judge it honestly

An all-green ready list isn't enough. Look at the pictures and read every letter. Read the ready list by its codes
(`status().ready[].code`; the manual's Reference lists every one, what it means and the usual fix). Then check:

- **Connectors** (`status().trace.connectors`): where the line jumps between parts. Many, and some show as stray
  strokes inside letters (57 on the Gateway topper: a few inside the G and BAND's A).
- **Layer time**: "N layers can't take 20 s even at the slowest speed" (`status().layers.tooShort`) means those
  layers may not set before the next lands. A lap needs to be at least about **100 mm** long (about 32 mm across for
  a cup) to take 20 s at the choc mate 2's slowest 5 mm/s. The narrow foot of a small cup always trips this. **More
  copies don't help**: copies print one at a time, each finished before the next. Say it, and suggest a wider piece
  or a test print.
- **Overhang**: "the wall steps out … (a bead holds 0.28)" means a layer stands out further than the one below can
  hold. A texture near a narrow foot did this (the woven cup): less depth, or none there.
- **Tight turns**: "turns as tight as …" means the chocolate rounds them off: the wall will look softer than drawn.
- **Coverage**: the share of the picture the line misses (in the ready list from 8%).
- **The box**: "bigger than the 125 × 125 mm box" is a note, not a fault: say it (Rules: the box).
- **A spike** (`status().spike`): `spike-no-join` is a red line (move it with `shiftMM`, or change `wideMM`); `spike-thin`
  means under 3 mm wide or thick (`lines`, `thickMM`): wider, or a taller print. All green doesn't say the piece is
  strong: look at what the spike holds on to. A single-bead outline (a heart, a ring) on a spike is weak right above
  it; give it a base (`baseLayers: 3, baseDensity: 100`) or a thicker needle. And read `withSpikeMM`, not
  `asPrintedMM`, for the size it takes in the box: `asPrintedMM` is the piece alone.
- **What made it worse in the trials**: Round corners at 1.8 mm (letters melted into a scribble); Optimize's
  smoothing carried to a bigger size; Centerline on bold, tightly set letters.

### 8 · Deliver

- Export with `export("gcode", { download: false })` and hand over its `bundle`: the zip a person gets, with the
  G-code (named after the design, the needle and the copies: `gateway-topper-110mm_084_1x.gcode`), the design, the
  original picture or text, a picture of the print from a few angles (`…-preview.png`, as a `dataURL`: show it to the
  person), and the steps that made it, so it can be gone back to and changed instead of started
  over (`replay(design, { needle: "1.19" })`). DXF for choc OS or the plotter's SVG if asked. An answer with
  `ok: false` says why in `error`; with red lines in the ready list (`notReady`) fix them or say why they can't be:
  never export past them (Rules).
- Say what hasn't been checked, what to look at in the 3D layers view before printing, and the weak spots (on a
  centerpiece: a single-bead wall 25 mm high, so long diagonals and thin hooks may sag or lean; on a piece stood on
  edge: parts held only by ties; on a spike: where the spike meets the piece).
- A piece on a spike: say that no spike has been printed yet, offer one as a test before a set, and say how to use it
  (let it set fully, hold it by the spike's top, push straight down).

## Four worked requests

**"A cake topper" of a block-letter N** (3 December 2026): a centerpiece, the way Nicolaas means a topper.

```js
await unbroken.open(url);
await unbroken.set({ madeFor: "printer", needle: "1.54" });               // the needle first
await unbroken.set({ style: "outline", fitInside: [120, 120], printHeightMM: 25, baseLayers: 0, ties: false,
                     name: "n-centerpiece-120mm" });                     // inside the box
// … the same on the 16G (1.19); 140 mm as the option over the box; one sheet at an angle; export
```

Result (made at 140 mm on 3 December, before the box rule; at 120 mm it scales down to about 76 × 120 mm): 89 × 140.5 × 24.9 mm, 83 layers, about 55 min, 31 ml on the 14G (24 ml on the 16G); all green. Getting
there: a 25 mm N stood on edge, then a 100/140 mm solid face, were both wrong ("the cake topper is not a solid print").
The 0.84 mm needle's single wall looked thin at this height, hence the larger needle.

**"A cake topper of this logo that can stand on the cake"** (the Gateway City Big Band logo, 1 December 2026; made
flat and stood on edge, before the centerpiece became what a topper means):

```js
await unbroken.open(url);                       // or the file input
await unbroken.set({ madeFor: "printer", style: "outline", widthMM: 110, printHeightMM: 8,
                     ties: true, tiesStandUp: true, name: "gateway-topper-110mm" });
const above = await unbroken.snapshot({ pxPerMM: 6 });    // from above
const angle = await unbroken.snapshot({ view: "3d" });    // at an angle, solid
const option = await unbroken.save();
// … the same at 140 mm, and in centerline; one sheet; recommend; refine; export
```

Result: Outline at 110 × 155 × 8 mm read best (19 ties, about 60 min, 19 ml); 140 mm had smoother curves but ties
across letters; Centerline lost letters.

**"A small cup on a foot, with a solid bottom, that holds 25 mL"** (1 December 2026):

```js
await unbroken.make("vase");
await unbroken.set({ vaseShape: "footed", vasePlan: "flower", vaseSides: 6, vaseTwist: 60, vaseHeightMM: 36,
                     baseLayers: 4, baseDensity: 100, basePattern: "spiral", vaseWidthMM: 40 });
const { shape } = unbroken.status();            // shape.capacityML: about 25
const pic = await unbroken.snapshot();          // solid, as printed
```

Result: four cups about 38–40 mm wide hold 25 mL; all trip the layer-time check at the foot (step 7), which the
person has to know before printing.

**"Cupcake toppers with the kids' names"** (measured 1 January 2027 on the 0.84 mm needle; not printed):

```js
await unbroken.start("cupcake-topper");                                   // 6 mm tall, the spike on
await unbroken.set({ input: "text", text: "Maria", font: "script", name: "maria-cupcake" });
const sharp = await unbroken.save();
await unbroken.set({ spike: { kind: "straight" } });                      // the other option
const straight = await unbroken.save();
await unbroken.compare([{ design: sharp, label: "Sharpened" }, { design: straight, label: "Straight" }]);
// … they pick; then the same settings for each name, a file each
```

| One copy | With the spike | Time | Chocolate |
|---|---|---|---|
| Maria, Script, no spike | 61 × 17 mm | 7 min | 1.6 ml |
| Maria, Script, sharpened | 61 × 47 mm | 8 min | 2.3 ml |
| Maria, Script, straight | 61 × 47 mm | 9 min | 2.7 ml |
| Maria, Sans, sharpened | 45 × 47 mm | 8 min | 2.3 ml |
| Happy / Birthday, lines joined, one spike | 73 × 77 mm | 19 min | 5.7 ml |
| FRED / 80 badge, oval | 43 × 70 mm | 10 min | 3.1 ml |
| A 45 mm heart outline | 46 × 72 mm | 7 min | 1.5 ml |

Recommend Maria in Sans or Script, sharpened. Say: it's a first, so print one and push it into a cupcake before
making the set.

## Fixes to the app

### Done
- v156–v158: a picture from a link; `body[data-state]`, `whenReady()`, `status()`; ready-list lines for the picked
  size, far-away parts, coverage and drift; Line to picture; From above; clearer labels and messages.
- v159: the agent calls (`open`, `parts`, `select`, `set`, `optimize`, `export`, `view`) and `snapshot()`.
- v161: picture pieces (docs/PICTURE-PIECES.md).
- v206: the manual, with the agent's pages, in one file for agents (`web-app/manual/MANUAL.md`).
- v207: 3D shapes through the calls (`make()`, the vase's and morph's settings, `status().shape`); `save()` and
  `load()` for keeping options; a vase's capacity.
- v208: snapshots as printed: a 3D shape solid, a flat print at an angle.
- v210: ready means done (the wait before a job counts as working); calls one at a time; `set()` checks every value
  first, refuses two sizes at once and reports what the app adjusted; every call awaited, with `ok` and an `error`
  code; `status().box` and `status().layers` as numbers; `set({ molecule })`; Rules and guidelines in one page.
- v211–v213: boxes as a list in settings.js (a feature module); toppers fit the box; copies 15 mm apart.
- v214: a code on every ready-list line, the checks in the manual; copies over plates and crossings are notes; no
  export past a red line for agents.
- v215: every export keeps what made it (the file, the original, the design, the steps); `replay()`.
- v216: starting points as data (`start()`), RULES.md's Recommendations written from them.
- v217: lettering against the needle in the ready list; text pieces by name (`textLines`).
- v218–v219: the 3D snapshot of one copy facing front (a topper from the side); `compare()`, the option sheet.
- v220: copies shared evenly over plates; Fill the plate.
- v224: the Badge input (`set({ badge })`), instead of drawing one.
- v221: the agent trials as standing challenges (`source/challenges/agent/trials.js`, on request).

### Next, biggest first
0. From trial 2 (`AGENT-TRIAL-2.md`): words in a line apart (the joining strand reads as an underscore). The runner
   (an MCP server) waits until the app is hosted on our own hardware (docs/manual/agent-system.md).
1. **A pause for quick layers**: an option in the G-code to wait until a layer has had its 20 s, so small cups and
   feet can print.
2. **A starting size for lettering**: start a picture with text where its strokes are wide enough (the ready list's
   `small-lettering` measure, v217), not at 40 mm.
3. **Check the lettering numbers against prints**: the trial logo at 110 mm (the recommended size) is under them
   (9.8 mm parts, 1.5 mm strokes in Outline) yet read well on screen.
4. **A relief's settings by name**: its rows and the inset's taps, so an agent can make one without the screen.

### Smaller
6. **Optimize and size**: when the size changes after optimizing, say the smoothing was picked for the old size and
   offer to run it again.
7. **Round corners**: warn when the radius is large next to the letters (1.8 mm wrecked 10 mm letters).
8. **Text**: the Sans font has no İ (Polimeks' dotted I came out as a "?").
9. **status() on the Design step**: "Layers still being worked out" reads as a warning there; report the layers
   pending separately.

## Open questions

- Every size rule here comes from screen previews. A test print of lettering at 8, 10, 13 and 16 mm letter height
  (the test-print matrix), now with no gap, would set them.
- How well does a 25 mm single-bead wall stand on the 14G and the 16G: do the long diagonals lean? Could the larger
  needles take thicker layers (faster prints)?
- How strong is an 8 mm piece stood on its legs, and how deep do the legs need to go?
- Is a finer needle available for the choc mate 2? It would change every size rule above.
