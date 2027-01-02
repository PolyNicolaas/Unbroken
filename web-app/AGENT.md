# Driving Unbroken as an agent

How an agent (Claude in Chrome, a Playwright script, a test) works the web app the way a person does, and reads what
it did as data instead of screenshots. Written after the first agent trial (`docs/AGENT-TRIAL.md`); the calls since
v159.

The ids and calls here are kept stable: a change to any of them is a breaking change, listed in CHANGELOG.md.

## Start

| To | Do |
|---|---|
| Open a picture from a link | `index.html?src=https://…/logo.svg`, or type the link in the Picture card's link box (`#picUrl`, then `#picUrlGo`), or paste the link anywhere on the page. The site must let other pages load its pictures (Wikimedia and most image hosts do); if not, the chip says so. |
| Open a file | `#picFile` (pictures) or `#anyFile` (a picture, an STL or a saved design) |
| Start on an example | `?example=leaf` (also `still`, `face`, `shapes`, `smiley`, `lettering`) |
| Turn a feature off | `?off=vase,plotter` |

SVGs with only a viewBox (most logos) come in at 1600 px on their long side, in the viewBox's shape.

## Know when it's done

- `document.body.dataset.state`: `loading`, `empty` (nothing to trace yet), `working` or `ready`. Ready means every
  job (trace, size search, layers, Optimize tracing, the coverage check) has finished and the app has been quiet for
  half a second.
- `await window.unbroken.whenReady(ms)` resolves with `status()` once it's ready (or empty).
- The corner label (`#chip`) is a live region: terms · error · connectors.

## The calls (window.unbroken, since v159)

Every call works through the same controls a person uses, waits until the app is ready, and answers with plain data.
Prefer them to clicking: they don't depend on the layout and don't break when a panel moves.

How every call answers (since v210):

- **One at a time.** Calls run in the order they're made: a call made while another is running waits for it.
  `status()` and `whenReady()` only read, so they don't wait.
- **Always awaited.** Every call answers a promise (`parts()` and `snapshot()` too, since v210).
- **ok, or why not.** The answer has `ok: true`, or `ok: false` with `error: { code, message }` when the app
  couldn't do it: `open-failed` (the picture didn't load), `not-ready` (red lines in the ready list, with
  `notReady`; an agent can't export past them), `export-failed`, `load-failed`, `no-layers`, `nothing-traced`, `no-picture`, `no-ink`, `off`.
- **A call made wrongly throws**, with `error.code`, before anything changes: `unknown-setting`, `bad-value` (a
  value out of range or not one of the options; the message says what it wants), `conflict` (two sizes at once),
  `not-allowed` (`export` with `anyway`), `timeout` (whenReady).
- **Ready means done.** `body[data-state]` turns `working` the moment a change is made, also while the app waits
  before starting a job (a debounce), and `ready` only once everything has finished and been quiet for half a second.

| Call | Does |
|---|---|
| `await open(url)` | Opens a picture from a link, or one you made yourself, as a `data:` picture (an SVG or PNG). Answers `status()`, or `ok: false` (`open-failed`) when it didn't load. Something that isn't a link is refused (`bad-value`). |
| `await parts({ widthMM, bandGapMM = 1, sideGapMM })` | The picture's parts, the way a logo is laid out: bands one above the other, then groups side by side within a band, split where the gap is wider than `sideGapMM` (default: a fifth of the band's height, at least 4 mm, so letters stay together and a mark beside a word doesn't); a dot over an i joins its line. Each: `box` (fractions of the picture, for `select`), `widthMM`, `heightMM`, `strokeMM` (typical stroke width), `shapes`, `share` of the ink. Sizes are for the whole picture's ink at `widthMM` (default: the width now, with no selection). The ink is read with the trace's own threshold (the picture's split between ink and paper, moved by `threshold`). |
| `await select(box \| null)` | Traces only that part (`[x0, y0, x1, y1]`, fractions), or the whole picture again. A new selection starts at the app's size: set the width after. |
| `await set({ … })` | Settings by name, applied in this order, each settled before the next: `madeFor` ("printer" / "plotter"), `input`, `text`, `font`, `textLines` (a text of several lines: `"in-place"`, a piece for each line as typed, the start and RULES.md rule 4; `"each"`, packed; `"one"`, joined), `needle`, `chocolate` (by value or part of the name: "0.84", "Dark"), `tracing` ("standard": every tracing setting back to the input's own standard, before any set with it), `style` ("centerline" / "outline"), `threshold` (−60 … 60), `smoothing` (the slider, 0 … 30), `ignoreSpecks` (0 … 200), `fillNarrowGaps` (an outline for a printer: gaps narrower than the needle can draw filled before tracing; on), `dropFarAway` (0 … 40), `looseEnds`, `cornersMM`, `crossings`, `allowOverlaps`, `lineGapMM`, `widthMM`, `pieces` (a picture: true for a G-code file a part), `splitMM`, `heightMM`, `letterHeightMM`, `fitInside` ([w, h]), `terms` (a number or "auto"), `copies` (more than a plate takes are shared evenly over the plates: the note `copies-dont-fit` says how many plates and how many on each), `fillPlate` (true: as many copies as fit the plate), `printHeightMM`, a base (`baseLayers`, `baseDensity` %, `basePattern` "lines" / "rings", `baseCover` "outline" / "inside", `baseTurn`), ties (`ties` true / false, `tieMaxMM` 2 … 20, `tieEveryMM` 4 … 40, `tiesInsideLetters` true / false, `tiesStandUp` true / false: a cake topper, ties row to row first), `name`. `spike` (since v227): true, false or `{ kind: "sharpened" / "straight", longMM 15 … 60, wideMM 1.5 … 12 (in pairs of lines, two at least), heightPercent 10 … 100 (how far up the print's wall it goes), solid, shiftMM, flare (false: a simple spike, one width, straight off the nearest flat of the piece; since v228), rootMM 0 … 12 (then: how far its fill reaches up inside the piece) }` (a spike to stand the piece in a cupcake; only what you give changes). A feature's settings follow (3D shapes, below); `molecule` (a name, one of the examples, or a SMILES, looked up as typed into the Molecule card) comes with what the design is, before the needle; `badge` (a name, or any of `{ name, number, shape: "box" / "oval", font: "sans" / "pebble", joins: "hidden" / "touching" / "strong", letterHeightMM }`: the Badge input, fitted to the needle) comes right after the needle. Every name and value is checked first, so a mistake changes nothing: an unknown name (`unknown-setting`), a value out of its control's range or not one of its options (`bad-value`), or more than one of `widthMM`, `heightMM`, `fitInside` and `letterHeightMM` (`conflict`: give one, the other follows). Answers `status()` with `adjusted`: each number the app changed from what was asked, `{ name, asked, got }` (a letter height raised to the smallest readable, a size grown to keep the lines apart). |
| `await optimize({ keep = true })` | Optimize tracing at the size now. Answers `{ ok, kept, changed: { sens: { from, to }, … }, message, status }`; `keep: false` shows what it would change and puts the settings back. Run it after the last size change. |
| `await snapshot({ pxPerMM = 8 })` | The printed line from above at a fixed scale, as `{ png (data URL), widthMM, heightMM }`. Snapshots at the same `pxPerMM` compare truly: use them for option sheets. `await snapshot({ view: "3d", turn, tilt })`: the print at a slight angle, solid, so its depth shows (a flat print: show it from above and like this; `turn` and `tilt` in degrees, tilt 0 side on, 90 straight down; a flat print starts at 0 and 65). A 3D shape: `await snapshot()` answers the 3D layers view as printed (solid: each line a lit bead of chocolate, once the layers are built; show people this, not the line work), `{ png, view: "3d", sizeMM: [width, depth, height] }`, fitted to the view (not to a fixed scale: compare by `sizeMM`). |
| `await export(kind, { download = true, anyway })` | `"gcode"`, `"dxf"` (for choc OS) or `"svg"` (the plotter's page). `download: false` answers the file's text instead (a picture in pieces: `files`, a `{ name, text }` each), and `bundle`: the zip a person gets, `{ name, files }`: the file(s), for G-code a picture of the print from a few angles (`…-preview.png`, and `…-photo.jpg` in a browser with a graphics card; each with a `dataURL`), the design (`.unbroken.json`), the original (a picture as `dataURL`, or `original.txt`) and the steps (`…-steps.md`, with this session's calls as code). A red line in the ready list stops a G-code export: answers `{ ok: false, error, notReady: [{ code, text, data }] }`. An agent never exports past one (`anyway` is refused, `not-allowed`): fix it, or tell the person why it can't be. |
| `await make(what)` | A 3D shape, from the 3D menu as a person taps it: `"vase"` or `"morph"` (new), `"vase from line"` or `"morph from line"` (the traced line becomes the shape from above, or a morph's bottom), `"relief"` (the picture, text or pattern in use stands out from an upright wall). `"2d"` or `"2.5d"`: back from 3D (to the line you had, or a drawing of the view). Answers `status()`, or `{ ok: false, message }` when it isn't offered now. Then set the shape by name (3D shapes, below). |
| `await save()` | The design as data: the same as File → Save design's file. Keep one per option to come back to it. |
| `await load(design)` | A design from `save()` (or a `.unbroken.json` file's contents) back on screen, as Open design (one undoable step). Answers `status()`. |
| `await compare(options)` | An option sheet for the owners to choose from: `options` is `[{ design, label }]` (designs from `save()`). One picture: a row each, with its name, size and the box it fits, time and chocolate a copy, the ready list's notes, the print from above (every option at one scale) and at an angle (as `snapshot({ view: "3d" })`). The design on screen is put back after. Answers `{ ok, png, options: [{ label, sizeMM, box, minutes, chocolateML, notes }] }`. |
| `await start(kind, more)` | A kind of piece's starting point (`settings.js` `starts`, the Recommendations in [RULES.md](../docs/RULES.md)): `"logo"`, `"words"`, `"molecule"`, `"badge"`, `"cake-topper"`, `"cupcake-topper"` (a piece on a spike), `"molecule-topper"`, `"cup"` …, its settings applied (a cup's vase made first), then `more` as `set()` takes it. Not the size: aim for what `start.start` says. Answers `status()` with `adjusted` and `start: { id, name, start, why }`; an unknown kind is refused, naming the ones there are. |
| `await replay(design, changes)` | The design made again with a change: the design (from `save()`, or the `.unbroken.json` in an export's zip) back on screen, then the change set as `set()` takes it: `replay(design, { needle: "1.19" })`. Starts from the design's own settings, so only the change differs. Answers `status()` with `adjusted`. |
| `await view(v)` | What the big view shows: `"line"`, `"plate"`, `"layers"`, `"page"`. |
| `status()` | What's on screen (below). |
| `guide()` | Where to read how to use the app: `{ start, rules, playbook, calls, manual, note }`, links beside the page. An agent pointed at the app starts at `llms.txt` (the same links); the page's head and the console say so too. |
| `await whenReady(ms)` | Waits for ready (or empty), answers `status()`. |

## Read what's on screen

`window.unbroken.status()` returns:

```js
{
  state, version, textLines, madeFor: "printer" | "pen plotter", input: "picture" | "text" | …, source, selection, name,
  pieces: [{ name, widthMM, terms, open }] | null,   // a picture in pieces, a text's lines …
  trace: { style: "centerline" | "outline", changed (the tracing settings that aren't the input's standard), terms, errorMM, connectors, threshold, smoothing, smoothingSlider },
  size: { widthMM, heightMM, asPrintedMM: [w, h], pickedByApp: { mark: "inside 40 × 40 mm" | "the smallest that fits", widthMM } | null },
  box: { fits, box: { id, name, widthMM, depthMM, heightMM } | null, fitsIn: [ids], sizeMM: [w, d, h] } | null,
                                                     // the smallest box it fits (settings.js boxes; docs/RULES.md)
  line: { widthMM, spacingMM, needle },
  layers: { count, heightMM, lengthM, minutes, tooShort, slowed, chocolateML, withPurgeML, text } | null,
                                                     // the Print step's layers as numbers; text: the readout;
                                                     // null while they're for an older design (off the Print step:
                                                     // view("layers") builds them)
  spike: { kind, longMM, wideMM and lines (as it prints), heightPercent, thickMM (that share of the print's height), solid, shiftMM, flare, rootMM, withSpikeMM } | null,  // a spike under the piece; withSpikeMM: the print's outside with it (null: pieces, a spike each)
  ties: { count, addedMMPerLayer, leftOut } | null,  // ties on: how many, line added, how many left out
  shape: { kind: "vase" | "morph" | "relief" | "model", sizeMM: [w, d, h], heightMM, capacityML, profile, plan, top,
           twist, lean, texture, move, rim, hint, morph: { bottom, top, check } } | null,   // a 3D shape, its settings
  badge: { name, number, shape, font, joins, letterHeightMM, smallestLetterMM (null until it's worked out), missing: [characters
           the font hasn't got], notes: [{ code, part }] },   // only while a badge is in use
  ready: [{ level: "ok" | "warn" | "bad", code, text, data }],   // the Print step's ready list: read the code
                                                     // (the Reference lists them), not the words; data: its numbers
  lastExport,                                        // "Exported … · …" (G-code, DXF or SVG) for the design on screen
}
```

- **error** is the line against the strokes that were traced. It can't see a part of the picture the trace left out.
- The ready list's **coverage** line catches some of that: the share of the picture's dark parts more than one line
  spacing from the line. It reads the picture with the trace's own threshold, so a part too light for the threshold
  doesn't count: compare `parts()` with a `snapshot()` to see what's missing.
- **pickedByApp**: the app sets the size of a new picture to fit inside 40 × 40 mm (nine to a box), or to the smallest that fits when that's bigger: set the size you want. It's null once a size is typed.

## 3D shapes

After `make("vase")` (or `"morph"`), `set()` takes the shape's settings by name, after the line's and before the name.
Every vase setting works on a morph too (a morph is a vase whose top differs). The order they apply in is the order
below; `vaseWidthMM` last, so the width holds whatever the shape, texture and rim do to it. A setting for a shape that
isn't the design is refused (`the design isn't a vase: make("vase") first`), and so is a kind the control doesn't
have (it lists the ones it has).

| Setting | Sets |
|---|---|
| `vaseShape` | The profile to start from: `"cylinder"`, `"bulb"`, `"tulip"`, `"footed"`, `"bowl"` |
| `vaseProfile` | The profile itself: `[[t, radius mm], …]`, t from 0 (the plate) to 1 (the rim) |
| `vaseHeightMM` | 2 … 500 |
| `vasePlan`, `vaseSides`, `vaseDepth`, `vaseRound`, `vaseFrontToBackMM` | The shape from above: `"circle"`, `"polygon"`, `"star"`, `"flower"`, `"flat"` (a plaque), `"drawing"` (a vase from a line); its sides or petals (2 … 24), depth and rounding (%), a plaque's front to back (mm) |
| `vaseTop`, `vaseTopSides`, `vaseTopDepth`, `vaseTopRound` | Another shape at the rim (`"same"` for none): the wall blends into it |
| `vaseTwist` | Degrees the shape turns from the bottom to the rim, −360 … 360 |
| `vaseLeanMM`, `vaseLeanDir`, `vaseLeanCurve` | How far the rim moves sideways (0 … 20), which way (degrees), `"straight"`, `"curve"` or `"bow"` |
| `vaseTexture`, `vaseTextureCount`, `vaseTextureTwist`, `vaseTextureSpacingMM`, `vaseTextureDepthMM`, `vaseTextureDir` | The wall's surface: `"none"`, `"ribs"`, `"rings"`, `"grid"`, `"weave"`, `"diamond"`; ribs round, their twist (a weave needs one), rings apart, depth (0.2 … 6 mm), `"out"`, `"in"` or `"both"` |
| `vaseMove`, `vaseMoveSizeMM`, `vaseMoveCount`, `vaseMoveShift`, `vaseMoveLattice` | The needle's movement: `"none"`, `"wave"`, `"zigzag"`, `"loops"`; size (0.1 … 4 mm), how many round, the shift each layer (%: columns to spirals), a lattice (layers each way) |
| `vaseRim`, `vaseRimSizeMM`, `vaseRimHeightMM`, `vaseRimCount` | `"plain"`, `"flare"`, `"rolled"`, `"scallop"`; how far out (or a scallop's rise), how far down, scallops round |
| `vaseWidthMM` | The width as printed: the profile scaled to it |
| `morphLetters` | A morph from one letter (or number) into another: `["A", "B"]` (the bottom, then the top) |
| `morphFont`, `morphSolid` | The letters' font (`"chocolate"`, `"desert"`, `"grand"`), solid letters |
| `morphFrom`, `morphTo`, `morphMatch`, `morphAutoTurn`, `morphTurn` | Where the change starts and ends (% of the height), how the ends pair up (`"corners"`, `"evenly"`), the top's turn: found (auto) or given (degrees) |

`status().shape` says what came out: the size as printed, how much it holds (`capacityML`, for reference: inside
the wall, above the base; null with no base, when it's open at the bottom), the settings as the shape has them, the vase's hint (how
wide it is, what doesn't print) and a morph's check. A relief's own settings (its rows, the inset's taps) are still
only on screen; the vase's work on its wall.

```js
await unbroken.make("vase");
await unbroken.set({ vaseShape: "tulip", vaseHeightMM: 80, vasePlan: "flower", vaseSides: 7, vaseTwist: 90,
                     vaseTexture: "ribs", vaseRim: "flare", vaseWidthMM: 60 });
const { png, sizeMM } = await unbroken.snapshot();         // the cup, as printed
const option1 = await unbroken.save();                     // keep it; load(option1) brings it back
```

## The controls behind the calls

For an agent that clicks instead (or to find a setting on screen):

| Refinement in plain words | Control |
|---|---|
| 2D, 2.5D or 3D (what it is: its own group at the top of the tool rail, above the tools) | `.dims-chip[data-dim="2d"]` a line for a pen plotter (the plot output), `[data-dim="2.5d"]` the line in layers for a printer (one layer is still 2.5D), `[data-dim="3d"]` opens a menu: a vase or a morph from this line, a relief from it, a new vase or morph, an STL file, the sample skull cup. `document.body.dataset.dim` says which it is. From 3D, `[data-dim="2d"]` opens a menu: `[data-item=draw-view]`, or `[data-item=back]` (only when there was a line). The 3D menu's tiles: `.dims-menu [data-item=vase-line|morph-line|relief|vase|morph|stl]`; `?example=letters` is the A into B morph. With `?off=dims` the old For chips (`.map-for`) come back |
| Bigger / smaller | `#outW` or `#outH` (then a `change` event), or Fit inside a box: `#fitW`, `#fitH`, `#fitBtn` |
| Closer to the picture, keep thin parts | `#optBtn` (Optimize tracing, at the top of the Line step's Fit card; can take a minute), then `#optAccept` or `#optUndo`. It changes `#sens`, `#blur`, `#minLen`, `#loose` and the terms; never the size, needle or painted areas. |
| One line down each stroke / around each edge | `#modeCenter` / `#modeOutline` |
| More or less of the light parts | `#sens` (ink threshold), `#autoSens` |
| Smoother / sharper | `#blur` |
| Cleaner outline in tight spots (a W's notch, between serifs) | `#fillNarrow` (Fill gaps too narrow for the needle: on) |
| Leave out specks / far-away parts | `#minLen` / `#far` |
| Only part of the picture | `#selectBtn` (Select area): the preview switches to the whole picture; drag a box on it, then Trace selection |
| Fewer jumps between parts | `#loose` (Loose ends) |
| Needle, chocolate | `#needle`, `#chocolate` (Material); the line is `#lineW` + `#lineGapMM` |
| Copies | `#copies` |
| Taller | `#printHeightMM` |
| Stand a piece in a cupcake | `#spike` (Print: Spike), `#spikeStraight` / `#spikeSharp`, `#spikeLong`, `#spikeWide`, `#spikeUp`, `#spikeShift`, `#spikeSolid`, `#spikeFlare` (off: one width to the top, off the nearest flat), `#spikeRoot` (then: mm up inside the piece); or `set({ spike })`. When to: RULES.md, When to use a spike |
| Hold a large print's parts together | `#ties` (Print: Ties), `#tieStand`, `#tieInside`, `#tieMax`, `#tieEvery`; tap ties on `#tieEdit` (the person's taps, kept in `#tieEdits`), `#tieReset`; or a base: `#baseLayers` |
| Name the files | `#designName` |
| Files | `#gcodeBtn` (G-code, zipped), `#dxfBtn` (DXF for choc OS), `#exportBtn` (plotter SVG) |
| A picture, text or pattern in relief on a wall (flat plaque or round) | `#reliefMake` (Input card: Make a relief; made again it keeps the shape), then the vase's Shape (`#vpPlaque` Flat, `#vpThick`; `#vpCircle`) and Texture (`#vtRelief`; height: `#rlSmooth` + `#rlContrast`, `#rlSteps` + `#rlLevels`, `#rlShapes` + `#rlBevel`; `#rlLineW` (text, pattern); `#rlInset` (tap a part: in, flat, out; `texture.taps`); `#rlSwap`; `#vtDirOut` / `#vtDirIn` / `#vtDirBoth`; `#vtSideFront` / `#vtSideBack` / `#vtSideBoth`, `#vtFace` (a polygon), `#vtTurn`, `#vtSpan` (round); `#vtDepth`) |
| Text for a printer | Made from the font's strokes, not traced (features/textline; `?off=textline` traces it): `st.walk.vector` is true; round letters open at the top, joins (connectors, `st.jumpF`) along the baseline; `body[data-made="strokes"]` then, and the tracing-only rows hide. Desert is made from its outlines (smallest height `UNB_FONTS.desert.minCap`); Chocolate is still traced. Morph letters are at least 17 mm. Layers tool: `#layerTotal` sets the number of layers (base included) |
| Live or on a press | The Live switch beside Trace (features/live, `?off=live`): off, setting changes wait and `#liveGo` (▶ Update) runs them once; `status().waiting` counts them, `body[data-waiting]`. `unbroken.set()` always applies at once. Kept on the device (`localStorage` `unbroken.live`), not in a design |
| A morph (a shape at the bottom changing into another at the top) | `#mfMorph` (Kind: Morph), the 3D menu's A new morph or One letter into another (`morphLetters("A", "B")`), or `#moFromLine` (Line tool: the traced line at the bottom). The rail: Bottom (`[data-node=mbottom]`: `#mdBotDraw` / `#mdBotLetters`, the canvas `#mdBotPad`: draw with the pointer, `#mdBotUndo`, `#mdBotClear`, `#mdBotText` letters, `#mdBotMirror` flipped left to right), Top (the same with `Top`; `#moFonts` lettering, `#moSolid`), Size (`#mdSize` canvas mm, `#mdHeight`), Change (`#moFrom` / `#moTo` %, `#moCorners` / `#moEven`, `#moTurn`, `#moAuto`, `#moMsg` the verdict, `#moFlip` Turn it over). The design: `st.model.vase.pad` ({ size, font, solid, bottom, top }: each { mode, strokes in canvas units −0.5…0.5, y up, text, mirror, font: each end its own lettering }). `#mfVase` turns it back into a vase |
| Check the print by eye | 3D layers view, `#pvAbove` (From above: straight down on the plate); View menu `#pvLight` (auto, front, raking: raking shows a relief best) and `#pvLightFrom` (degrees clockwise from the top) |

Steps: `label[for=viewArt]`, `label[for=viewDesign]` (Line), `label[for=viewChoc]` (Print), `label[for=view2D]`
(Plot). The map opens the panel a control is in when it's clicked (see the tests' `mapNav` in
`source/tests/lib/app.js`).

## How to work with a person

The rules first: [`docs/RULES.md`](../docs/RULES.md), the one place for the rules and guidelines. Then the full playbook, with what the trials taught (sizes for lettering, when to split into pieces, what made things
worse): [`docs/AGENT-PLAYBOOK.md`](../docs/AGENT-PLAYBOOK.md).

Make options first, then refine (decided 23 November 2026): people rarely know what they want before they see it.
Ask up front only what a preview can't show: printer or plotter, and a rough size or box. Then show a few distinct
options side by side with their numbers (whole picture at the app's size; larger after Optimize tracing; split into
parts; simplified), let the person pick, and turn their words into the refinements above, showing each new version
next to the last.

Never send a file to a printer: export only, for the person to check (decided 17 October 2026).
