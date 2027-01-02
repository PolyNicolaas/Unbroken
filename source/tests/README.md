# Test plan

Unbroken turns a picture into one continuous line that a chocolate printer draws without ever
stopping the flow. A bad line wastes chocolate and time. A bad G-code file can drive the needle somewhere it shouldn't
go. These tests check every promise the app makes, from the traced line to the printer file. Each test records **why it
exists** and **what counts as passing**, so a failure says exactly what broke.

Every test here traces back to a real problem, either one that happened or one the design depends on avoiding. The
*Why* line of each test says which.

## When to run

| Situation | Command (from `source/tests/`) | Time |
|---|---|---|
| After every change | `npm run test:fast` (quick engine tests + A01, A12, A60) | about 1 min |
| After changing the engine (`source/engine/`) | `npm test` | about 1 min |
| Before publishing (the build runs it too) | `npm run test:all` | about 9 min |
| One test | `node run.js --only E01,A05` | |

**Rules.** A change is published only when every test passes. If a limit has to change, the reason goes in the
results log below, in the same change. A limit may be tightened whenever the app gets better, and must never be
loosened quietly.

## Setting up

```
cd source/tests
npm install                     # canvas for the engine tests, Playwright for the app tests
npx playwright install chromium # once, for the app tests (or set UNB_CHROMIUM to a Chrome/Chromium binary)
npm run images                  # optional: photo test images (needs Python with scikit-image)
```

Without the photo images, the tests that use photos (E03, E05, E13) run on the drawn scenes only and say so in the
report.

## How the tests work

- **Two kinds.** *Engine tests* (E) run the tracing engine in Node without a browser, using
  [`lib/trace.js`](lib/trace.js). That file runs the same engine stages, in the same order and with the same defaults,
  as the app. *App tests* (A) open the real `web-app/index.html` in a headless browser from a local web server, click
  through it like a person would, and read what the page shows.
- **Known answers.** Wherever possible a test draws its own picture in code, so the true line is known exactly (see
  [`lib/scenes.js`](lib/scenes.js)). The tests measure against that truth instead of against another output of the
  app. That is how the wobble problem was found: the old error number compared the line with the same pixels it had
  copied.
- **One file per test.** Each file in `engine/` and `app/` exports its ID, title, *why*, *how*, *pass when* and a
  `run()` that returns pass/fail checks with the measured values. The catalogue below is generated from those fields
  (`npm run plan`), so the documentation and the tests can't drift apart.
- **Report.** Every run writes `results/latest.md`, a readable report with every measured value next to its limit,
  and `results/latest.json`. The command exits with an error if anything fails.
- **Proven to catch problems.** When a test is written, the behaviour it guards is broken on purpose to confirm that
  the test fails. On 2026-10-14: switching off stroke splitting made E02 fail at 81% coverage, switching off the
  subpixel line made E01 fail at 0.22 px, and switching off crossing removal made E05 fail with 123 crossings.

### Adding a test

1. Create `engine/E14-short-name.test.js` or `app/A11-short-name.test.js`, copying the shape of an existing test.
2. Fill in `title`, `guards` (a few words for the table), `why` (the problem it prevents), `how` and `pass` (numbers
   and the date they were measured). Mark it `slow: true` if it takes more than about 15 s.
3. Break the behaviour on purpose and check the test fails, then put it back.
4. Run `npm run test:all`, then `npm run plan` to refresh the catalogue below.

## Test catalogue

<!-- catalogue:start -->

### Engine tests

| ID | Test | Guards against | Time |
|---|---|---|---|
| [E01](#e01) | Line accuracy against known drawings | wobbly or drifting lines; the trace not following the drawing | – |
| [E02](#e02) | Tightly packed strokes are traced separately | close lines merging into one blob | – |
| [E03](#e03) | Filled areas are not broken up by stroke splitting | holes punched in pale fills; a logo turning into dozens of specks | – |
| [E04](#e04) | Far-away groups: specks dropped, real elements kept | half a drawing silently disappearing | – |
| [E05](#e05) | No self-crossings, in the preview and in exported files | the printed line crossing itself (a blob of doubled chocolate) | – |
| [E06](#e06) | Minimum line spacing is kept | neighbouring chocolate lines flowing into each other | – |
| [E07](#e07) | Smallest print size that keeps the spacing, loops included | nonsense sizes from the "Smallest that fits" search; results that depend on history; a size that only fits before the strands and stroke-end loops are added | – |
| [E08](#e08) | Copies are packed on the plate without touching | copies printed off the plate or into each other | – |
| [E09](#e09) | G-code stays on the plate and is well formed | the printer head driven outside the plate; broken or partial G-code | – |
| [E10](#e10) | Lettering: height, letters never touching, even spacing | letters printed into each other; uneven or wrong-sized lettering | – |
| [E11](#e11) | Every export format is a complete, readable file | truncated or malformed exports | – |
| [E12](#e12) | Background engine gives the same answers as the page | the worker and the page computing different traces | – |
| [E13](#e13) | Tracing time stays within budget | a change making tracing several times slower | – |
| [E14](#e14) | The settings file is complete and consistent | a typo or wrong value in settings.js | – |
| [E15](#e15) | The theme file defines everything the app draws with | a renamed or deleted colour in theme.css leaving parts of the app unstyled | – |
| [E16](#e16) | Stroke ends turn in a round loop, never back over the line | the needle retracing its own line at the end of a stroke, or a stroke end printing past where it was drawn | – |
| [E17](#e17) | The line is three real series, x(t), y(t) and z(t) | the X/Y/Z series drifting from what is drawn, exported or printed, or Z changing a flat print | – |
| [E18](#e18) | Where strokes meet: no crossings, and the full spacing | strands swapping sides at junctions (crossings the clean-up unties into knots), and strands squeezing together where strokes meet | – |
| [E19](#e19) | Round corners: the drawing's sharp corners get the chosen radius, nothing else moves | corners left sharp, smooth curves bent out of shape, junctions, stroke ends or connectors moved, and strands crossing or crowding after rounding | – |
| [E20](#e20) | Infill: enclosed areas filled with the same line, one spacing apart | fills that cross the line, crowd it, leave big holes or break it into pieces; small areas filled when they were meant to be left open; the infill counted as error | – |
| [E21](#e21) | Layers: flat filled base, spiralling walls, one continuous 3D path | layers that collide or leave gaps, a flow that doesn't ease in and out, a stack that stops or jumps, and G-code that travels through a finished print | – |
| [E22](#e22) | Pen fills: the areas the pen line closes off, hatched one pen per layer | gaps that don't close (or close too far), slivers that don't merge, fills that spill over a line into the next area, stop short or overlap the outline's ink, miss spots, or end up in the wrong layer | – |
| [E23](#e23) | Models: STL slices become one fitted line per layer, stacked into a spiral | STL files read wrongly, slices that miss or break a loop, walls on the wrong side of the surface, separate parts or holes left out, layers that don't add up to the model's height, and seams between layers | – |
| [E24](#e24) | 3D → 2D: a model drawn as lines, hidden lines removed | hidden edges drawn through the model, outlines lost on curved surfaces, the flat-face diagonals of a mesh drawn as lines, and a fold angle that doesn't thin the drawing | – |
| [E25](#e25) | The engine's parts load in the same order everywhere, and share helpers only through 00-util.js | a part missing from the page or the worker, parts loaded in a different order in different places, and a part quietly using another part's private helper (which would break as soon as the files are reordered) | – |
| [E26](#e26) | Edge cases found in the October 2026 bug hunt stay fixed | NaN lines from a one-pixel drawing, straight lines measured as a dot, closed walks offset differently at their seam, open slices split in two, line ends that don't join across a grid boundary, padded STL files rejected, and small mm drawings or many small shapes that take seconds | – |
| [E27](#e27) | Each field of the app's shared state is set by its owner | a file quietly changing state another file is responsible for, which is how stale views and "who changed this?" bugs start | – |
| [E28](#e28) | G-code starts, stops and moves between copies the way choc OS does | a blob or a string of chocolate at the end of each copy, an empty needle at the start of the next, no purge line, and a plunger speed that ignores the needle | – |
| [E29](#e29) | Engine fixes from the October 2026 code review stay fixed, and models can be cut | a kink in the line beside a junction on small prints, an error readout that reports the strands' deliberate offset as fitting error, connector lanes that slow to seconds on a drawing with many loose ends, a model cut that slices the wrong part, a hollow model whose inside surface is traced too, a sparse fill that leaves out an inner ring, and a model of overlapping shells whose body is taken for a hole | – |
| [E30](#e30) | Support: overhangs measured, and held up by the print's own wall (a flared skirt or a thin wall) | a model that reaches out over nothing without a warning, a support that still leaves a layer stepping out too far, a skirt that ends in the air under a thin arm, a support that leaves a slit beside the model or stands apart from it (the line would have to join a second loop on every layer), a skirt that shrinks an arm from its sides instead of bracing it back into the model, and a thin wall that fills the whole space under an overhang | – |
| [E31](#e31) | Text pieces: a line map per line of text, different pieces packed on one plate, and pieces kept together | a line's letters missing from its own line map or leaking into another's, the whole text's line map changing, pieces placed over each other or off the plate when they'd fit, and pieces left out when they don't | – |
| [E33](#e33) | Geometric art: every style draws the line it promises, and the one-line styles trace as one line | a pattern that crosses itself or touches where it promises an even gap, a closed style that doesn't close, a seed that doesn't give the same pattern again, and a one-line pattern the tracer breaks up or doubles | – |
| [E34](#e34) | Grey levels: a picture as a few flat greys, their edges as lines, and the background removed from a tap | levels that miss a grey the picture has, specks that survive Smooth blocks, edges drawn where nothing is traced or missing round a traced block, a tapped background that isn't removed, and patterns made for plotting that break the printing limits or take too long | – |
| [E35](#e35) | Separate strokes: a line map as strokes the pen draws one by one | strokes broken up along a plain line, a junction that isn't split, a closed ring drawn as an open stroke, specks kept, strokes in an order that sends the pen back and forth, and points off the drawn line | – |
| [E36](#e36) | Fills per grey: each grey level's blocks filled with its own style, inside its edges | a fill that strays outside its grey or onto the grey's edge, hatch rows at the wrong spacing or angle, cross-hatch without its second direction, rings that don't step in, a pattern that isn't cut to the grey, and a grey with no pixels that still draws | – |
| [E37](#e37) | Photos: the page found in a photo, straightened, and cleaned for the line | a page in a photo not found or its corners off, the perspective not undone, a shadow left on the paper, ink lost or table left along the edges, a faint line not darkened, a page claimed in a photo with none, and an object's colour cast kept | – |
| [E38](#e38) | Cut out the object: a box round it, and keep / remove strokes, give its mask | the floor an object stands on kept with it, the wall behind it kept, part of the object lost, a Remove stroke that doesn't remove, a Keep stroke that doesn't keep, and a box round the whole picture keeping everything | – |
| [E39](#e39) | Molecules: atoms and bonds drawn as a skeletal formula | a double bond's second stroke outside its ring, carbons labelled, a hetero atom unlabelled, a bond running into its label's letters, the hydrogens on the side of the bonds, and RDKit's JSON read wrong | – |
| [E40](#e40) | Editing a structure: bonds, rings, elements, hydrogens and the mol block | a new bond at an awkward angle or on top of an atom, a ring that doesn't fuse onto the bond or atom it was put on, an aromatic ring with two double bonds on one carbon, hydrogens that don't follow the bonds and charges, and a mol block RDKit can't read | – |
| [E41](#e41) | Colour levels: a picture as a few flat colours, telling apart colours of the same brightness | a red and a green of the same brightness merged into one block (as greys they are one), colours out of order, a removed background coloured in, and blocks that don't hold their own pixels | – |
| [E42](#e42) | Infill on a mask: only the areas asked for are filled (a printer's filled levels) | a level set to Fill filling every enclosed area, or none, and the fill no longer one line with the outline | – |
| [E43](#e43) | Cut-out strokes keep their own brush size; a plain light photo of an object stays light | every Keep and Remove stroke drawn with the newest stroke's brush (a thin Remove stroke growing fat after a big Keep dab elsewhere), strokes as plain point lists no longer working, and Object cleaning turning a nearly plain white photo black | – |
| [E44](#e44) | Molecules (October 2026 review): an NH's H clear of the bonds, every element, charged atoms' hydrogens, too many bonds named | an NH label's H drawn on a bond (the bonds piece and the label piece printing the same strokes twice), uranium or radium read as ?, wrong hydrogens on a charged atom (BH₄⁻ as BH₂⁻, N²⁺ as NH₄²⁺), and a carbon with five bonds sent to RDKit without saying which atom is wrong | – |
| [E45](#e45) | Level fixes: a filled block on the picture's edge is closed off, Colours with light lines on dark, fine plotter fills | a printer's Fill never filling a block that touches the picture's edge (its outline open along the border), Colours with Light lines on dark counting black ink as paper, and a plotter fill finer than one working pixel quietly coarsened | – |
| [E46](#e46) | The test matrix: the L9 array is balanced, main effects pick the best level, the comb counts | an L9 where a level of one setting misses a level of another (its effects would mix), main effects that average the wrong runs, and a comb with the wrong number of teeth | – |
| [E47](#e47) | An aldehyde's H is drawn on a bond of its own; a ketone's carbon stays bare | an aldehyde (CHO) drawn without its H, so it reads as incomplete; an H put on a ketone or an acid; the H on top of another bond | – |
| [E48](#e48) | Stroke ends as a smooth turn: as wide as the strands beside it, no bulb, the spacing kept | a bulb (a loop wider than the stroke) at every tip when Stroke ends is Smooth turn, and a smooth turn that brings the strands closer than the spacing or crosses the line | – |
| [E49](#e49) | Every edge doubled (a molecule): rings out and back like chains, the spacing kept, the line closed | a molecule printed with some bonds single (a ring walked once round) and others as pairs (chains, out and back), a doubled ring whose two passes run the same way (one on top of the other), and an open line that leaves its way from start to end single | – |
| [E50](#e50) | A hollow single-wall print: a layer stepping in over the empty inside is caught, and Support: Slope turns the ledge into a slope | a layer that steps in past its own wall (nothing under it on a hollow print) reported as fine, so no support is offered; a Slope that changes the whole model, or leaves the ledge | – |
| [E51](#e51) | A base denser than 100% (up to 125%): rows closer than a line width, for a surely solid base | a base density over 100% clamped back to 100% (no denser), or no limit (a base packed far past what the needle can lay) | – |
| [E52](#e52) | Spirograph: up to six wheels, a centre path drawn by hand, and a frame that crops | a third wheel and on doing nothing, a design with Second wheel ticked losing it, a centre path that doesn't move the figure or closes a line that should be open, and a crop that draws outside its frame or sizes the canvas by the drawing instead of the frame | – |
| [E53](#e53) | Spirograph: the figure's size changes along the line (Size at start → Size at end) | a size that doesn't change the figure, a growing figure left closed (its ends joined across the drawing), a figure that grows the wrong way, and designs from before v128 drawn differently | – |
| [E54](#e54) | Lettering for a printer: letters joined along the baseline, near-misses closed, i and j dots, the measured smallest height | lettering full of connectors, stroke ends that blob into their letter, dots that run into their stems, letters printed too small to read | – |
| [E55](#e55) | Chocolate font: Cyrillic in choc OS's style (Russian, Ukrainian, Belarusian Ў) and its missing punctuation | Cyrillic lettering in the Chocolate font printing as “?”, or new letters that don't sit with choc OS's own | – |
| [E56](#e56) | Lettering: every open stroke drawn out and back, a letter's loops once round (doubleOpen) | letters printed with some strokes as a single strand, so two neighbouring strokes read as one (ll as one l) | – |
| [E57](#e57) | Vases: a profile turned round, ribs and rings on the wall, a wave, zigzag or loops along the path, and the stacking check | a profile that misses its own points, a vase whose path doesn't follow its settings (radius, how many waves, twist), a jump between laps, loops that don't loop, and a shift that moves a lap off the one below without the check saying so | – |
| [E58](#e58) | The core doesn't name a feature, and features keep to themselves | a core script calling a feature's function by name (the app would break with that feature off), and one feature leaning on another without saying so | – |
| [E59](#e59) | Vase shapes: polygons, stars, flowers and a drawing's outline seen from above, twisting, blending to the rim, leaning; strength curves, grid, weave and diamond textures, a lattice, flared, rolled and scalloped rims, a footed shape | UNB.vaseStack and UNB.vaseOutline (17-vase.js): the vase's plan, twist, planTop, lean, strength, texture kinds, move.flip and rim | – |
| [E60](#e60) | A printer's own G-code lines: at each layer, and before and after each copy | a printer that needs a line at each layer (a fan, a display, a pause) or around each copy getting no way to say so, and placeholders left unfilled in the file | – |
| [E61](#e61) | A base fills the drawing's whole outline, not only what the line encloses | a base that leaves the gaps opening to the outside empty (between a labyrinth's branches, round letters), so it isn't a solid layer under the walls | – |
| [E62](#e62) | A vase from a traced line: the line itself as the shape from above, followed exactly | a long traced line (a labyrinth's) cut short by the plan's 1440-point table or the lap's point limit, so the vase's walls lose its corners and gaps | – |
| [E63](#e63) | Ties: more connectors across the gaps between a drawing's parts, still one line | ties that cross the line or each other, cut across a letter's closed bowl, reach further than asked, bunch up, or break the line into pieces | – |
| [E64](#e64) | Gaps too narrow for the needle are filled before an outline is traced | an outline squeezing two walls into paper narrower than the needle can draw (where they're pushed apart and wobble), and the fill eating gaps wide enough to draw or thin dark strokes | – |
| [E65](#e65) | A picture in relief on a wall: flat (a closed loop) or round, on the front, back or both | the picture on the wrong face, mirrored, raised where it's light, leaning further a layer than a bead holds, or turning tighter than the bead | – |
| [E66](#e66) | A relief's direction: standing out, pressed in, or both (mid-grey on the wall) | a picture pressed the wrong way, Both not centred on mid-grey, or a plaque's front and back pressed into each other | – |
| [E67](#e67) | A relief's height from its source: Smooth, Steps or Shapes, a text's strokes, specks, taps, transparency, and what can't be printed | a style that doesn't do what it says (a slope that isn't one, steps that aren't flat or the wrong number of them, shapes that keep their greys or lose their rounded edge), a text's stroke not thickened to its line width, a speck smaller than the bead left in, a tap that presses in or flattens the wrong part, and a thin band across the wall not flagged as short | – |
| [E68](#e68) | Morphs: one letter as one outline, paired corner to corner, each lap kept apart, and the check that finds a turn | UNB.morphLetter (20-morph.js) giving more than one outline or none for a capital, ! or ?; the corner pairing or keeping laps apart going back to letting a morph cross itself; UNB.morphCheck not finding a turn, not flagging a morph too short to print, or its height suggestion; a vase without the morph's settings changing | – |
| [E70](#e70) | Big morphs (M1): words of up to 4 letters, 5 over two touching lines, solid letters, the morph's patterns | engine/20-morph.js: UNB.morphLetter making a word or two lines as one outline (and refusing too many letters), Solid letters filling every counter, UNB.MORPH_PATTERNS and UNB.morphPattern (closed loops, a minimum width for the channels), and the check passing what the 125 mm trials passed | – |
| [E71](#e71) | Morph letters: the digits in every lettering, one letter into another, one number into the next | engine/20-morph.js (UNB.MORPH_CHARS with 0–9) and engine/morph-fonts.js (Desert's and Grand's digits): each digit one outline, and letter to letter and digit to digit passing the check as the 28 November trials did | – |
| [E72](#e72) | Lettering made as outlines: every morph character at the morph's smallest height, Desert text at its own, the text line's joins and slits stamped | web-app/features/morph/morph.js (MORPH_MIN_CAP: 17 mm), engine/morph-fonts.js (Desert for text: its minCap) and engine/20-morph.js (morphOutline: joins worked out in the box round their two pieces, joins and slits stamped without a distance transform of the whole grid) | – |
| [E73](#e73) | The manual is complete and current | the manual (the Help panel, MANUAL.md for agents) going stale: a new setting, call, tool, feature or example with no place in it, a broken link between its pages, or its built files older than the pages and the code | – |
| [E74](#e74) | A design fitted to the needle: badges as one line, every letter and digit, three joins, three needles; what's too small said; any module's design | engine/21-fit.js (UNB.fitDesign, fitSmallest, scaleDesign), engine/22-badge.js (UNB.badge, badgeMissing) | – |
| [E75](#e75) | A spike under a piece: one line, the length asked, filled, and nothing overhanging | source/engine/23-spike.js | 49.3 s |

### App tests

| ID | Test | Guards against | Time |
|---|---|---|---|
| [A01](#a01) | The app opens and traces the sample | a blank or broken page | – |
| [A02](#a02) | The page stays responsive while tracing | the page freezing while a trace is worked out | – |
| [A03](#a03) | Line width, gap and needle settings hold in the trace | needle sizes and gaps not reaching the trace; the 3D tab's needle and the Trace tab's line width disagreeing | – |
| [A04](#a04) | Text source: fonts, readable height, twelve-line limit | unreadable or unprintable lettering | – |
| [A05](#a05) | Plate, copies and G-code export, end to end | the plate view, copies or the exported G-code disagreeing with the design | – |
| [A06](#a06) | View menu works on desktop and phone widths | display options unreachable, or the menu cut off on a phone | – |
| [A07](#a07) | Undo, redo, and saving and opening designs | lost work; a saved design that doesn't come back the same | – |
| [A08](#a08) | Optimize tracing improves or keeps the trace, and undoes cleanly | the optimizer making things worse, or leaving settings changed after Undo | – |
| [A09](#a09) | Select area and erase tools | hand edits not reaching the trace | – |
| [A10](#a10) | Works without background workers, with the same result | the app breaking when opened straight from disk | – |
| [A100](#a100) | An input pushes its own standard tracing settings; nothing locked, back to standard, the picture's own left as they were | web-app/js/trace.js, js/state.js addArtKind (trace, label, original), js/art.js artApply, js/agent.js (input, tracing, open), js/controls.js loadURL | – |
| [A101](#a101) | The Badge input: typed, shaped and joined on its card; drawn again for another needle or size, never stretched; saved, undone, exported, and by an agent | web-app/features/badge, js/pipeline.js (an input's own smallest, sizeMarks and setSize), js/art.js, js/agent.js (a setting after the needle), js/state.js addArtKind | – |
| [A102](#a102) | Every G-code export has a picture of what it should print, from a few angles, and one like a photo | web-app/features/printpicture (printpicture.js the sheet, photo.js the photo look), export.js exportBundle's exportFiles moment, layers.js litBeads with its own colour, light and angle, agent.js agentSnapshot3D facing a turned copy to the front | – |
| [A103](#a103) | Spike: a piece gets a filled spike in its layers, its G-code and its room on the plate, not in its drawing | web-app/features/spike/spike.js, views.js printLine and printedSize, layers.js layerLine, pieces.js piecesPacked | 53.3 s |
| [A11](#a11) | The app follows settings.js, and survives a broken one | edited settings not reaching the app; a typo in settings.js breaking the app | – |
| [A12](#a12) | One interface: every control on a step of the map, one level only | a control no step of the map shows (the map shows one step's settings at a time, so a card no node holds can't be reached), a panel wider than its column on a phone, and a Simple / Advanced switch coming back | – |
| [A13](#a13) | One size slider: never below the smallest that fits, a new picture starts inside 40 × 40 mm, bigger prints traced finer | a print sized below what the needle can keep apart, marks out of order or in the wrong place, typed sizes slipping under the minimum, and big prints traced no finer than small ones | – |
| [A14](#a14) | Layers: a base and an infill on the 3D tab, walls as Design draws them; the G-code climbs | infill leaking back into the Design trace, a base or infill whose fill doesn't show or reach the G-code, a density that doesn't change the fill, a layer readout that doesn't follow the settings, and G-code that stays flat | – |
| [A15](#a15) | 2D tab: the pen line on the page, SVG for Saxi (and the DXF for choc OS on the 3D tab) | a pen file that still carries the chocolate's doubled strands and stroke-end loops, a page that doesn't match the paper chosen, a drawing off the page, and a missing too-big warning | – |
| [A16](#a16) | 2D tab: shapes to click and fill, one pen per layer | a click that fills the wrong thing or nothing, an area holding two pens at once, a removed pen leaving its fills behind, fills missing from the files or from undo and design files | – |
| [A17](#a17) | 3D models: load an STL, turn it, slice it on the 3D tab, set its height, export | a model that doesn't load, image controls left showing for a model, turns that don't change how it stands, a height that doesn't scale it, G-code that doesn't reach the top, and a model that can't be left again | – |
| [A18](#a18) | 3D → 2D: Draw this view turns a model into a traced line drawing | a drawing preview that doesn't follow the fold angle, a drawing that doesn't become the traced picture, and losing the model or the drawing when switching sources | – |
| [A20](#a20) | Races found in the October 2026 bug hunt stay fixed | a cancelled background worker breaking the next run, an old term-count sweep overwriting a new trace, typed text coming back after switching to an image, the 2D page keeping a drawing that's gone, and two open tabs overwriting each other's notes | – |
| [A21](#a21) | Size card: the gap leaves the size alone, fit inside a box, the plate limit, and text's size and letter size linked | the size jumping when the gap between lines changes, a print that can't be made bigger than the plate for 2D, a plate limit that doesn't hold, a box fit that overflows, and text whose size and letter size disagree | – |
| [A22](#a22) | The big view: the 2D page and the 3D layers, played, and the layers turned | fills and layers squeezed into the side panel, a big view that doesn't follow the tab, an animation that only works on the line, and a 3D view that can't be turned | – |
| [A23](#a23) | Zoom in every view, and One copy / Whole plate | a zoom that moves what's under the pointer, clicks and tools that land in the wrong place once zoomed, a zoom shared between views, and the copies crowding the view while you work on the design | – |
| [A24](#a24) | One drop area for every input file | an STL or a design file dropped on the page being refused as 'not an image', a drop area that doesn't open the file chooser, and a wrong file changing anything | – |
| [A25](#a25) | Print checks: help behind ⓘ, the cartridge warning, the ready list, the layer slider and the test print | explanations crowding the panel again, a plate that runs the cartridge dry without a warning, an export with a problem that says nothing, a layer slider that doesn't follow the layers, and a test print whose strips don't step | – |
| [A26](#a26) | Print safety: a model's height doesn't follow you back, bad Fine-tuning boxes never reach the G-code, a typo in settings.js can't break the menus | a drawing printed as a tall tower after visiting a 3D model, a needle sent into the plate by an emptied First-layer Z, and a chocolate menu that stops working because of one quoted number in settings.js | – |
| [A27](#a27) | The G-code the app downloads: start lines, flow, feeds, layers, one copy at a time, travel above finished copies | a print file that pushes the wrong amount of chocolate, prints too fast for a layer to set, travels through a finished copy, starts the next copy before the last is done, skips the purge line, or leaves a copy without its unretract and wipe | – |
| [A28](#a28) | Support on the 3D tab: overhangs flagged, a skirt or a wall chosen, the step set in Fine-tuning | a model that reaches out over nothing exporting without a word, a Support choice that doesn't change the print, and an Overhang per layer box that's ignored | – |
| [A29](#a29) | A text of several lines prints a piece for each line, all on one plate, in one G-code file | lines of a text joined by a connector strand when they should print apart, a line left off the plate or out of the file, pieces laid over each other, a piece that isn't one continuous line, and the Trace tab's drawing changing because of how the 3D tab prints it | – |
| [A31](#a31) | The Art tab: one input at a time, traced, or plotted as drawn | an input that doesn't reach the trace, an input that forgets its settings when another is picked, a pattern that loses its one-line promise, art that can't be plotted without a trace, and the input lost by undo or a design file | – |
| [A32](#a32) | Image prep and plotting: grey levels, the background tapped, a picture turned, and art made for plotting | grey levels that don't change the trace, a grey set to Skip that is still traced, a tap that doesn't remove the background, a turned picture that doesn't turn, the printing limits holding back art made for plotting, a plotting pattern traced before it's asked for, and any of it lost by a design file | – |
| [A33](#a33) | The workflow: made for a printer or a pen plotter, Art → Line → Print or Plot, one switch for the line | both last steps showing (or the wrong one), the line switch offering a printer something it can't make, a picture starting untraced on the plotter, a picture on the plotter traced into one joined line instead of strokes, a pattern traced when it's plotted as drawn, the preview not following the step, and the Next buttons going nowhere | – |
| [A34](#a34) | Touch and scrolling: number steppers, the preview in view; fills per grey | a number box without − and +, a stepper that skips its step or limits or doesn't reach the app, the preview scrolling away with the settings, the settings panel moving the preview, or a closed panel leaving its space empty, and filled greys missing from the page or the SVG | – |
| [A35](#a35) | A clean start: the app opens empty, and every example is one tap away | a start that isn't empty, an empty preview that doesn't say how to start, later steps showing an old input while empty, an example chip that loads the wrong kind of input or nothing, and a picture example that leaves a picture pattern in use | – |
| [A36](#a36) | Take a picture: the live camera finds the page, its corners can be dragged, and the photo becomes a clean picture | the camera not opening, the page not outlined, corners that can't be dragged, a photo that isn't straightened or cleaned, the camera left running, the Photo card's settings not cleaning it again, Page corners or Clean up as a photo not working, and a refused camera leaving no way in | – |
| [A37](#a37) | The Trace switch: tracing on and off from under the preview, on every step | the switch missing from a step, a picture still traced with Trace off (or not shown), the Print step offering a print of an untraced picture, a turned-off trace not coming back, a pattern on the plotter traced before it's asked, a 3D model left without its slices, and older designs saved As drawn opening traced | – |
| [A38](#a38) | The layout: picture prep on the Art step, the tools on Line, the preview inside the window | Image prep or Grey levels back on the Line step (or missing from Art), the photo's settings outside the Picture card, the trace's tools showing on Art, a preview taller than the window on a laptop, a closed notice coming back, a Line card for a printer | – |
| [A39](#a39) | Cut out the object: a box dragged round it on the preview, Keep and Remove strokes, and only the object traced | the box not cutting anything out, the floor or wall left in the picture that's traced, a Remove stroke or Undo that does nothing, the cut-out lost by a design file or kept for the next picture | – |
| [A40](#a40) | The Molecule input: a name or SMILES drawn as a skeletal formula, traced or plotted as drawn | the examples not drawing, a SMILES or a name not laid out, a wrong name not said so, a molecule made for a pen plotter traced instead of plotted as drawn, its SVG missing strokes, and a design file losing it | – |
| [A41](#a41) | The structure editor: atoms, bonds, rings, elements and charges by tap and drag, Undo, Clean up, Use it | a tap or drag that doesn't add what it should, a bond that won't go double or triple, an element or charge that doesn't take, Erase or Undo doing nothing, Clean up not tidying, Cancel changing the molecule, and Use it not making the structure the Molecule input | – |
| [A42](#a42) | Colour levels: a picture as flat colours, each block traced or filled with a pen of its own colour | the Colours switch not changing the blocks, blocks that aren't the picture's colours, a filled block's pen not starting with its colour, the SVG without it, and the switch lost by a design file | – |
| [A43](#a43) | Filled levels on a printer: a block set to Fill prints solid inside its traced outline | a printer's Fill doing nothing, filling every enclosed area, offering the plotter's pen settings, or not reaching the layers and the G-code | – |
| [A44](#a44) | The picture's turn and photo through undo, Clean up as a photo, corners, the cut-out kept, the camera opened twice | undo losing the picture's turn (the card saying 0° on a turned picture, Unturn doing nothing) or its photo (the Photo card gone, Redo not bringing it back); Clean up as a photo starting from the unturned picture; corners dragged into a bow-tie or a point; the cut-out dropped by a Photo card change or by Text and back; undo into a cut-out wiping Redo; the busy chip going off while a cut-out still works; a camera left running after Switch camera and Cancel | – |
| [A45](#a45) | Molecules (October 2026 review): the Plate card's Molecule saved and undoable, the editor's Undo, redo and turning, the card after an undo, the plate hint | Molecule (Bonds and labels apart / One piece) lost from design files and undo, Use it after the editor's Undo saving the SMILES of the tidied structure, Ctrl/⌘ Shift Z in the editor undoing, a turned phone leaving the structure off-screen, the Molecule card's box and message left from before an undo, the plate hint saying the bonds print for a molecule without bonds, and Clean up on a carbon with five bonds not saying which atom | – |
| [A46](#a46) | Level fixes: levels only for a picture, an edge block filled, pens and modes kept apart, the advice and names | levels left on from a picture spoiling a molecule's trace, a printer's Fill skipping a block on the picture's edge, fill pens frozen from one picture into the next or into Colours, one printer tap turning the plotter's Fills into Both, the threshold advice with every level on Skip, and Colours' controls named Grey | – |
| [A47](#a47) | Workflow and state: Trace off on a printer, the output switched by undo, the Next bar's messages, a model start, opened designs, the phone bar | a printer exporting the last trace's G-code with Trace off, an undo that switches printer/plotter leaving the other step's cards, a Next bar export that seems to do nothing, a page error when a model goes to the plotter, a model start that can't be saved or undone, a design opened as drawn saying Nothing yet, a pattern saved as nothing-yet, a broken design file half-applied, and the phone's preview bar and 3D layers controls running off or over each other | – |
| [A48](#a48) | Tuning a chocolate: the Flow in Fine-tuning, and test prints of the flow and the first layer's Z | a Flow that doesn't reach the G-code, test strips that don't print what they're labelled, a first-layer Z test whose strips all start at one height, Use it that doesn't set the setting, and a Flow that isn't saved with the design | – |
| [A49](#a49) | Test matrix: the skull cup as nine copies, each with its own speed, flow and layer thickness (L9), scored for the best levels | copies printed with the wrong settings, a layer thickness that doesn't change the slicing, a comb that doesn't count its copy, a flow that doesn't reach the plunger, scores that don't pick the best levels, and levels or scores lost from the design | – |
| [A50](#a50) | A molecule on the Print step: its labels printed by their bonds, One copy showing them, and the structure turned | labels piled up at the molecule's corner in the G-code (each laid out from its own corner instead of the molecule's), One copy showing only the bonds, a Turn that doesn't turn or isn't saved, and an aldehyde without its H | – |
| [A51](#a51) | Spirograph: more wheels from the Pattern card, a centre path drawn on its pad, and the frame | the Wheels setting not reaching the drawing, the path pad not taking a drag, a path that isn't saved or undone, Clear not clearing, and the frame settings not showing | – |
| [A52](#a52) | Font picker: fonts that can write the text, style filter, Cyrillic and accents | lettering that silently prints “?” for letters the font doesn't have | – |
| [A53](#a53) | Text card: lettering toggles for a printer (join letters, close near-misses, i and j dots, measured smallest height) | lettering toggles that don't reach the print, or change a pen plotter's letters | – |
| [A54](#a54) | A text's lines printed in place: a piece for each line, keeping the layout as typed | a card or message whose lines get shuffled round the plate to save room, so it no longer reads top to bottom | – |
| [A55](#a55) | Layers card: Height's − and + move a whole layer | a Height button that does nothing | – |
| [A56](#a56) | The print's name: typed at the top, it names every file saved or exported, and is saved with the design | files named after the wrong thing, or all called "design" (a Cyrillic text's name used to come out empty) | – |
| [A57](#a57) | Opening a design: settings it was saved without come back as they were then, and the Text card follows it | an older design opening changed (new options switched on, the last print's name kept), and a Text card left showing the design before | – |
| [A58](#a58) | Lettering for a printer reads: every letter stroke a pair of strands, connectors along the baseline | two letters printed as one (ll as a single l), connectors across the tops and middles of letters, and a design in a removed font opening blank | – |
| [A59](#a59) | Make a vase: the profile editor, texture and movement, the Print step's checks, the G-code, undo and design files | a profile point that can't be dragged or added, a change that doesn't reach the print, the STL's controls (turns, cuts, walls, support) showing for a vase, a shift past what a bead holds not flagged, G-code that isn't the vase's height, and a vase lost on undo or from a saved design | – |
| [A60](#a60) | The tool palette: the design's rail, the output's screen, a panel per tool, settings as rows, examples in their own tray | a map whose line doesn't follow the design (a model sent through the Line step, a plotter ending in Print), a node that opens the wrong settings, a row moved out of its card and not put back (the step tabs would lose it), a warning from the ready list that doesn't reach its node, and the examples tray opening by itself | – |
| [A61](#a61) | Features switched off: how well the app does without each one (the modules' scoreboard) | a feature growing new ties to the rest of the app (the app breaking, or throwing errors, without a feature it used to do without), and the record of how modular the app is going stale | – |
| [A62](#a62) | Vase shapes in the app: the shape from above (a traced drawing's too), twist, strength, lattice and rim, undo, and a vase from before them | features/vase/vase.js: the Shape, Texture, Movement and Rim controls and their map chips, the strength curve editors, Make a vase from this line; model.js passing the lattice to the ready list | – |
| [A63](#a63) | Layout: no overlapping or cut-off words at iPad and laptop sizes, on every tool of the palette | map.js's layout (the band, the chips, a phone's row of the open step's chips), the cards' rows and readouts (app.css), any card that grows wider than the panel | – |
| [A64](#a64) | Each printer brings its own nozzles and G-code: adding one is an entry in settings.js | a second printer showing the first one's needles, a needle size kept that the new printer doesn't have, the menu's label stuck on Needle, a printer's own G-code lines not reaching the file, and the example printer in settings.js going stale | – |
| [A65](#a65) | Draw your own from the empty start: the pad takes the strokes, and Trace drawing traces them | the empty start's message (Start with a picture …) staying over the drawing pad, hiding it and catching every stroke, so nothing could be drawn | – |
| [A66](#a66) | Make a vase from this line: the traced line itself, pushed from the Line tool, becomes the vase | a vase made from a trace that doesn't say which line it used, a pattern's line turned into a coarse, notched outline, and a vase from a line that takes the example vase's bulb and waves | – |
| [A67](#a67) | Start over in the File menu: two taps clear the design and every setting | a full reset that's hard to find (it was only on the Examples tray), one that clears on a single slip of the finger, or one that keeps the design or a setting | – |
| [A68](#a68) | Ready for an agent: a picture from a link, a done signal, status() as data, readouts that say what they are | an agent (or a person) unable to load a picture from a link, guessing when the app has finished, misreading a choice from a screenshot, or acting on an export message for a design that has since changed | – |
| [A69](#a69) | The agent API: open, parts, select, set, snapshot, optimize and export through window.unbroken | an agent having to reach into the app's own functions (applySel, artUse, firing input events by hand) to do what a person does with clicks, or a call that answers before the app has finished | – |
| [A70](#a70) | A picture in pieces: its parts traced on their own at one scale, a G-code file for each | a picture's parts printed at different scales (they wouldn't fit together in a box), pieces sharing one G-code file when each should be its own, or the picture split when it should stay one line | – |
| [A71](#a71) | Ties: Layers adds struts across the gaps between a drawing's parts, to the print only | ties that don't reach the G-code or the layers' readout, that change the trace itself, that stay after they're switched off, or that are added for a pen plotter | – |
| [A72](#a72) | A relief: a picture standing out from a wall, flat (a closed loop) or round, printed upright | Make a relief not making one from the picture, the sides or the shape not reaching the wall, the picture changing width between flat and round, and a relief that doesn't export | – |
| [A73](#a73) | All settings (View menu): the settings for another kind of art stay in the panel, greyed, saying when they apply | a setting still hidden with All settings on, a greyed setting that can still be changed or says nothing, the note left behind when it's off or the setting applies again, the switch not remembered, and the hiding leaking outside the settings panel | – |
| [A74](#a74) | Fixes from making a relief, a vase, a pattern and text on an iPad-sized screen | a relief's note saying dark parts stand out whatever the Direction, Make a relief only on the Line step, a relief called a vase (the 3D model switch, the Input card), a font style tab that leaves the font as it was, and the size jumping with no word when a font or a pattern style needs it | – |
| [A75](#a75) | The interface on an iPad: one size as printed, the rail always at the left, controls big enough to tap | sizes that disagree (the Width box, the Size readout, the Plate card), the rail jumping to the right on Print, the preview resizing as the Tools bar comes and goes, controls too small for a fingertip, the Math panel empty, Make it 3D with nothing to make it from, a one-layer print's layer slider, and the old start message | – |
| [A76](#a76) | The rail keeps its shared tools in place; Design comes back where you were; small things from a third walkthrough | Size, Material or Print moving on the rail with the kind of art, Design opening Line instead of the tool you left, the files' name stuck on the art before, text checked tilted on the Print screen, and the empty start's faint corner label and live buttons | – |
| [A77](#a77) | A relief from a logo, text, a pattern or a photo: one button, the height style, the inset's taps, made again keeping its shape | Make a relief offered for one kind of source only, a logo starting as a slope instead of flat shapes, a tap on the inset that misses its part or doesn't go through Undo, making the relief again from something else resetting its shape, a text's baseline joins standing out, a pattern's lines run together into one block, and the relief not kept in a design file | – |
| [A78](#a78) | The Solid view's light (Front, Raking, Light from, the slope up the wall) and a relief from a picture with a transparent background | a relief's top and bottom edges shading like the wall round them, a raking light that leaves the wall black, the light forgotten on reload, Auto not raking for a relief, a picture's transparent background raised by Swap out and in like white paper, and white art on a transparent background starting with nothing raised | – |
| [A81](#a81) | UI cleanup (v182): one shape picker, lettering drawn, the verdict and From above on the preview, Layers for a vase, the tray and the folds | features/morph/morph.js, js/layers.js, js/map.js, js/controls.js, model.js: the vase's own shapes not in the morph's grid (or their radios left showing), the lettering buttons not drawing the letter, the verdict chip or the From above view missing or stale, a vase's Layers showing infill or a second height, the too-short warning without its fix, Trace shown for a 3D design, the Examples tray left over an open panel, Image prep not folded while it's off | – |
| [A83](#a83) | 2D · 2.5D · 3D: the header says what it is, the rail follows, and going between them keeps the work | features/dims/dims.js and map.js: the three chips (in place of For), the dimension read from the design, each one's rail (2D: the plotter's, no Layers; 2.5D: Layers on the design rail; 3D: the model's tools), the 3D menu (from this line, a relief, new, an STL), back from 3D to the line's source, 2D and 2.5D each keeping its own size, Input without 3D model and no Make it 3D rows, and ?off=dims giving For back | – |
| [A84](#a84) | One letter into another, numbers, Draw this view from 3D, the 3D Kind, the Examples grouped by D | features/dims/dims.js (One letter into another and the A into B example; 2D from 3D: Draw this view, or back to the line when there was one; the model card as Kind; the D's tooltip), features/morph/morph.js (digits in the Letters fields, the name A to B, the verdict and From above only on a morph) and map.js (the Examples tray grouped) | – |
| [A85](#a85) | The morph drawn: both ends on one canvas (Draw or Letters), the canvas's size, straight walls, the check, saved and opened again | features/morph/morph.js (the canvas, vaseCur.pad), engine/20-morph.js (UNB.morphDrawing) and 17-vase.js (a loop kept about the canvas's middle, plan.keep): drawing not making the bottom or the top, an open line not printing as a wall, letters too small to read, the canvas's size not being the piece's, the walls not straight, the check or the ready list missing, the canvas lost on saving, an old morph not opening, Make a vase leaving a top, ?off=morph leaving parts | – |
| [A86](#a86) | Layers: the number of layers for a 2.5D print, the height following | js/layers.js (the Layers field: whole layers, base included, kept in step with the Height and the base layers) and index.html (the field in the Layers card, hidden for a 3D model) | – |
| [A87](#a87) | Morph: each end has its own lettering; changing one leaves the other as it was | features/morph/morph.js (E.font per end, the picker following the Top or Bottom tool, a morph from before with one P.font for both) | – |
| [A88](#a88) | Text for a printer: one line made from the font's strokes, round letters open at the top, joins along the baseline | features/textline/textline.js and UNB.textOutline (engine 20-morph.js): the line built from the strokes, not traced from a picture; ?off=textline traces it as before | – |
| [A89](#a89) | Bug hunt (28 November 2026): an emptied text leaves no line, 2.5D from a shape with no line, one undo step per morph lettering | js/source.js and pipeline.js (lineGone: the old line cleared when the text is emptied), features/dims/dims.js (2.5D from a 3D shape opens its menu: Draw this view), features/morph/morph.js (the turn found is part of the change's undo step) and js/history.js (one copy's centred position isn't a change of its own) | – |
| [A90](#a90) | The Input tool: its own icon on the rail and its own tray; text shown from its strokes | js/map.js (MAP_NODES.input, inputTray: the Input card in a tray of its own, picking closes it and opens Art), css/app.css (the tiles) and js/source.js (a text made from its strokes shown sharp and thin, features/textline) | – |
| [A91](#a91) | Live or on a press: off, changes wait for ▶ Update, then run once | features/live/live.js (the hold and launch moments), js/controls.js schedule() asking hold and launch() saying so, js/agent.js (its settings run at once; status().waiting) | – |
| [A92](#a92) | Examples and Input open as small menus beside the rail, like the 3D menu; the drawing pad is clear | js/map.js (mapTray, inputTray, mapTrayPlace, the tiles with icons, closing on a tap outside or Esc), css/app.css (.map-tray, .map-pop-row) and js/tools.js renderDraw (no white sheet) | – |
| [A93](#a93) | A picture or text after a vase: Layers and Height are back in Height and time | features/model/model.js modelVaseMark (body[data-vase] only while the model is the input), js/layers.js (showHeight again when the input changes) | – |
| [A94](#a94) | Nothing left over from the last design: the skull after a vase or a morph, the rows after text, an open tool after Undo | features/model/model.js (the skull example loads the skull), js/pipeline.js (data-made only while the text is the input), js/map.js mapPartsSync with js/art.js useExample and js/history.js syncDesignUI | – |
| [A95](#a95) | Whole plate with many copies: one copy drawn, stamped at every place, as it looked drawn bead by bead | js/layers.js plateStamp (in drawPlateStack's Solid view) and its picture kept while only the view pans | – |
| [A96](#a96) | The Size card's Height: the print's whole size in one place, the same Height as in Layers | js/layers.js sizeHeight (mirrored with Layers' Height), index.html #sizeZRow, js/map.js sizeText (W × D × H) | – |
| [A97](#a97) | An agent makes a 3D shape through the calls: make(), the vase's and morph's settings by name, status().shape, save() and load() | web-app/features/dims/dims.js make(), features/vase/vase.js and features/morph/morph.js addAgentSetting, js/agent.js status().shape, the 3D snapshot, save() and load(); AGENT.md's 3D shapes | – |
| [A98](#a98) | The agent calls are reliable: ready means done, one call at a time, values checked first, sizes one at a time, the box, the layers as numbers, a molecule by name | web-app/js/agent.js (the queue, set()'s checks, status().layers, the answers' shapes), features/boxes (status().box from settings.js boxes), js/ui.js later() and main.js (body[data-state]), features/molecule addAgentSetting | – |
| [A99](#a99) | Every export keeps what made it: the file, the original as it came in, the design and the steps; replay() makes it again with a change | web-app/js/export.js exportBundle and stepsMarkdown, js/history.js designOriginal, designSteps and the design file's original and steps, js/controls.js originalOf, js/agent.js the call log, export()'s bundle and replay(), the engine's zip with a binary file | – |

#### E01

**Line accuracy against known drawings** · `engine/E01-ground-truth.test.js`

- **Why:** The traced line is what gets printed, so it must sit on the drawing. Wobble crept in once without anyone noticing (the line copied the pixel staircase and the refinement step pulled it back onto whole pixels), because the old error number was measured against those same pixels. This test measures against the true geometry instead, so that can't happen again.
- **How:** Draws five scenes whose true line is known exactly (two rings; circles, a box and a diagonal; the leaf's curves; packed rings beside a spiral; filled shapes in Outline mode) and traces each at 500 px with the app's defaults. It measures two lines against the truth, sampled every 0.5 px with connectors skipped: the fitted Fourier series (the trace itself), and the final line after crossing removal (what is printed). Crossing removal deliberately keeps the two passes of a retraced stroke about 0.75 px apart, so the final line is allowed to sit a little further off on scenes with retraced strokes.
- **Pass when:** Fitted series: mean distance ≤ 0.16 px, mean 95th percentile ≤ 0.45 px, no scene's mean above 0.20 px. Final line: mean ≤ 0.24 px, no scene above 0.40 px, ≥ 94% of the truth covered within 1 px. (Measured 2026-10-14: series 0.131 / 0.39 px; final 0.19 px, 96% covered. Before the subpixel line the series was 0.345 / 0.95 px.)

#### E02

**Tightly packed strokes are traced separately** · `engine/E02-packed-strokes.test.js`

- **Why:** Drawings often have lines closer together than the smoothing can resolve (hatching, concentric rings, spirals, lettering). They used to merge into one wide band of ink that was then outlined as a single blob, losing every line inside it.
- **How:** Draws six rings, eight parallel lines and a spiral with strokes 2, 3 and 4 px wide at centre spacings of 4–12 px (only spacings that leave paper between strokes), runs line detection and the walk exactly as the app does, and measures how much of each true line the traced path covers within 1 px.
- **Pass when:** Mean coverage over all cases ≥ 98%, and every case ≥ 88%. (Measured 2026-10-14: 99.4% mean, lowest 91%. Before stroke splitting: 80.6% mean, lowest 25%.)

#### E03

**Filled areas are not broken up by stroke splitting** · `engine/E03-filled-areas.test.js`

- **Why:** Stroke splitting (E02) cuts along light valleys inside dark areas. Inside a pale filled area, faint texture also makes light valleys; a first version cut those too and turned the logo's fills into 50 small outlines. Splitting must only happen where it leaves thin strokes.
- **How:** Draws pale filled shapes with faint darker texture lines and noise inside (like a printed logo), and traces with splitting on and off; repeats on the logo photo if the bench images are present.
- **Pass when:** Splitting on gives the same number of parts as splitting off, and the traced line length changes by under 5%, for the synthetic fills and the logo.

#### E04

**Far-away groups: specks dropped, real elements kept** · `engine/E04-far-groups.test.js`

- **Why:** "Drop far-away parts" exists to remove stray specks. It used to keep only the group around the single biggest piece, so a cluster of rings next to a spiral (seven smaller pieces) was thrown away entirely.
- **How:** Draws five concentric rings on the left, a spiral on the right (well beyond the 12% jump limit) and one short stray mark in a far corner, then builds the walk with the app's default far-part limit.
- **Pass when:** All 6 real parts (5 rings + spiral) are kept, and exactly 1 part (the stray mark) is dropped.

#### E05

**No self-crossings, in the preview and in exported files** · `engine/E05-no-crossings.test.js`

- **Why:** The choc mate 2 can't stop the flow, so every crossing deposits chocolate twice in one spot. Crossings once came back at export time: simplifying the path for the file cut corners across neighbouring strands.
- **How:** Traces the leaf, shapes and smiley samples (plus camera, logo and astronaut photos when present) with crossing removal at "remove all", counts crossings in the final line, then repeats the app's export step (simplify at 0.05 mm, untangle again) and counts crossings in the exported path.
- **Pass when:** Zero crossings in every final line and every exported path.

#### E06

**Minimum line spacing is kept** · `engine/E06-spacing.test.js`

- **Why:** A printed chocolate line is about a needle's width; strands closer than that merge. The spacing setting (or the needle + gap) must hold everywhere in the final line, including between the two passes of a retraced stroke.
- **How:** Traces the leaf, shapes and smiley samples at 100 mm wide with a 1.2 mm minimum spacing (a 0.84 mm needle + 0.36 mm gap) and reads the closest gap between non-neighbouring parts of the final line.
- **Pass when:** Closest gap ≥ 90% of the spacing on every sample (the app's own warning threshold is 80%).

#### E07

**Smallest print size that keeps the spacing, loops included** · `engine/E07-floating-size.test.js` · slow

- **Why:** "Smallest that fits" picks the print size, so a wrong answer wastes chocolate or gives an unprintable design. The search lays out the real print at every size it tries (doubled strokes as two strands, a keyhole loop at each stroke end) so the size it reports is one where the finished line keeps its spacing. It once returned tiny widths that broke the drawing's shape, and answers that depended on what had been run before. A new picture starts inside 40 × 40 mm, or at that size when it's bigger (the medium and high detail marks went in v225).
- **How:** Traces the leaf and runs the search with an 18G needle and a 0.5 mm gap (spacing 1.34 mm) twice, up to the 340 mm plate width. Then traces the leaf at that width and at 1.3 × it the way the app does and measures the finished line, and the share of it the preview shades as pushed off the drawing (more than engine.movedTolerance from the fitted series); and the same at 80% of the smallest width.
- **Pass when:** The search reports that the spacing fits; repeating it gives the same width; the width is between 15 and 340 mm; at the smallest and at 1.3 × it the finished line has no crossings and its closest gap is at least 90% of the spacing; at 1.3 × at most 3% of it is pushed off the drawing; below the smallest width more is pushed off.

#### E08

**Copies are packed on the plate without touching** · `engine/E08-plate-layout.test.js`

- **Why:** Copies are rotated and packed onto the 340 × 232 mm plate. A copy off the plate prints into the air or the frame; copies closer than the chosen spacing flow together.
- **How:** Lays out the leaf at 60 mm (12 and 40 copies), a 380 × 30 mm banner (1 copy; only fits rotated) and the leaf at 420 mm (fits at no angle), with 5 mm spacing and a 0.84 mm line, and checks every placed copy's printed line and footprint.
- **Pass when:** Every point of every placed copy lies on the plate; footprints of different copies are at least the spacing apart; the reported number that fit is never more than requested; a design that fits straight is not rotated; a design longer than the plate is rotated to fit; a design too big at any angle is reported as not fitting.

#### E09

**G-code stays on the plate and is well formed** · `engine/E09-gcode.test.js`

- **Why:** G-code goes to a real machine. Every move must stay inside the 340 × 232 mm plate, use the set height and feed, and extrude a steadily increasing amount — a bad number here crashes the needle or ruins a print.
- **How:** Builds G-code with the engine's export, close to the app's but without the printer's start lines or retraction (plate layout, 0.05 mm simplification, each copy closed, Z 0.3 mm, lift 3 mm, feed 1500, E 0.05 per mm) for 1 and 12 copies of the leaf at 60 mm, then reads every line back.
- **Pass when:** Every X and Y within the plate; no NaN or Infinity anywhere; printing moves at the set Z; E never decreases; the file starts with the units and absolute-mode commands and ends with a lift.

#### E10

**Lettering: height, letters never touching, even spacing** · `engine/E10-text-layout.test.js`

- **Why:** Typed text is printed with a needle-wide line, so neighbouring letters closer than the line width merge into a blob, and uneven gaps look sloppy. Letter size is what the customer asks for ("15 mm letters").
- **How:** Lays out "Happy Birthday" in every bundled font at 15 mm letter size with the app's gap rule (15% of the height, never under 1.2 × a 1 mm line), measures the height of a capital H, and the closest distance between each pair of neighbouring letters within a word in the fonts with separate letters.
- **Pass when:** Capital H within 3% of 15 mm in every font; no two neighbouring letters closer than 1.2 mm in any separate-letter font; in those fonts the closest gaps vary by under 35% (coefficient of variation).

#### E11

**Every export format is a complete, readable file** · `engine/E11-export-formats.test.js`

- **Why:** Exports go into other programs (Illustrator, CAD, plotters, slicers). A file missing its header or end marker is rejected or, worse, half-imported.
- **How:** Exports the traced leaf (100 mm, simplified at 0.05 mm, untangled again) to every file the app offers: the pen-plotter page (SVG for Saxi) on landscape A4 with the drawing centred, plain and smooth; flat DXF; and the zip wrapper. (G-code has its own tests, E09 and E21.)
- **Pass when:** The plotter SVG is 297 × 210 mm with a matching viewBox, one path, every point inside the page and the pen width as the stroke, and the smooth one uses curve (C) commands; the flat DXF has its ENTITIES section, one closed polyline and ends with EOF; zips start with the PK signature.

#### E12

**Background engine gives the same answers as the page** · `engine/E12-background-engine.test.js`

- **Why:** The heavy maths runs in a Web Worker (worker.js) when the browser allows it, and on the page when it doesn't (e.g. opened from disk). Both paths must give identical results, including crossing-area masks, which can't be sent to a worker as functions and are rebuilt from a mask.
- **How:** Loads worker.js in a sandbox the way a browser would (importScripts of core.js, which imports the engine's parts), sends it the app's messages (stageSignal, a step-by-step sweep, stageFinal with a crossing-area mask), and compares each reply with calling the same function directly.
- **Pass when:** The worker announces it is ready; stageSignal and stageFinal replies match the direct calls exactly; the sweep sends one progress message per term count and the same final list; an error in a call comes back as an error message, not a crash.

#### E13

**Tracing time stays within budget** · `engine/E13-speed.test.js`

- **Why:** Every setting change re-traces. The page stays responsive because the work runs in the background, but the result still has to arrive quickly enough to adjust settings by eye. Budgets are about three times the time measured on 2026-10-14, so normal machine differences pass and real slowdowns don't.
- **How:** Times the full trace (detection, walk, fit, crossing removal and measurements) of the leaf sample, the smiley, and the camera photo in Outline mode when present.
- **Pass when:** Leaf ≤ 4 s, smiley ≤ 4 s, camera ≤ 12 s. (Measured 2026-10-14: about 1.2 s, 1.1 s and 3.5 s.)

#### E14

**The settings file is complete and consistent** · `engine/E14-settings-file.test.js`

- **Why:** settings.js is meant to be edited by hand: chocolates, needles, the printer, the boxes and the starting defaults. A missing comma stops the whole file from loading (the app then falls back to its built-in settings), and a wrong unit or a needle that isn't in the list quietly changes prints. Run the tests after editing the file.
- **How:** Loads web-app/settings.js the way the browser does and checks every entry: chocolates, the boxes, the shared needles, each printer with its own nozzles and G-code lines, every starting default (each against the values the app accepts), the starting-point presets, the rules and the engine tuning. It checks types, units and ranges, unique ids, colours written as #rrggbb, that every reference (a chocolate's needle, the default chocolate, needle and font) exists, and that no setting is misspelt or missing.
- **Pass when:** The file loads; every chocolate, needle, printer value and default passes its check. The report names any entry that doesn't, and why.

#### E15

**The theme file defines everything the app draws with** · `engine/E15-theme-file.test.js`

- **Why:** theme.css holds every colour, font and the corner / text / spacing dials, and is meant to be edited by hand. If a name the styles or the preview use goes missing, that part silently falls back to black or transparent; if the two dark-mode blocks drift apart, dark mode looks different depending on how it was switched on.
- **How:** Reads theme.css, app.css and the app's scripts; lists every theme name they use (var(--…) in the styles, any "--…" name in the scripts) and checks each is defined in theme.css; checks the two dark-mode blocks set the same names to the same values; and checks the three dials are numbers.
- **Pass when:** Every name used is defined in theme.css; both dark-mode blocks are identical; --corner, --text and --space are plain numbers.

#### E16

**Stroke ends turn in a round loop, never back over the line** · `engine/E16-stroke-end-loops.test.js`

- **Why:** The needle can't go back over a line it has just laid. Any stroke the line has to travel out and back along is printed as two strands one spacing apart, and at the stroke's end the line turns round in a keyhole loop: a circle of radius r = d (the spacing) whose centre sits r + w/2 back from the end, so the chocolate's outer edge lands where the stroke ends. The loop is 2r + w across; the strands meet it where r·sin α = d/2 and the line runs 360° − 2α round it.
- **How:** Traces the leaf and the shapes sample at 100 mm wide, and "Happy" in the sans font at 20 mm, all with an 18G needle (0.84 mm) and a 0.5 mm gap (spacing 1.34 mm). At every stroke end long enough for a full loop it measures the printed line within 2.2 spacings of the loop's centre: how wide it is across the stroke near the end, and how far its chocolate edge reaches past the drawn end. Also reads the closest gap anywhere and the crossings.
- **Pass when:** At every stroke end the loop is at least 1.6 spacings wide (2 for a full circle; a plain turn-back would be 1), and the chocolate edge lands within half a spacing of the drawn end; closest gap ≥ 90% of the spacing; no crossings.

#### E17

**The line is three real series, x(t), y(t) and z(t)** · `engine/E17-xyz-series.test.js`

- **Why:** The engine writes the line as one real Fourier series per axis: x(t) = x₀ + Σ a_k cos(2πkt + φ_k), the same for y, and z(t) = 0 for a flat print (later the climb of a continuous spiral). The terms are worked out with one complex FFT, so this checks the per-axis form is exact: that the formula shown in The math and saved in the coefficients file is the line that is drawn, and that the G-code reads Z from the line without changing a flat print.
- **How:** Traces the leaf, shapes and smiley samples. Rebuilds each path from all its terms and compares with the path; evaluates x(t) and y(t) term by term from the written formula at 64 points and compares with the line the app draws (same N terms); checks the two offsets come first and the rest are ordered by size. Then writes the leaf's G-code with Z = 0 per point and without any Z, and with a 0–1 mm ramp.
- **Pass when:** All terms rebuild the path within 1e-6 px; the written formula matches the drawn line within 1e-6 px; offsets first, then strongest first; the flat G-code is byte-identical with and without a Z of 0; the ramp G-code climbs to 1 mm above the print height.

#### E18

**Where strokes meet: no crossings, and the full spacing** · `engine/E18-no-crossings-at-junctions.test.js`

- **Why:** Where strokes meet, the line has to pass from one stroke to another. If it picks the next stroke without regard to the strands' sides, the two strands of a stroke swap over and cross, and removing the crossing afterwards reverses a short stretch and leaves a knot. The walk is built as a non-crossing tour instead: at each point only neighbouring strands are joined, each strand sits in the corner it turns round, and the two passes of a stroke keep to opposite sides. Small loops an offset strand makes on the inside of a sharp bend are cut out. Single strokes ease half a spacing into their corner near a junction, so with every strand in its own corner the spacing holds at junctions too, with no slack.
- **How:** Traces the leaf, shapes and smiley samples with an 18G needle and a 0.5 mm gap and counts crossings in the offset path (before the Fourier fit) and in the fitted line (before any clean-up). In the final line it checks there are no crossings and measures the closest gap anywhere, junctions included.
- **Pass when:** Leaf and smiley: no crossings at either stage; shapes: at most 2 (one stretch the walk must cover twice turns back at a junction; the earlier walk had 20). No crossings in the final line, and the closest gap anywhere is at least 90% of the spacing (it was 0.20–0.37 spacings at junctions before).

#### E19

**Round corners: the drawing's sharp corners get the chosen radius, nothing else moves** · `engine/E19-round-corners.test.js`

- **Why:** A needle laying chocolate can't turn on the spot: a hard corner piles chocolate up or drags the line. Round corners sets the tightest turn the drawing may make (a radius in mm). Only corners in the drawing itself are rounded; junctions, stroke-end loops and connectors keep their geometry, because that's what keeps the strands the spacing apart. Smooth curves (a small circle, say) are drawn as they are.
- **How:** Traces the leaf at 30 mm, the shapes sample at 60 mm a square and a triangle at 60 mm, and the same with a five-point star, and rounds each walk to 1, 2 and 3 mm. Measures the tightest turn along the drawn parts (as a circle radius, through points half a radius apart, away from junctions, stroke ends and connectors) and how far any point moved; checks junctions, stroke ends and connectors don't move, the point count is unchanged, and the smiley's round eyes stay as drawn. Then traces the three at 2 mm with an 18G needle and a 0.5 mm gap and reads crossings and the closest gap.
- **Pass when:** Off (0 mm) changes nothing; leaf, square and triangle: tightest turn ≥ 0.85 × the radius at every setting (0.2–0.5 before); the star's points (too sharp to round fully without moving the line more than the radius): tightest turn at least 1.4× wider than before; no point moves further than the radius (so small features like the shapes sample's lettering are softened, not cut away); fixed points don't move; the smiley moves less than a line width; with 2 mm rounding no crossings and a closest gap ≥ 90% of the spacing.

#### E20

**Infill: enclosed areas filled with the same line, one spacing apart** · `engine/E20-infill.test.js` · slow

- **Why:** Infill fills every area the line encloses with more of the same continuous line, one spacing apart, so a design can print as solid chocolate (gap 0) or as an open hatch (a gap). Each area's fill is a set of closed loops merged into one by short bridges, and that loop is bridged into the printed line on a straight stretch, so nothing crosses and nothing is drawn twice. Rings follow the area's edge; Lines are straight rows paired into narrow loops inside one ring.
- **How:** Traces the leaf at 80 mm with an 18G needle, gap 0.5 mm and gap 0, and the smiley at 60 mm with gap 0, with no infill, Rings and Lines. Measures crossings, the closest gap, and how far every point enclosed by the printed line is from the nearest line (99th percentile and worst, in spacings). Then fills the shapes sample with a 'leave small areas open' size and counts what is left open, and compares the error with and without infill.
- **Pass when:** Density 100% (rows a line width apart) with a 0.5 mm gap: no crossings, lines at least 0.78 line widths apart (a solid fill's rows are only kept 0.8 of a row spacing apart, November 2026: pushing at a whole line width bent packed bases) and every enclosed point within 0.9 line widths of a line for 99% of the area with Lines, 1.1 with Rings (solid); 50%: within 1.6. With infill: no crossings, closest gap ≥ 90% of the spacing, every enclosed point within 1 spacing of a line for 99% of the area (about 4–8 spacings without infill) and within 1.6 at worst; at least one area filled. Leaving areas under 80 mm² open on the shapes sample leaves some open and fills fewer; the error with infill is within 0.1 mm of the error without.

#### E21

**Layers: flat filled base, spiralling walls, one continuous 3D path** · `engine/E21-layers.test.js`

- **Why:** The choc mate 2 can't stop the flow, so the whole object is one path. A filled base prints flat (its layers are different paths, so they can't spiral onto each other), stepping up one layer thickness between layers. The walls are the same line every lap, so they spiral: every point one layer thickness above the same point of the lap below, with no seam. The first spiral lap climbs off the flat layer below, so its flow ramps up from nothing; a last level lap evens the rim, its flow ramping down. Copies print one after another, the needle lifting above everything printed before travelling.
- **How:** Traces the leaf at 50 mm with an 18G needle and 0.5 mm gap, with Lines infill (and the rows turned 90°) for the base and without for the walls, and stacks 2 base + 5 wall layers at 0.3 mm. Checks each lap's height and flow, the height difference between matching points of consecutive wall laps, that the path never breaks, and the total height. Repeats with no base and with an open path. Then writes G-code for 2 copies and reads back Z, E and the moves.
- **Pass when:** Base laps flat at 0, 0.3 mm; wall laps rise exactly 0.3 mm per lap with every point 0.3 mm above the lap below (within 1 µm); first spiral lap's flow goes 0 → 1, the last level lap's 1 → 0, all others 1; no step between points longer than 3 mm inside a copy; height = (layers − 1) × 0.3 mm; without a base the first wall layer is flat; open paths alternate direction, each layer flat, stepping straight up one layer where it turns, full flow; G-code: Z never above the top + lift, travel only between copies (2 G0 moves each) and E never decreases.

#### E22

**Pen fills: the areas the pen line closes off, hatched one pen per layer** · `engine/E22-pen-fills.test.js`

- **Why:** On the 2D tab an area picked for a fill pen is hatched with straight strokes (the pen lifts between them). The strokes have to fill the area right up to the outline without their ink running over it, keep to the area that was clicked even where a line divides two areas, and land in their own layer of the SVG and DXF so the pen can be changed between layers.
- **How:** Draws a 40 × 20 mm box divided down the middle, as the pen line does it (one continuous line, the divider drawn out and back). Finds its areas; fills the left half with a 0.5 mm pen at 0.5 mm spacing (solid), then at 45° with cross-hatch and 2 mm spacing; checks every stroke against the box and the divider. Writes the page SVG and the DXF with two fill pens. Then stops the divider 1.5 mm short of the edge and adds a 3 × 3 mm cell in a corner, and tries Close gaps at 1 and 2 mm and Smallest shape at 10 mm². Fills the left half with contours 1 mm apart, and a 40 × 20 box with vertical hatching that follows a black-to-white gradient (white beyond 30 mm).
- **Pass when:** Two areas besides the outside; a point in each half finds its own area and a point on the divider finds one of them; every solid-fill stroke stays in the left half with its ink clear of the outline's (centre at least 0.5 mm from the line, within the 0.05 mm grid) and reaches to within 0.1 mm of that limit; rows are exactly 0.5 mm apart and run from one fill limit to the other (within 0.1 mm); the cross-hatch has strokes both ways, all in the left half; the SVG has 3 layers with the pens' colours, the DXF a PEN2 and a PEN3 layer. Close gaps leaves the 1.5 mm gap open at 1 mm and closes it at 2 mm with one bridge from the divider's end, 1.5 mm long; Smallest shape at 10 mm² joins the corner cell to the half next to it, so a click in it fills that half. Contours: 9 or more rings in the half, all inside it and clear of the outline's ink. Tone: under a black-to-white gradient, the darkest strip gets over 2.5 times the ink of a light strip, and no stroke reaches where the image is white.

#### E23

**Models: STL slices become one fitted line per layer, stacked into a spiral** · `engine/E23-models.test.js`

- **Why:** A sliced model has to print the model: the chocolate's outside edge on its surface, every part and hole of a layer joined into the one line the needle can't stop, as many layers as the height holds, and each layer starting where the last one ended so the walls spiral up without a jump.
- **How:** Builds a 20 mm cylinder (64 sides), a 10 / 8 mm tube, two 5 mm posts 20 mm apart and a cone, as binary STL (and the cylinder as ASCII too). Reads them, stands them on the plate, slices them at 0.3 mm with an 18G needle (0.84 mm line, 1.34 mm spacing) and fits each layer with a series (0.05 mm). Measures radii, loops, connectors, layer counts, the start of each layer and the filled base. Then a 40 mm disc with 3 walls, and filled at 100, 50 and 25%, and a solid 24 mm cylinder at 25% on a 2-layer base.
- **Pass when:** Spiral base: a cylinder's 3 base layers become 4 open lines, from the rim (9.4 mm or more out) to within 1.5 mm of the middle and back out, into the wall with no step over 2 mm; two separate boxes get rings (2 closed layers) and the result says it didn't spiral. Binary and ASCII read the same 384 triangles; a slice of the cylinder is one closed loop; its fitted line sits half a line width inside the surface (9.58 mm ± 0.05, the 64-sided polygon's middle) in under 20 terms; the tube's layer is its outside only (1 loop, no connector, nothing on its inner wall at 8.42 mm; was both walls until October 2026), its line at 9.58 mm; the posts' layer joins both posts; layers = ⌊(20 − 0.8) / 0.3⌋ + 1 = 65; each layer starts within 0.3 mm of the one below; a 2-layer filled base is longer than the wall; the cone's walls shrink from about 14.6 to 5 mm. A 40 mm disc with 3 walls has 3 loops joined by 2 connectors, the innermost 16.9 mm out; its fill at 50% is 35–65% as long as at 100%, at 25% under 40%; a solid model at 25% fills its wall layers (over 1.5× a hollow layer) while its base stays solid (over 1.5× a 25% layer).

#### E24

**3D → 2D: a model drawn as lines, hidden lines removed** · `engine/E24-hidden-lines.test.js`

- **Why:** Draw this view turns a model into a line drawing to trace (after plotter.vision). Only what you'd see should be drawn: the outline, open edges and folds, with everything behind the model removed, and no lines where the mesh splits a flat face into triangles.
- **How:** Draws a 30 × 20 × 10 mm box, a cone and a torus seen from the preview's starting angle (yaw −0.6, pitch 0.55) at 600 px, with folds over 1° and over 30°, and counts the visible pieces of edge.
- **Pass when:** The box shows 9 of its 12 edges (the 3 at the back corner are hidden) and none of its 6 face diagonals; the cone at 30° is its outline and rims only (under 120 pieces, far fewer than at 1°), and at 1° shows the side's facets; the torus at 30° has a line in every direction round its centre (its outline has no gaps).

#### E25

**The engine's parts load in the same order everywhere, and share helpers only through 00-util.js** · `engine/E25-engine-parts.test.js`

- **Why:** The engine is split into one file per stage so problems are easy to find. The page loads the parts itself (index.html), a Web Worker and Node load them through core.js, and the build copies every file in source/engine. All three must agree, and each part must only use its own helpers, the public UNB functions, or the shared ones in 00-util.js.
- **How:** Reads the part list in core.js, the engine <script> tags in web-app/index.html and the files in source/engine. Then, for each part, collects its own top-level helper names and looks for them in every other part.
- **Pass when:** The three lists hold the same parts in the same order (core.js and index.html), every part file on disk is listed, and no part mentions another part's private helper by name.

#### E26

**Edge cases found in the October 2026 bug hunt stay fixed** · `engine/E26-edge-cases.test.js`

- **Why:** Each of these was a real bug found by an independent review: a crash or a near-hang on a full stop in a small font, a wrong plate footprint, a strand kinked at the seam of a closed line, a broken wall on a model with a hole, a plotter drawing with gaps, a valid STL that wouldn't open, and a page that froze on Smooth curves or Smallest shape.
- **How:** Builds the smallest input for each case and checks the result: a one-pixel line map through buildWalk; minBox of three points in a row; mirror of 0 and 1 points; offsetDoubled of a closed square with only the edges before the seam doubled; sliceMesh of an open folded wall listed out of order; chainSegments with ends either side of a cell boundary; a binary STL with 16 padding bytes; toBezier of an 8000-point spiral 40 mm wide; penFills with Smallest shape on a grid of 6400 cells.
- **Pass when:** No walk (null) for one pixel; the straight line's box is 12 × 2; mirror returns the points as given; the seam point is offset the same at both ends; one open chain of 9 points; the two segments join into one line; the padded STL reads 4 triangles; the spiral smooths in under 1 s; the grid's shapes merge in under 2 s.

#### E27

**Each field of the app's shared state is set by its owner** · `engine/E27-state-owners.test.js`

- **Why:** The app's files share one state object (st). When any file can change any field, a wrong value could come from anywhere. Each field has an owner (the table at the top of this test, also in web-app/README.md); only the owner sets it, plus config.js for starting values and history.js when a design is put back.
- **How:** Reads every file in web-app/js and finds each place that sets a field of st (st.x = …, st.x++, st.x.push(…), and nested fields like st.model.yaw). Compares the file with the field's owners.
- **Pass when:** Every field set anywhere is in the table, and only its owners (or config.js / history.js) set it.

#### E28

**G-code starts, stops and moves between copies the way choc OS does** · `engine/E28-retraction.test.js`

- **Why:** choc OS (the choc mate 2's own slicer) writes files the printer is known to print well. Its sample file (source/printer/choc-mate-2/sample) shows the recipe: the needle size for the printer, a purge line, a slow pull-back before travelling, a push forward and the printer's pause before printing, and a wipe that pulls back while finishing the line. The tracer's files should follow the same recipe, with the plunger speed set by the needle.
- **How:** Measures choc OS's own files: E per mm and the length of the wipe move in its Welcome, and E per mm in the same Welcome made with three needles (two copies each). Then writes G-code for two copies of a 40 mm square (4 layers, as layerStack would close them) with the choc mate 2's settings.js values, and reads it back.
- **Pass when:** E per mm from the formula (needle × layer thickness ÷ cartridge area) is within 1% of choc OS's, for its 0.84, 1.19 and 1.60 mm needle files too; the start lines carry the needle size and the purge line; the first copy is preceded by a retract and the first-unretract offset; each copy starts with an unretract and the pause; each copy ends with a wipe along its own line, as long as print speed × wipe time (choc OS's own wipe is the same length), pulling back exactly the retraction; E only grows while printing; travel moves extrude nothing. Time per layer: a lap too quick for 20 s is slowed until it takes 20 s (F480 for a 160 mm lap), or counted when it would have to go below the floor, and the G-code carries that feed. Read back for the preview, the file gives walls, fill, travel, the purge line along the back edge and a wipe per copy.

#### E29

**Engine fixes from the October 2026 code review stay fixed, and models can be cut** · `engine/E29-review-fixes.test.js`

- **Why:** Found by the review in REVIEW.md. Junction distances were only recorded 40 px out, but single strokes ease over twice the spacing, so past a 20 px spacing the ease stopped short and the line jumped up to 4 px. The error compared the drawn line with the drawing's centre line, which doubled strokes sit half a spacing off on purpose (the leaf read 0.47 mm). Each loose end ran a route search over the whole image with lanes painted.
- **How:** A circle with one spoke, offset at 10 and 30 px spacing: the largest change in offset between neighbouring single-stroke points. The leaf traced at 37 mm with a 1.34 mm spacing: its error. A comb of 64 teeth (128 loose ends) on a 400 px grid, walked with and without a painted lane: the time and the points. A 20 mm cone (point on top) sliced whole and cut 2 mm from the bottom and 8 mm from the top. A tube with a 1.5 mm wall. A 32 mm heart outline filled with rings at 25% (found printing a heart in October 2026: a ring that neither ran beside the others nor came near the line was left out). A 10 mm cylinder with a block overlapping its side where its outline starts (found with a mug and its handle: the body's first point fell inside the handle, so the body counted as a hole and only the handle printed).
- **Pass when:** Offset changes at most 1 px between neighbours at both spacings; the walk records junction distances at least 120 px out; the leaf's error is under 0.15 mm (a third of the old reading); the comb with a lane walks in under 1.5 s and covers at least as many points as without; the cut cone is 10 mm tall in 33 layers, its top layer at least 3.3 mm in radius and its first at least 8.3 mm; the tube prints one loop at radius 9.58 ± 0.1 mm (its outside only); the heart's line is at least 210 mm (203 with the ring left out); every layer of the cylinder + block prints at least the cylinder's outline (60 mm, not just the block's 16).

#### E30

**Support: overhangs measured, and held up by the print's own wall (a flared skirt or a thin wall)** · `engine/E30-support.test.js`

- **Why:** October 2026: one continuous line can't print a separate support, so the support is the outside wall widened from the plate up and stays on the piece. Overhangs found in the challenge prints (a pawn's collar 0.62 mm a layer) went unflagged. Tried and dropped along the way: a skirt that shrank evenly from every edge (a standing r's arm thinned away and dropped to the plate as a block), a skirt + small wall standing apart from the model (a second island the line joined on every layer, a web across the gap), and a straight wall under the whole overhang (the r became a block; v88 replaced it with the thin wall, the same chocolate since only outsides print).
- **How:** A standing letter r (a 7 mm arm on one side of a 3 mm stem, 13–16 mm up, 5 mm deep), a mushroom (a 4 mm stem under a 14 mm cap) and a T (a flat 11 mm arm each side of an 8 mm post), sliced at 0.3 mm with a 0.84 mm line and a 1.34 mm spacing, a step of 0.28 mm (a third of the line): without support, with a skirt and with a thin wall. Measures the worst step-out left (UNB.modelOverhang over the printed outlines), the layer count, how much was added, how many layers join a second loop, and how wide the r's thin wall is near the plate.
- **Pass when:** Without support the mushroom reaches out more than 1 mm at the cap; with either support the worst step left is at most 0.5 mm (the step plus grid rounding) and no layer is lost (73, 66 and 53 layers); no layer of any supported model joins a second loop; the r on a skirt is a brace (it stops at least 4 mm above the plate); the r on a thin wall reaches the plate, and 2 mm up its middle is at most 3 mm deep (the arm is 5; one narrow loop is 2.18); the mushroom's thin wall is its skirt (round: the middle is the stem).

#### E31

**Text pieces: a line map per line of text, different pieces packed on one plate, and pieces kept together** · `engine/E31-text-pieces.test.js`

- **Why:** A text of several lines can print as a piece per line (A29): each line is traced from its own line map (UNB.rasterText's lines), and the pieces, all different sizes, are laid out together on the plate (UNB.plateLayoutPieces), several sets of them for copies.
- **How:** Lays out three lines (and one line, and a text with an empty line) in the sans font and rasterizes them; compares the line maps with the whole one. Packs three boxes of different widths on a 200 × 150 mm plate, one and two sets; packs two pieces too long for a narrow plate; packs more pieces than fit.
- **Pass when:** One line map per line with letters (none for one line; the empty line gets none); together they hold every pixel of the whole map and no pixel is in two; the whole map is the same as without the line maps; packed pieces are in reading order, set after set, inside the plate, never overlapping, at least the gap apart in a row; pieces too long are turned 90°; pieces that don't fit are still placed (off the plate) and counted out of fits. Together (a molecule): 3 sets of 3 pieces all placed, each piece where it was relative to the others, the pieces of a set at one place.

#### E33

**Geometric art: every style draws the line it promises, and the one-line styles trace as one line** · `engine/E33-geometric-art.test.js`

- **Why:** The Geometric art card makes patterns as pictures to trace (UNB.pattern, source/engine/13-patterns.js). Labyrinth, Moore loop and Double spiral promise one closed line, and Hilbert, Gosper, Whirl and Waves one open line, with an even gap between neighbouring lines: that is what makes them print in chocolate without doubled strokes. The app draws them with UNB.patternLayout and starts them at the width where that gap is the line spacing.
- **How:** Makes every style at its starting values and at both ends of its sliders (and with other sides and shapes where it has them); checks each path's points, its crossings (a loop's closing step included) and the closest approach of non-neighbouring parts against the gap it reports; makes the seeded styles twice with one seed and once with another; measures how much line the picture patterns put in dark and light parts of a test portrait; follows each crossing style's exact line at 100 mm and prints it with and without Allow overlaps; then draws each one-line style at the app's size and traces it with the app's defaults at the working resolution for the width where its gap is the line spacing.
- **Pass when:** Every pattern has points and a box; the one-line styles are one path with no crossings and nothing closer than 0.75 × their gap; the same seed gives the same pattern and another seed a different one; a pattern drawn from a picture needs one, and, at fine detail, puts at least 1.25 × as much line per area in the dark parts of a test portrait as in the light ones; every one-line style traces as 1 part with no doubled strokes (under 1% of the walk) and no connectors; Spirograph, Lissajous and Rose are one line each, and followed exactly they print with their crossings kept under Allow overlaps (nothing else closer than 0.9 × the spacing) and with none left without it.

#### E34

**Grey levels: a picture as a few flat greys, their edges as lines, and the background removed from a tap** · `engine/E34-grey-levels.test.js`

- **Why:** The Image prep card can reduce a picture to 2–6 flat greys (UNB.levels) and trace the edges between the greys you pick (UNB.levelEdges); Tap the background floods the background from the point tapped (UNB.prep's bgAt). Patterns made for plotting go up to each setting's plotMax, printing keeps max.
- **How:** Makes a picture of five flat greys (bands, two discs and a square) with and without 1% specks; finds 5 levels, without and with Smooth blocks; traces the edges of every level, of the darkest only, and of none; preps a picture whose grey background is cut off from the border by a frame, with the border flood and with a tap inside; traces the levels picture through the app's stages. Then makes every pattern at its plotting limit and checks the printing limit still clamps.
- **Pass when:** The five greys are found within 6 of the truth; with Smooth blocks (2 px) no pixel differs from all four neighbours, without it the specks are still there; the darkest disc's edge is a closed ring as long as its circumference (±15%), and no edges come when no grey is traced; the tap turns the framed background white where the border flood can't; the levels picture traces (one walk, from the edges); every pattern at its plotting limit is under 2.5 million points and made in under 3 s, and without plot the setting is clamped to the printing limit.

#### E35

**Separate strokes: a line map as strokes the pen draws one by one** · `engine/E35-separate-strokes.test.js`

- **Why:** On a pen plotter the Line step can trace the art into separate strokes instead of one continuous line (UNB.lineStrokes, UNB.stageStrokes): the pen lifts between them, so nothing is joined or doubled.
- **How:** Draws a line map with a ring, a T (three strokes meeting), a 3-pixel speck and a slanting line; traces it into strokes with a minimum length of 8 px; checks the count, the ring, every point against the line map, and the pen's travel against the same strokes in reverse order.
- **Pass when:** 5 strokes: the ring as one closed stroke, the T as three, the slanting line as one; the speck dropped; every stroke point within 1.5 px of the line map; the strokes drawn add up to the line map's pixel count within −15% … +25% (smoothing cuts the pixel steps short); the travel between them is no more than in the reverse order.

#### E36

**Fills per grey: each grey level's blocks filled with its own style, inside its edges** · `engine/E36-level-fills.test.js`

- **Why:** Making it for a pen plotter, a grey level set to Fill or Both has its blocks filled with its own pen (UNB.levelFills): hatch, cross-hatch, rings stepping in from the edge, or the Pattern card's pattern cut to the blocks. The blocks are exactly the grey's pixels, so a grey that isn't traced still stops its fill at its edges.
- **How:** Makes a label map with a disc, a band and the paper; fills the disc with hatch (5 px, 0°), cross-hatch, rings (4 px) and a Labyrinth pattern, and the band with hatch at 90°; fills a level that has no pixels; checks every stroke point against the label map and the inset, the hatch rows' spacing and direction, the cross-hatch's two directions, the rings' count against the disc's radius.
- **Pass when:** Every point of every fill lies on its own grey, at least the inset (1 px) inside its edge; the hatch's rows run at 0° (or 90°), 5 px apart (±0.6 px); cross-hatch has rows both ways; the rings step in about radius ÷ spacing times (±2); the pattern's strokes all lie on the disc and there are more than 5 (one closed maze cut by the disc); an empty grey draws nothing.

#### E37

**Photos: the page found in a photo, straightened, and cleaned for the line** · `engine/E37-photos.test.js`

- **Why:** Take a picture (v110) photographs a drawing, a print or an object, often at an angle and in uneven light. UNB.findPage finds the page (the largest light, plain area: its four corners, made exact along each side's edge), UNB.photoPicture flattens it to a rectangle (UNB.warpQuad) and UNB.photoClean evens out the paper's light, makes the paper white and the ink black, darkens faint lines and removes specks; an object's colours are stretched and balanced instead.
- **How:** Makes a 640 × 480 photo of a page seen in perspective on a dark table, with light falling off by 45% across it and camera grain; the page has a circle, a line and a faint pencil stroke. Finds the page, makes the picture as a drawing and compares it pixel by pixel with the drawing as drawn. Then three in harder light (a grey table and 45% falloff, a darker table and 70%, a light grey table), a photo where the paper fills the frame, one of only the table, and a dim, blue-tinted photo of an object.
- **Pass when:** The page is found, each corner within 3 px; the picture is the page's shape (width ÷ height within 5% of the page's); at least 95% of the ink is dark (below mid grey) and under 1% of the paper is; the paper's 5th percentile is white (≥ 235) though the photo's paper is down to ~130 in the shadow; the faint stroke comes out darker than it was on the photo; the three in harder light are found, corners within 3 px; the photo filled by paper and the photo of only table are not taken for a page; the object's picture spans black to white with its wall's colour balanced (channels within 12 of each other).

#### E38

**Cut out the object: a box round it, and keep / remove strokes, give its mask** · `engine/E38-cutout.test.js`

- **Why:** Removing a plain background by colour can't tell the floor under an object from the object (v114). UNB.cutout takes a box drawn round the object: colour models of what's inside and outside it, then the cheapest cut between them along the picture's edges (GrabCut), so the floor at the box's sides teaches it what the floor under the object looks like. Keep and Remove strokes fix what it gets wrong.
- **How:** Draws a 480 × 360 photo of a teal vase standing on striped wooden floorboards in front of a wall, its shadow on the floor; cuts it out with a box round the vase (some wall and floor in it); again with a Remove stroke across the shadow; with a Keep stroke on the vase's neck where the box is cut too tight; and with a box round the whole picture. Compares each mask with the vase as drawn (the share of the two that overlaps, intersection over union).
- **Pass when:** The box alone: overlap ≥ 0.9, and no more than 3% of the floor kept; with the Remove stroke ≥ 0.95, and the stroke's pixels removed; a box cutting through the neck with a Keep stroke there keeps the stroke's pixels; a box round the whole picture still ≥ 0.7; each under 4 s.

#### E39

**Molecules: atoms and bonds drawn as a skeletal formula** · `engine/E39-molecule.test.js`

- **Why:** The Molecule input (v116) draws a structure as chemists do: bonds as strokes (double and triple ones as parallel strokes, a ring's double bonds inside the ring), carbons implied, other atoms as letters in the single-stroke font with their hydrogens (UNB.molecule). The layout comes from RDKit as JSON (UNB.molFromRDKit).
- **How:** Draws benzene (a hexagon, alternating bonds) and phenol (an OH on it), and reads a small RDKit JSON (ethanol, with its defaults and coordinates).
- **Pass when:** Benzene: 9 strokes (6 bonds and 3 inner ones), no letters, every inner stroke nearer the ring's centre than its bond; phenol: the O labelled with its H on the far side from the ring, the C–O bond stopping short of the O's letters; ethanol from JSON: 3 atoms, O third, 2 hydrogens… on the right atoms, and its drawing one label.

#### E40

**Editing a structure: bonds, rings, elements, hydrogens and the mol block** · `engine/E40-molecule-editing.test.js`

- **Why:** The structure editor (v117) builds a molecule with a few gestures; the geometry and the chemistry live in the engine (UNB.molGrow, UNB.molRing, UNB.molCycleBond, UNB.molSetAtom, UNB.molErase, UNB.molHydrogens, UNB.molHit, UNB.molBlock), so they can be checked here.
- **How:** Builds ethanol (an atom, two bonds in the free direction, the last made an O), benzene (a ring on an empty spot), naphthalene (a ring on each of benzene's bonds), biphenyl (a ring on an atom), acetic acid's C=O (a bond's order cycled) and an ammonium (N⁺); erases an atom; writes a mol block.
- **Pass when:** Ethanol: C3 C2 O1, its bonds 1.5 long at 120° (a zigzag); benzene: 6 atoms, bonds 212121, a hydrogen on each; naphthalene, on every one of the 6 bonds: 10 atoms, 11 bonds, no carbon with two double bonds, the two shared carbons without hydrogens; biphenyl: 12 atoms, 13 bonds; a bond cycled 1 → 2 → 3 → 1; N⁺ with four bonds' worth: NH₄⁺ as N4; erasing ethanol's middle carbon leaves 2 atoms and no bonds; the mol block has the atom and bond counts and M  CHG for a charge; a tap hits the atom, a tap mid-bond the bond.

#### E41

**Colour levels: a picture as a few flat colours, telling apart colours of the same brightness** · `engine/E41-colour-levels.test.js`

- **Why:** Grey levels (v105) merge colours that are equally bright; colour levels (v120, Grey levels card: Colours) find the flat colours in Lab, where colours that look different are far apart (UNB.colourLevels), in the same shape as the grey levels, darkest first, so tracing their edges and filling them work the same, with each block's colour for its pen.
- **How:** Draws white paper with a red and a green disc of about the same brightness and a dark blue square; asks for 4 grey levels and for 4 colour levels; then 3 colour levels with the green disc made paper white by the prep (three colours left) (as a removed background is).
- **Pass when:** Greys: the red and green discs fall in one level (the reason for colours); colours: every disc and the square in a level of its own, each holding at least 98% of its pixels, the levels darkest first (blue first, paper last), each level's colour within 20 of the colour drawn; with the green disc white in the prep, its pixels go with the paper.

#### E42

**Infill on a mask: only the areas asked for are filled (a printer's filled levels)** · `engine/E42-infill-mask.test.js`

- **Why:** On a printer a level set to Fill prints solid inside its traced outline (v121): the layers' infill (UNB.infill) is told which areas to fill with a mask of the level's blocks (areaMask), so the other enclosed areas stay open.
- **How:** A closed line round two 100 × 100 px squares joined by a 6 px neck (narrower than the wall the infill keeps from a line, so two areas); fills it with rows 8 px apart three ways: no mask, a mask over the left square, a mask over neither.
- **Pass when:** No mask: 2 areas filled; the left square's mask: 1, and every fill point on the left; no area on the mask: 0 filled, the line as it was; the filled line longer than the outline (the rows are in it).

#### E43

**Cut-out strokes keep their own brush size; a plain light photo of an object stays light** · `engine/E43-cutout-photo-fixes.test.js`

- **Why:** The cut-out (v119) sent one brush for all strokes, so changing the brush size changed every stroke already painted. Object cleaning stretched each colour from its darkest to at least 16 levels above: a plain white wall had no spread, so white became black.
- **How:** A red square on white, a box round it, a thin (2 px) Remove stroke across its middle and a big (30 px) Keep dab near its top: as { pts, r } strokes, and as point lists with one brush of 30; the same with the big brush given per stroke. photoClean (Object) on a plain 250 grey.
- **Pass when:** With its own radius the Remove stroke takes the line (mask 0 on it) but not 12 px below it (mask 1); the old way (one brush of 30) takes both; point lists with a brush equal { pts, r } strokes with that radius; the plain light photo comes out white (255).

#### E44

**Molecules (October 2026 review): an NH's H clear of the bonds, every element, charged atoms' hydrogens, too many bonds named** · `engine/E44-molecule-review.test.js`

- **Why:** Found in the October 2026 review: the H of theobromine's and capsaicin's NH was put on the side away from the bonds' sum, which in a ring or a chain is often on a bond; the element list stopped at radon; a charge shifted the valence by a rule that only fits N and O; and Clean up only said RDKit couldn't read the structure.
- **How:** Draws every example (theobromine, capsaicin, …) and measures how close a bond's stroke comes to a label's; reads RDKit JSON atoms 88, 92 and 94; works out the hydrogens of a lone B⁻, N²⁺ and C²⁻ on one bond, and of N⁺ with four; asks UNB.molOverBonded about a carbon with five bonds and about ethane.
- **Pass when:** No bond within 0.1 bond lengths of any label's strokes in any example; Ra, U, Pu; B⁻ alone BH₄⁻ (B4), N²⁺ on one bond N2, C²⁻ on one bond C1, N⁺ with four bonds N0; the five-bonded carbon named (C, 5, at most 4) and ethane fine.

#### E45

**Level fixes: a filled block on the picture's edge is closed off, Colours with light lines on dark, fine plotter fills** · `engine/E45-level-fixes.test.js`

- **Why:** Level edges along the border aren't drawn (a traced picture gets no frame), so a filled block on the edge had an open outline and the infill took it for outside; UNB.levelEdges now draws the border run of the levels given in border (the filled ones, v-next). Colour levels read paper white from the prepared grey, which Invert had already flipped (UNB.stagePrep). UNB.levelFills clamped the spacing to 1 px.
- **How:** Level edges of a disc and a band along the bottom edge, the dark level traced, without and with border flags; UNB.stagePrep on white paper with a black disc and a red square, 3 colour levels, with and without invert; UNB.levelFills hatching a disc at 0.5 and 1 px spacing.
- **Pass when:** Without border flags no edge pixel on the row next to the bottom border (as before); with the dark level's flag the band's border run is drawn there (≥ 100 px) and the disc's outline is unchanged; Colours with invert: the disc's level is 0 (darkest) and black, as without invert; hatching at 0.5 px gives at least 1.8× the strokes of 1 px.

#### E46

**The test matrix: the L9 array is balanced, main effects pick the best level, the comb counts** · `engine/E46-test-matrix.test.js`

- **Why:** The Test matrix (v124) prints nine copies with three settings at three levels; its use rests on every level of each setting meeting every level of the others exactly once.
- **How:** Counts every pair of levels across every pair of columns of UNB.L9; scores the runs with a known rule (+2 at setting 1's level 2, +1 at setting 2's level 0, nothing from setting 3) and reads UNB.mainEffects; leaves three runs unscored; makes combs of 1 and 9 teeth.
- **Pass when:** 9 runs; each level 3 times in each column; each pair of levels once in each pair of columns; main effects: setting 1 best at level 2 by 2, setting 2 best at level 0 by 1, setting 3 flat; unscored runs left out (6 scored); combs with 4 and 36 points, the 9-tooth one 22.5 mm wide.

#### E47

**An aldehyde's H is drawn on a bond of its own; a ketone's carbon stays bare** · `engine/E47-aldehyde-h.test.js`

- **Why:** Nicolaas (30 October 2026): an aldehyde should be a bond to an H, as chemists draw it (vanillin's CHO). v124 adds the formyl H as an atom of its own.
- **How:** Draws acetaldehyde (CH3–CH=O), formaldehyde (H2C=O), acetone and acetic acid with UNB.molecule and counts the labels; measures the angle between the aldehyde H's bond and the carbon's other two bonds.
- **Pass when:** Acetaldehyde: 2 labels (O and H), the H's bond 120° (±1°) from the other two; formaldehyde: 3 (O and two H); acetone: 1 (O); acetic acid: 2 (O and OH, no extra H); formylH: false leaves acetaldehyde with 1.

#### E48

**Stroke ends as a smooth turn: as wide as the strands beside it, no bulb, the spacing kept** · `engine/E48-smooth-stroke-ends.test.js`

- **Why:** Nicolaas (30 October 2026): the tips of letters like H had small nubs instead of a smooth turn. They were the stroke-end loops, a circle twice the spacing wide (E16). v125's Line card has Stroke ends; Smooth turn (0.5 × the spacing, the start) turns round in a plain U-turn.
- **How:** Traces the leaf, the shapes sample and "Happy" (as E16) with the stroke-end radius at 0.5 × the spacing, and measures every stroke end as E16 does.
- **Pass when:** The typical turn at most 1.15 spacings wide (a round loop is about 1.8) and at least 80% of tips under 1.3 (a tip with another strand close by reads wider), and the chocolate edge within half a spacing of the drawn end; closest gap ≥ 90% of the spacing; no crossings.

#### E49

**Every edge doubled (a molecule): rings out and back like chains, the spacing kept, the line closed** · `engine/E49-double-every-edge.test.js`

- **Why:** Nicolaas (30 October 2026): traced as one line, a molecule's ring bonds printed single and its chains double, which looks inconsistent. v126 walks every bond of a molecule out and back (doubleAll).
- **How:** Traces a hexagon with a stub (100 mm wide, 18G needle, 0.5 mm gap) as usual and with doubleAll, closed and asked to be open; reads the share of the walk drawn twice, the line's length, the closest gap and crossings.
- **Pass when:** As usual some of it is single (under 50% doubled); with doubleAll all of it is doubled (99%: a loop's closing point has no edge), the line over 1.6× as long, the closest gap ≥ 90% of the spacing and no crossings; asked to be open, doubleAll still closes the line and doubles all of it.

#### E50

**A hollow single-wall print: a layer stepping in over the empty inside is caught, and Support: Slope turns the ledge into a slope** · `engine/E50-slope-support.test.js`

- **Why:** Nicolaas (30 October 2026): the skull cup's nose printed a strand over nothing. The overhang check only measured layers stepping out; on a hollow single-wall print, stepping in hangs over the empty inside too. v127 measures both, and Support: Slope makes each ledge a short slope.
- **How:** Slices the sample skull cup (30 mm, 0.3 mm layers, 18G needle, one wall, hollow) with Support off and with Slope, and reads the overhang check before and after.
- **Pass when:** Off: no layer steps out past 0.28 mm, but one steps in over 1 mm (the nose, 10–13 mm up); Slope: after it no layer steps in or out more than 0.4 mm (0.28 plus grid rounding), and the layers below 9 mm (the jaw) are as sliced.

#### E51

**A base denser than 100% (up to 125%): rows closer than a line width, for a surely solid base** · `engine/E51-base-over-100.test.js`

- **Why:** Nicolaas (30 October 2026): a base at 100% has its rows just touching; up to 125% overlaps them a little so the base is surely solid. The infill stays at most 100%.
- **How:** Reads UNB.fillPlan's row spacing for a base and an infill at 125%, and the length of a 30 mm disc's base line at 100%, 125% and 150%.
- **Pass when:** Base at 125%: rows 0.672 mm apart (0.84 ÷ 1.25); infill at 125%: 0.84 (held at 100%); the base line at 125% about 1.25× (over 1.15×) as long as at 100%; 150% no longer than 125%.

#### E52

**Spirograph: up to six wheels, a centre path drawn by hand, and a frame that crops** · `engine/E52-spirograph-wheels-path.test.js`

- **Why:** Nicolaas (30 October 2026): keep adding wheels, move the centre along a path drawn by hand (smoothed), and let the drawing start off the canvas (cropped by a frame). v127.
- **How:** Draws the spirograph with 1, 3 and 6 wheels, with the old Second wheel setting, with a path from (−60, 0) to (60, 0) through a wiggle (Smooth 0 and 80), and cropped to a 100% frame with that path.
- **Pass when:** More wheels, more laps (1 < 3 < 6) and a different line; Second wheel alone is 2 wheels; with the path the line is open, starts about 60 units left of where it ends (± 2 ring widths), and spans over 100 units across; smoothing changes the line; cropped, every piece lies inside the frame, the box is the frame (100% of the ring each way), and there are several pieces.

#### E53

**Spirograph: the figure's size changes along the line (Size at start → Size at end)** · `engine/E53-spirograph-size.test.js`

- **Why:** Nicolaas (30 October 2026): let the spirograph's scale change along the centre path, to see if it makes fun designs. v128 adds Size at start and Size at end.
- **How:** Draws the spirograph at rest, with Size 100% → 100% (the default), 30% → 100% with no path (a spiral out) and 100% → 30%, and with a path from (−60, 0) to (60, 0) at 20% → 150%. Measures how far the line is from the centre near its start and near its end.
- **Pass when:** 100% → 100% is the drawing at rest, point for point, and closed; 30% → 100% is an open line, its first tenth within 45% of the full figure's reach and its last tenth past 85%; 100% → 30% the other way round; along the path, the last tenth's figure spans over twice the first tenth's.

#### E54

**Lettering for a printer: letters joined along the baseline, near-misses closed, i and j dots, the measured smallest height** · `engine/E54-lettering-for-print.test.js`

- **Why:** In chocolate every separate piece of a text needs a connector, and every free stroke end a turn. Joining a word's letters along the baseline makes each word one piece, like handwriting; a stroke end that nearly touches its letter (the font meant it to) prints into it anyway, so closing it saves a turn; an i's dot is a piece of its own. The smallest readable height is measured from the typed letters: the size where none of their holes fills in and no dot runs into its stem. None of this may change a letter: an opening the font leaves (э's) stays open.
- **How:** Lays out words in Sans, Pebble and Bad Script with each option, counts pieces and joins, checks the joins sit on the baseline, finds the near-misses Bad Script's letters close and that э stays open, drops i and j dots but keeps ü's, and measures the smallest height for an o, an e and a dotted i.
- **Pass when:** Joined, each word is one piece (Sans "Choco love": 2, Pebble "Шоколад ёж": 2 plus ё's dots) and every join's ends sit in the lowest third of the letters (within 30% of the letter size of the baseline); joining off, more pieces. Bad Script "dhkqrvxy" closes near-misses at 12 mm, э closes none at any size; "jüi" without i and j dots keeps 2 of its 4 dots (ü's). The measured height: an o is at least 4 stroke widths and at most 8; an i with its dot needs more than without; the measured heights are cached; every font's every basic letter measures in under 45 stroke widths.

#### E55

**Chocolate font: Cyrillic in choc OS's style (Russian, Ukrainian, Belarusian Ў) and its missing punctuation** · `engine/E55-chocolate-cyrillic.test.js`

- **Why:** choc OS's lettering is Quicksand Bold, each letter rescaled on its own and printed as its outline; Quicksand has no Cyrillic, so source/tools/chocolate-cyrillic.py draws it in that style. The letters must all be there, be closed outlines like the rest, sit at choc OS's heights (capitals 700 units, small letters 400, descenders to about −145), and the letters Cyrillic shares with Latin must be Chocolate's own.
- **How:** Checks every Russian, Ukrainian and Belarusian letter and the added punctuation are in the font; that every outline is closed; the heights of the capitals, small letters, ascenders and descenders; that А, О, Р, а, о, р are Chocolate's A, O, P, a, o, p; and lays out and rasterizes a Russian sentence.
- **Pass when:** All 76 letters and 7 marks present; every ring closed (first point = last); capitals without marks or descenders 700 tall (±1), x-height letters 400 (±2), descenders to −120…−170, Ё's and Й's marks above the cap; the shared letters identical; the sentence lays out with no “?” and rasterizes.

#### E56

**Lettering: every open stroke drawn out and back, a letter's loops once round (doubleOpen)** · `engine/E56-even-strokes.test.js`

- **Why:** The walk doubles as few strokes as it can. Joined by connectors, two l's were drawn up one, across the top and down the other, each once: two single strands a pair's width apart, which read as one l (6 November 2026). For lettering every stroke that isn't part of a loop is drawn twice, and the loops (o, the bowl of e) once round.
- **How:** Builds walks with doubleOpen on line maps: two upright strokes side by side (ll), a ring with a stem (b), a ring with a bar across it (θ: loop edges meeting three at a point), and checks how often the walk passes each line pixel.
- **Pass when:** ll: every pixel of both strokes passed twice; b: the stem twice, the ring once; θ: every pixel passed, none more than twice, the walk closed; without doubleOpen the ll strokes are passed once (the case this guards).

#### E57

**Vases: a profile turned round, ribs and rings on the wall, a wave, zigzag or loops along the path, and the stacking check** · `engine/E57-vase.test.js`

- **Why:** Nicolaas (9 November 2026), after looking at clay printing apps: a vase from a profile curve you edit, with a surface texture and a movement pattern on the extrusion path. The path is written straight from the settings (no slicing), so the settings are the print: this test checks that the path is what was asked for, and that the check catches a lap that wouldn't sit on the one below.
- **How:** Makes 12 mm vases with 0.3 mm layers: a 15 mm cylinder (plain, with a 0.5 mm wave of 16, with 8 ribs 2 mm deep twisted 20°, with loops of 1 mm, 30 round); the wave shifted half a wave a layer; a 3-layer filled base; a spiral base under a deep wave (3 layers asked) and a spiral fill of a 10 mm circle; a deep wave's base (3 mm, 10 round) and a loops base; a wide base (a 100 mm vase three times the bulb's width), how much of the band just inside its rim line it covers; and a bulb's profile. Measures each lap's radius round it, counts the waves and the loops (runs where the needle goes backwards), finds the top rib's crest, and stacks the laps into the printed 3D path.
- **Pass when:** The wide base covers at least 85% of the band inside its rim line (60% before 9 November 2026, when the fill stopped a line spacing in); the profile passes through every point (to 0.001 mm); the plain cylinder is 15 mm all round on every lap (0.01) with 40 layers and nothing off the lap below; the wave spans 15 ± 0.5 mm with 16 waves a lap, and stacked straight is within 0.01 mm; shifted half a wave the check finds about 1 mm (2 × size) both ways; the ribs span 14–16 mm and the top rib's crest is at 20° (±2); loops: 30 backward runs a lap and a tight turn under half the bead; no step along the stacked path longer than 0.5 mm; the base: 3 filled layers inside the wall; the spiral base: 4 layers (an even number), open lines from the wall's start round and in to within 2.5 mm of the middle and back the same way, no step over 2 mm, nowhere inside more than 0.95 mm from the line (rows 0.84 apart), running into the wall without a jump; a 10 mm circle at 1 mm goes round 9 or 10 times; a deep wave's base follows the first wall lap (within 1.5 mm: the rim line opens a line spacing where the fill joins it; a circle would be 3 mm off) out to its crests, and a loops base stays the plain wall; the mesh is centred on its footprint.

#### E58

**The core doesn't name a feature, and features keep to themselves** · `engine/E58-features-apart.test.js`

- **Why:** A feature is a module (DESIGN.md, Modules): it adds itself to the core's lists and answers the moments the core announces (state.js). The moment a core script calls a feature's function directly, that feature can't be switched off any more; A61 would catch it in a browser, this catches it at once and says where.
- **How:** Reads every script of the app. Lists the top-level names each feature's scripts define; searches the core's scripts (comments and strings left out) for them, and each feature's scripts for another feature's names.
- **Pass when:** No core script uses a name a feature's script defines; no feature uses another's names except the ones it's allowed (the vase needs the model, the relief and the morph the vase and the model; a text's pieces and the molecule know of each other).

#### E59

**Vase shapes: polygons, stars, flowers and a drawing's outline seen from above, twisting, blending to the rim, leaning; strength curves, grid, weave and diamond textures, a lattice, flared, rolled and scalloped rims, a footed shape** · `engine/E59-vase-shapes.test.js`

- **Why:** Added 10 November 2026 so vases can be more than round: each option has to make the shape it says, and the checks (each lap on the one below) have to stay honest about it: a lattice's flip layers bridge on purpose, a rolled rim's second bead steps in a bead's hold at a time.
- **How:** Builds 12 mm vases of radius 15 with each option and measures the laps: the reach round a hexagon and a 5-point star, which way a triangle's corner points at the bottom and the rim with a 60° twist, a circle blending to a star, the middle of the rim with a 10 mm lean, the wave's size with a fade-in strength, the grid, weave and diamond depths, a lattice flipping every 2 layers, a 5 mm flare, a rolled rim, 6 scallops rising 2 mm (stacked as they print), and the Footed starting shape. Then a heart drawn as a line becomes a plan, two circles joined by the line give the larger, and the heart vase's spiral base fills it.
- **Pass when:** Hexagon: reach 15 at the corners, 13.0 (15 cos 30°) between (±0.15); star: 15 and 9 (±0.3); triangle's corner at 0° at the bottom and 60° at the rim (±3°); circle to star: round at the bottom (spread < 0.3 mm, its first lap 2–5% up), star at the rim (spread over 3 mm); lean: the rim's middle 10 mm over (±0.3), the bottom's within 0.4; fade-in: hardly a wave at the bottom (< 0.15 mm), all of it at the rim (over 1.8 mm across); grid, weave, diamond: within their depth; lattice: bridges every 2 layers, each lap otherwise on the one below, spans from 2πR ÷ 24 to 1.4 times that (the wave is longer than the wall); flare: the rim 5 mm out (±0.2); scallops: the top 2 mm higher at the crests (±0.15), no lap more than 1.5 layers over the one below and no more than 1.5 times the flow; Footed: every lap on the one below; rolled: laps doubled, the second ring 1.34 mm in at the top, never stepping in more than a bead holds; the heart: one piece, two circles: two (the larger used), the heart vase's spiral base reaches every part of it.

#### E60

**A printer's own G-code lines: at each layer, and before and after each copy** · `engine/E60-printer-gcode.test.js`

- **Why:** Every printer keeps its own G-code in its settings.js entry, so another printer can be added without touching the code. Besides the start and end lines, some need lines at other moments: at the start of each layer, or before and after each copy on the plate. These are optional and empty for the choc mate 2.
- **How:** Writes G-code for two copies of a 20 mm square, 3 layers each, with layerGcode, copyStartGcode and copyEndGcode set, using the placeholders {layer}, {layers}, {z}, {copy}, {copies} and {needle}. Then writes it again with none of them set.
- **Pass when:** Each copy has its copy-start line once, after the unretract and before its first layer, and its copy-end line once, after its last move; each layer's line follows that layer's own comment with the right number, count and height; {needle} is filled in; no placeholder is left; and without the hooks the file has none of these lines and is otherwise the same moves.

#### E61

**A base fills the drawing's whole outline, not only what the line encloses** · `engine/E61-base-outline.test.js`

- **Why:** Nicolaas (12 November 2026): a base made under a pattern (a labyrinth) did a poor job of a solid layer. The fill only went into areas the line closes off, and in a labyrinth most of the space between the line opens to the outside. A base is there to be a solid plate, so it now fills out to the drawing's convex outline (Fill: Whole outline, the default); Only what the line encloses keeps the old fill.
- **How:** Traces a 6-cell diamond labyrinth at 40 mm with an 18G needle (0.84 mm line, 1.34 mm spacing) and fits it as a base at 100% Lines, with the hull and without; draws each line a spacing (1.34 mm) wide, the room each strand of the drawing has, and measures how much of the drawing's convex outline it covers. Reads UNB.fillPlan's hull for a base, a base set to inside, and an infill.
- **Pass when:** Whole outline: more areas filled than inside only, the outline at least 90% covered and over 1.3× the coverage of inside only, the line still closed and no further than a spacing outside the hull's area; fillPlan: hull on for a base by default, off for inside and for the infill.

#### E62

**A vase from a traced line: the line itself as the shape from above, followed exactly** · `engine/E62-vase-line.test.js`

- **Why:** Nicolaas (12 November 2026): a labyrinth made into a vase came out messy. Make a vase from this line uses the line itself (UNB.vaseLineLoop) instead of its outside edge on a coarse grid; the plan's table and the lap's points now grow with the plan's length.
- **How:** Takes a 12-cell, 60 mm labyrinth's line, makes its plan with UNB.vaseLineLoop and a straight 10 mm vase at its reach with no texture or movement; then narrows it to 0.45 at the rim and compares the rim lap's closest point to the middle with the line's; measures how far a wall lap's points are from the line, and the closest approach of parts of the lap more than 3 gaps apart along it.
- **Pass when:** Narrowed to 0.45 at the rim, the rim lap comes as close to the middle as the line does (the smallest-radius push cut a round hole there); the plan is exact, over 4000 points; every lap point within 0.1 mm of the line; parts of the lap keep at least 0.9 of the labyrinth's gap apart.

#### E63

**Ties: more connectors across the gaps between a drawing's parts, still one line** · `engine/E63-ties.test.js`

- **Why:** Nicolaas (24 November 2026), after a large logo (Gateway City Big Band, 150 × 210 mm, Outline): its letters, rows and arch were held together only by the trace's few single-strand connectors, which won't hold a tall print. A base was one answer; he chose connectors with no base: short struts across the gaps between parts, the full height of the walls, and asked for them in the app (Ties, in Layers).
- **How:** Draws three blocks 4 mm apart, a bar 4 mm under them and a ring with its hole, traces the outlines at 120 mm (0.84 mm line, 1.34 mm spacing), and adds ties with UNB.ties, the ink from the working image. Then again with the longest tie 3 mm (shorter than every gap). Then a U with a block beside it (60 mm), with and without withinParts, and its notch tie added by a tap (addAt); the first tie taken away (leaveOut); and standing up (stand).
- **Pass when:** At least 4 ties; none longer than 7 mm; every tie's middle is in the open background outside the ink (none across the ring's hole); no two ties' ends closer than 10 mm; the line with ties doesn't cross itself where the traced line didn't; it is longer by the length the ties report (within 2%), and by 0.75–1.25 × twice the ties' lengths (out and back); with the longest tie 3 mm, no ties and the line as it was; the U gets a tie to the block but none across its own notch, unless withinParts (then at least one); the notch tie is listed as left out, and a tap there adds it (marked tapped); a tie taken away leaves one fewer, none within 10 mm, and is listed as taken away; standing up has at least as many ties up and down. Nicolaas took away ties that closed a letter's own notch on the Gateway logo (W, Y, E, G).

#### E64

**Gaps too narrow for the needle are filled before an outline is traced** · `engine/E64-fill-gaps.test.js`

- **Why:** Nicolaas (24 November 2026), on the Gateway City Big Band logo at 150 × 210 mm: why are the W's lines wavy? The W's notch tips, the slivers between serifs and between the A's thin and thick strokes are narrower than two walls a spacing apart; the outline was squeezed in and pushed out again. Filled first (a grey opening a disc the gap's half width), the outline sweeps round them.
- **How:** Draws the blocks, gaps, hairline and notch, traces the outlines at 120 mm (0.84 mm line, 1.34 mm spacing) as the app does, without the fill and with it (UNB.fillGaps on the grey, a disc of half 1.34 + 0.84 mm), and counts the line's points inside the narrow gap, the wide gap, beside the hairline and in the notch where it's narrower than 1.6 mm. Also UNB.fillGaps against a direct grey opening on random data.
- **Pass when:** Without the fill the line goes into the narrow gap and deep into the notch; with it, no point in the narrow gap or where the notch is under 1.6 mm wide; the wide gap and the hairline are still traced (points in the gap, and along the hairline); the fast filter matches the direct one everywhere.

#### E65

**A picture in relief on a wall: flat (a closed loop) or round, on the front, back or both** · `engine/E65-relief.test.js`

- **Why:** Nicolaas (24 November 2026): a picture turned into a relief wall, the image on the vertical surface; flat or round, a closed loop so it stands, and the logo on each wall if wanted.
- **How:** A picture with a dark square on its left half, as a plaque (60 mm wide, 4.5 mm front to back, 40 mm tall, 2 mm deep) on the front, on both faces, and inverted; and on a round wall 40 mm across (half the way round, front; and turned 90°); and a triangle (corners at 0°, 120°, 240°) with the picture on face 1, face 2 and every face. Each through UNB.vaseStack (0.3 mm layers, 0.84 mm bead); measures how far the line stands out on each face, left and right as seen from that face.
- **Pass when:** Front only: the front stands out about 2 mm on its left and not on its right, the back stays flat; both: the back stands out on its left too, as seen from behind (it reads the right way round); inverted: the right of the front stands out, the left doesn't; round: the front's left stands out, the back doesn't; the triangle's face 1 stands out toward the front, face 2 anticlockwise from it, every face on all three, the corners plain; turned 90°, the round wall's picture moves round off the front; every lap within 0.28 mm of the one below (outwards and in) and no turn tighter than half the bead (0.42 mm).

#### E66

**A relief's direction: standing out, pressed in, or both (mid-grey on the wall)** · `engine/E66-relief-direction.test.js`

- **Why:** Nicolaas (25 November 2026): reliefs going in and out of the chocolate's surface, not only out.
- **How:** A picture with a black square on its left and a mid-grey square on its right, as a plaque (60 mm wide, 4.5 mm front to back, 40 mm tall, 2 mm deep): Out, In, Both; In on both faces (room 4.5 − 1.5 = 3 mm, 1.5 a face); and In round a wall 40 mm across. Through UNB.vaseStack (0.3 mm layers, 0.84 mm bead), measuring how far the line goes out and in on each part of the face.
- **Pass when:** Out: black 2 mm out, white flat. In: black 2 mm in, nothing out. Both: black 1 mm out, white 1 mm in (2 mm black to white), mid-grey within 0.15 mm of the face. In on both faces: each face in no more than 1.5 mm, the front and back at least 1.5 mm apart. Round, In: pressed in 2 mm, nothing out. Every lap within 0.28 mm of the one below, no turn tighter than 0.42 mm.

#### E67

**A relief's height from its source: Smooth, Steps or Shapes, a text's strokes, specks, taps, transparency, and what can't be printed** · `engine/E67-relief-height.test.js`

- **Why:** Nicolaas (26 November 2026): image manipulation for reliefs, simple: one style with one slider, and the parts tapped on an inset like the Ties card's (docs/RELIEF-PLAN.md).
- **How:** UNB.reliefHeight on a left-to-right gradient (with a 2 px speck), at 0.5 mm a pixel, in each style; on a one-pixel stroke drawing as a text at 0.2 mm a pixel and a 3 mm line width. Then a plaque with two squares through UNB.reliefGrid: no taps, the right square tapped in, then flat. Then a thin band across the wall (1 mm tall) and a tall one (10 mm) through UNB.reliefShort. Then the two squares with the left half transparent (source.clear), swapped, in Shapes and on a plaque with Direction Both.
- **Pass when:** Smooth falls steadily from 1 at black to 0 at white, Contrast 100 lifting the greys; Steps 4 has exactly 4 heights (1, ⅔, ⅓, 0) and the speck gone; Shapes is 1 on the dark half and 0 on the light (the speck merged away and reported), rising in a curve over its Rounded edge (2 mm: under 1 a pixel from the edge, 1 four pixels in); the stroke stands 3 mm wide (13–17 rows at 0.2 mm), both strokes one part each; the right square stands out 2 mm untapped, −2 mm tapped in and 0 tapped flat while the left stays at 2; the thin band is short and the tall one isn't; with the left half transparent and swapped, its white stays the wall (without transparency it stands out) while the right half's white stands out, and with Direction Both the transparent half isn't pressed in.

#### E68

**Morphs: one letter as one outline, paired corner to corner, each lap kept apart, and the check that finds a turn** · `engine/E68-morph.test.js`

- **Why:** Nicolaas (26–27 November 2026): a vase whose shape from above changes into a letter, one character from the Chocolate lettering, checked for which turn prints and how tall it needs to be (docs/MORPH-PLAN.md). The trials found every capital, ! and ? printing out of a circle, square, star, flower and heart on a 20 mm morph, with a turn for a few.
- **How:** Makes every character of UNB.MORPH_CHARS at 20 mm and counts its outlines. Morphs a circle, square, star and flower into A, G, E, N and ? through UNB.morphCheck (each laps' step, inward step and closest parts). Morphs a star into a G with even pairing and no keeping apart, and with corners and kept apart, and compares the closest parts. Makes a 6 mm tall morph and reads the check's verdict and its height. Compares a star-to-circle vase with and without the morph's settings removed.
- **Pass when:** Every character is exactly one closed outline; all 20 morphs print (some turned); corners and kept apart keep the closest parts at least 0.9 spacings where even pairing doesn't; the 6 mm morph doesn't print and the check asks for more than 6 mm; a vase without match and keepApart is the same lap for lap whether or not this part is loaded (here: the same as before the morph existed).

#### E70

**Big morphs (M1): words of up to 4 letters, 5 over two touching lines, solid letters, the morph's patterns** · `engine/E70-morph-big.test.js` · slow

- **Why:** Nicolaas (27 November 2026): the morph on bigger prints, 125 mm tall, pattern to pattern and full words; M1 is the target, with a limited set that works; a word over two lines, the lines touching.
- **How:** Makes LOVE, HAP/PY (solid), MOM (solid) and the five patterns; checks that HAPPY on one line and 6 letters over two are refused; runs the morph check for Moore 3 → Moore 4 and MOM → HAP/PY (solid) at 125 mm.
- **Pass when:** Every word and pattern is one closed outline; too many letters give null; solid letters have no slits; Moore 3 → Moore 4 and MOM → HAP/PY print at 125 mm.

#### E71

**Morph letters: the digits in every lettering, one letter into another, one number into the next** · `engine/E71-morph-letters.test.js` · slow

- **Why:** Nicolaas (28 November 2026): morph from one letter to another, and add numbers.
- **How:** Makes 0–9 in Chocolate, Desert and Grand; runs the morph check (20 mm letters, 20 mm tall) for A → B, 1 → 2, 7 → 8 (Chocolate), M → W (Grand), 3 → 4 (Desert), and 29 → 30 (Chocolate, solid, 60 mm tall: two-digit numbers print with Solid letters).
- **Pass when:** Every digit is one closed outline in each lettering; each of the morphs prints.

#### E72

**Lettering made as outlines: every morph character at the morph's smallest height, Desert text at its own, the text line's joins and slits stamped** · `engine/E72-lettering-floor.test.js` · slow

- **Why:** The 29 November 2026 clean-up: at the morph's old 14 mm some letters didn't make (I J O S U 8 in Chocolate, C D I N S U 0 in Desert, and Grand's F at 15 and 16), and a Desert text under about 18 mm fell back to being traced. Making a text line took 1.5 s for Happy Birthday, mostly distance transforms of the whole grid for each join.
- **How:** Makes every morph character (UNB.MORPH_CHARS) in Chocolate, Desert and Grand at 17 mm; lays out the Desert digits, capitals and !? as text at Desert's minCap and makes their lines; times the Sans text line for Happy Birthday on two lines.
- **Pass when:** Every character is one outline; every Desert text line is one loop; Happy Birthday on two lines is one loop in under 2.5 s.

#### E73

**The manual is complete and current** · `engine/E73-manual.test.js`

- **Why:** Nicolaas (30 November 2026) wants a manual inside the app that is updated with every change, and the same manual for an agent that uses the app without the screen. The words can only be kept true by whoever changes the app; this makes sure nothing new is left out of the manual and that the built copy the app and agents read is never behind its sources (docs/manual/about.md).
- **How:** Runs source/tools/manual.js's check: builds the manual in memory from docs/manual/manual.json, its pages, AGENT.md, the playbook, the code (the settings unbroken.set() knows, the window.unbroken calls, the examples, the features, the rail's tools) and CHANGELOG.md, and compares it with web-app/manual/manual.js and MANUAL.md.
- **Pass when:** Every set() name and call is in web-app/AGENT.md; every rail tool and every feature is claimed by a page in manual.json, and no page claims a tool the rail doesn't have; every link between pages goes somewhere; both built files match a fresh build (else: node source/tools/manual.js).

#### E74

**A design fitted to the needle: badges as one line, every letter and digit, three joins, three needles; what's too small said; any module's design** · `engine/E74-fit-design.test.js`

- **Why:** The shared step for modules that draw (Nicolaas, 24 December 2026: generic, and it's the step that knows the needle, not the drawing). The trials found letters lost, an 8 read as an a, sharp corners squeezed shut, a hyphen dropped to the edge and a first version that took 1.5 s a badge.
- **How:** Every capital, digit and & ! ? . - ' between two others, as a name and as a number, on both shapes, in both fonts, at all three joins, letters 11 mm tall for a 0.84 mm line; names with accents and Cyrillic; FRED 80 at 1.19 and 1.54 mm at a size that suits, and too small for 1.54. The smallest size, then a tenth under it. A design that has no letters in it (a ring with leaves), and one part that can't be reached. The time.
- **Pass when:** Every line closed, with nothing to say against it, never crossing itself, its closest two stretches at least 0.8 of the line's width apart. Too small: the letters that touch are named. The smallest is clean, and a tenth smaller isn't. The leaves are joined into one line; the unreachable part is reported. A typical badge under 400 ms (about 30 on the bench).

#### E75

**A spike under a piece: one line, the length asked, filled, and nothing overhanging** · `engine/E75-spike.test.js`

- **Why:** Nicolaas, 1 January 2027: a 30 mm chocolate spike to stand a piece in a cupcake, in two kinds (walls straight up; walls sloped to a sharp point), "mostly solid - filled - to try and make it as strong as possible". The printer can't stop or cross its line, and chocolate can't bridge, so the spike has to be part of the one line and every layer has to sit on the one below.
- **How:** Puts both kinds of spike under five shapes (round, flat, a letter A, two legs with a gap in the middle, a heart's point) with the 18G, 16G and 14G needles, and looks at every 0.3 mm layer: crossings, how far the tip is below the piece, how much of the spike's inside the beads cover, and whether any of a layer's spike lies outside the layer below's. Then spikes two lines wide, a hollow spike, an open line, a layer above the spike, and one too far off to be joined. And with the flare off, under the shapes with a flat and a letter N.
- **Pass when:** Every layer is joined, with no crossings; the first layer's tip is the length asked within 0.1 mm, and a sharpened one's moves back layer by layer while a straight one's stays; the beads cover at least 92% of the first layer's spike and 82% of every layer's (the short last ones have the most joins); no layer reaches more than 0.45 mm past the outline of the one below (the round ends of the rows that fill the point leave notches that deep in its edge; the bead above rests on both sides of one), and over a gap inside it no more than 0.8 of a bead from its edge; two lines wide joins on every layer too (but for the heart with the 14G: its point is too narrow to hold 1.54 mm lines, and the app says so); with the flare off it is never wider than asked, stays under the piece and stands on a flat; rooted, every layer has the piece's walls and the fill running through the joint, no wider outside; hollow has one ring; an open line stays open with its ends where they were; a layer above the spike is the line untouched.

#### A01

**The app opens and traces the sample** · `app/A01-loads-and-traces.test.js`

- **Why:** The most basic promise: open the page and see a traced line. Any script error, a missing engine file, or a background engine that fails to start shows up here first.
- **How:** Opens web-app/index.html from a local web server, waits for the first trace to finish, and reads the corner label, the background workers, the default tab, the line setting and the error log. The app opens set for chocolate (line width 0.84 mm from the 18G needle, no gap since v207), which draws out-and-back strokes as two strands 0.84 mm apart; that separation is on purpose, so tracing accuracy is read with Line spacing at 0.
- **Pass when:** No page or console errors; opens with a 0.84 mm line width (18G) and no gap, and the closest gap in the trace is at least 0.84 mm (to 0.01); with spacing off the label shows a term count and an error under 0.3 mm (about a working pixel at 100 mm wide); at least one background worker is running; the Trace tab is shown.

#### A02

**The page stays responsive while tracing** · `app/A02-responsive.test.js` · slow

- **Why:** Tracing a photo takes seconds. That work runs in background workers so sliders, buttons and scrolling keep working; if something heavy slips back onto the page, the app stutters and feels broken.
- **How:** Measures the longest gap between 10 ms timer ticks on the page while applying the Photo, Line drawing and Lettering presets and while dragging the threshold slider through 17 positions, each until the trace is finished.
- **Pass when:** Longest freeze ≤ 200 ms in every case (a preset over it is measured once more, and the better of the two counts), and the app is not stuck in "working" afterwards. (Measured 2026-10-15: 46–110 ms alone, up to about 160 ms when the machine is busy; the limit leaves room for that. Before background workers: 260–580 ms.)

#### A03

**Line width, gap and needle settings hold in the trace** · `app/A03-line-spacing-needle.test.js`

- **Why:** The printer's needle (inside diameter) is the line width, and line width plus the gap between lines sets how far apart printed lines must be. The needle is picked on the 3D tab, the width and gap are on the Trace tab's Line card; they have to agree, turn into the right spacing, and the trace has to honour it, with no crossings.
- **How:** Steps through the 18G needle + 0.5 mm (typed: the app opens with no gap since v207), 16G + 0.5 mm (picked on the 3D tab), 16G + 0.2 mm, and a typed 1.0 mm width + 0.2 mm, reading the line width box, the needle menu, the spacing, the closest gap in the trace and the crossings.
- **Pass when:** Picking a needle sets the line width to its diameter; typing a width no needle has shows Custom; spacing equals width + gap in every step (to 0.01 mm); the closest gap is at least 90% of it; zero crossings; no page errors.

#### A04

**Text source: fonts, readable height, twelve-line limit** · `app/A04-text.test.js` · slow

- **Why:** Typed text has its own rules: letters too small for the line width become blobs, so the height is raised to a readable minimum (8 line widths, 10 for the thin script fonts) with a warning; more than twelve lines is refused; every font must trace.
- **How:** Switches to Text, types thirteen lines, asks for 3 mm letters at a 1 mm line, then traces "Choco love" in every font.
- **Pass when:** Only twelve lines are kept (the 13th joins the 12th); 3 mm is raised to the font's minimum with a warning; every font traces with zero crossings and no page errors.

#### A05

**Plate, copies and G-code export, end to end** · `app/A05-plate-gcode.test.js`

- **Why:** The 3D tab is where a design becomes a print: it must say truthfully whether the design fits, pack copies, and export G-code whose every move is on the plate. E08 and E09 test the maths; this tests what the user actually clicks and downloads.
- **How:** Sets Lettering at 40 mm (wider than the plate straight), reads the mini-map, opens the 3D tab, asks for 12 copies of the leaf, exports the G-code preview and reads the downloaded file.
- **Pass when:** The 356 mm lettering is reported as fitting rotated; the mini-map agrees; 12 copies are reported as fitting; the downloaded G-code has 12 lift-and-lower sequences and every X/Y on the 340 × 232 mm plate; no page errors.

#### A06

**View menu works on desktop and phone widths** · `app/A06-view-menu.test.js`

- **Why:** All display options live in one View menu. It must open fully on screen at desktop and phone widths, its toggles must work, and it must close the way people expect (click outside, Esc).
- **How:** At 1300 px and 390 px wide: opens View, checks the panel is fully on screen, switches line view and background, turns the plate mini-map off and on, closes with an outside click and with Esc.
- **Pass when:** At both widths: panel fully visible; mini-map hides and comes back; outside click and Esc both close the menu; no page errors.

#### A07

**Undo, redo, and saving and opening designs** · `app/A07-undo-design-files.test.js` · slow

- **Why:** Undo is the safety net while experimenting, and a saved design file is how work is kept and shared. Both must restore exactly the same trace, image designs and text designs alike, and opening a file must itself be undoable.
- **How:** Changes the threshold, then loose ends; undoes twice and redoes once, comparing each state with the original; saves the design, changes everything with the Photo preset, opens the file; does the same with a text design; undoes the open; opens a design saved with the speed in mm/min; tries to open a file that isn't a design.
- **Pass when:** Each undo/redo returns exactly the earlier trace and settings; reopened image and text designs match what was saved; undoing an open returns the previous design; a design saved with the speed in mm/min opens in mm/s; a wrong file gives a clear message; no page errors.

#### A08

**Optimize tracing improves or keeps the trace, and undoes cleanly** · `app/A08-optimize.test.js` · slow

- **Why:** Optimize tracing tries tracing settings for you and shows a before/after. It must never hand back something worse, must say what it changed, and Undo must put every setting back.
- **How:** With the 18G needle on the leaf, runs Optimize tracing, reads its result, applies Undo and compares the settings with the starting ones; then opens the Lettering preset, made from its strokes since v199, where Optimize tracing has nothing to do and hides.
- **Pass when:** Each run finishes with either an improvement ("Line to picture … → …" with a lower number) or "already the best"; the result has no crossings; Undo restores threshold, smoothing, specks and loose ends; no page errors.

#### A09

**Select area and erase tools** · `app/A09-tools.test.js`

- **Why:** Selecting part of an image and erasing stray lines are the main hand edits. Line detection now runs in the background, so the selection and erase marks must be passed along correctly and undone cleanly.
- **How:** Drags a rectangle over the top right of the leaf and applies it, clears it, brushes an erase stroke across the middle, then uses the erase tool's Undo.
- **Pass when:** Selecting changes the traced parts and clearing restores the original; the erase stroke cuts the leaf into more parts and its Undo restores the original; no page errors.

#### A10

**Works without background workers, with the same result** · `app/A10-without-workers.test.js`

- **Why:** Browsers don't allow background workers for pages opened straight from a folder (file://), and some embedding pages block them. The app then runs the same engine calls on the page itself; it must still work and give the same trace.
- **How:** Opens the app over http (workers) and from disk (no workers), lets each trace the sample, and compares the corner labels and crossing counts.
- **Pass when:** Over http at least one worker runs; from disk none do; both traces show the same terms, error and crossings; no page errors in either.

#### A100

**An input pushes its own standard tracing settings; nothing locked, back to standard, the picture's own left as they were** · `app/A100-module-standards.test.js`

- **Why:** Nicolaas, 24 December 2026: a drawing module pushes specific settings to the tracing tool, which aren't locked, with a reset that affects only the tracing settings. Until then a molecule or a pattern ticked the person's own controls, and nothing put them back.
- **How:** Changes the picture's tracing settings, the size and the copies on the leaf, then goes through every input that pushes settings: its standards on the controls, one changed (kept when the drawing is made again), the Line panel's strip and ↺, Back to standard, an undo, and the picture again. A pattern that crosses itself, then one that doesn't. A design saved with a molecule in use and opened again. An agent: set({ tracing: "standard" }), an unknown input, and open() with a picture of its own (data:).
- **Pass when:** Each input starts with its own standards and nothing marked changed; a change stays when the drawing is made again; the strip counts it; ↺ and Back to standard put it back and leave the needle, size and copies; undo brings the change back; the picture has its own settings again. Allow overlaps is on for a spirograph only. The design comes back with both inputs' settings. The agent's reset works, an unknown input is refused naming the added ones, and its own drawing is traced.

#### A101

**The Badge input: typed, shaped and joined on its card; drawn again for another needle or size, never stretched; saved, undone, exported, and by an agent** · `app/A101-badge.test.js` · slow · needs browser

- **Why:** Nicolaas, 24 December 2026: a name and a number on a shape as a module of its own, on from the start. Its line is fitted to the needle, so scaling it as a pattern is scaled would spread the lines apart.
- **How:** The example from the tray; a name typed on the card; the oval; Strong; the width set to 70 mm, then far too small; the 14G needle, then back; the letter height; a letter the font hasn't got; nothing to write; undo; saved and opened after the leaf; the G-code; made for a plotter, as drawn, then for a printer again; an agent's set() with a needle and a letter height together, a wrong shape refused, start("badge").
- **Pass when:** One line with no connectors each time, within 0.05 mm of the badge's own; Strong is bigger; the width comes out as asked, and too small becomes the smallest that fits; for another needle the lines sit that needle's width apart; the size chosen for printing is kept through the plotter; the design comes back the same; the G-code exports with nothing wrong in the ready list; no page errors.

#### A102

**Every G-code export has a picture of what it should print, from a few angles, and one like a photo** · `app/A102-print-picture.test.js` · slow

- **Why:** Nicolaas, 30 December 2026: "update the export to also include an image file of what it should print, maybe from a few angles", and "is there a way to allow them to be rendered to a photo image?". The picture is what someone checks the print against, so it has to be the size it says, face the right way even when the plate packs the copies turned, and never hold back the G-code or move the view on screen.
- **How:** Exports the leaf's G-code with download: false in dark mode with 3 copies, and reads the zip's files, the picture's size in pixels and the view's angle before and after. Measures the leaf in the picture's from-above view against the size the app says. Then a text too wide for the plate straight (it's packed turned): the from-above view's size against the text's own. Breaks the drawing and exports again; exports a DXF. Last, with the photo look allowed without a graphics card, exports the leaf at 1 layer.
- **Pass when:** The zip has …-preview.png after the G-code and the steps file names it; the picture is 1600 px wide with something drawn in it; the size it's drawn at is the printed size within 0.5 mm, for the turned text too; the angle and slider on screen are as they were; a drawing that fails still exports the G-code; a DXF has no picture; without a graphics card there's no photo, and with it allowed …-photo.jpg is there, 1600 × 1200, with light and dark in it; no page errors.

#### A103

**Spike: a piece gets a filled spike in its layers, its G-code and its room on the plate, not in its drawing** · `app/A103-spike.test.js` · slow

- **Why:** Nicolaas, 1 January 2027: a spike to stand a piece in a cupcake. It prints outside the drawing, so copies packed by the drawing alone would print over each other's spikes, and two lines of text in place would have the top one's spike through the bottom one.
- **How:** A name in the Text source, 6 mm tall: the layers, plate and G-code without a spike, with a sharpened one and with a straight one; half way up the wall; six copies; the spike moved left; undo; a design saved and loaded; 2 mm tall; two lines of text; off again; then a pen plotter.
- **Pass when:** With a spike: the print is 30 mm longer on the plate and in the G-code's first layer, the design's own size and trace are unchanged, and the box check counts it; the sharpened one's top layer stops at least 15 mm short of its first, the straight one's doesn't; at 50% up the wall exactly half the layers have it; no copy's footprint overlaps another; undo and a loaded design bring the spike back as it was; at 2 mm the ready list notes it's thin; two lines are two pieces that don't overlap, each with a spike; off gives the first G-code again; a plotter says not for this print; wrong settings are refused; no page errors.

#### A11

**The app follows settings.js, and survives a broken one** · `app/A11-settings.test.js`

- **Why:** settings.js is where chocolates, needles, the printer and the starting defaults are edited. The app must show what the file says, apply a chocolate's print speed and needle when it's picked, and E per mm from the needle, and keep working (on built-in values, with a clear message) if the file has a mistake.
- **How:** Opens the app and compares the needle and chocolate menus, the default chocolate and its G-code feed with settings.js; checks E per mm against choc OS's for the 0.84 mm needle and that it scales with the needle; picks each chocolate in turn and checks the feed, line colour and details line; then serves a settings.js with a syntax error, one with a bad chocolate entry, and one with fourteen starting defaults and a rule changed.
- **Pass when:** Menus match the file; each chocolate sets feed = print speed × 60, changes the preview colour and shows its details without the price (kept in settings.js for cost estimates later); with a broken file the app still traces, uses the built-in needles and says settings.js couldn't be read; a bad entry is skipped and named in the 3D tab; every changed default shows up on its control and the changed rule is followed; no other page errors.

#### A12

**One interface: every control on a step of the map, one level only** · `app/A12-one-interface.test.js`

- **Why:** There is one interface (Simple / Advanced was removed in October 2026; the step tabs in November 2026): the map of the steps shows one step's settings at a time, so every control has to be on some step, for a printer and for a pen plotter.
- **How:** Opens the leaf at desktop and phone widths: no level switch. Opens every step of the map in turn and notes which of the listed controls show: made for a printer (tracing, line, size, fit, the printer's, the plate's, the layers', fine-tuning, image prep) and for a pen plotter (paper, pens, fills, export, and the line's width and gap, which have no Material step there). Checks the File and View menus, the readout's connectors for a text, a warning showing, the Print step's two big views; on a phone, that no step's settings are wider than the panel.
- **Pass when:** No level switch; every listed control shows on some step, for a printer and for a pen plotter; Save and Open in the File menu, which closes when View opens and on Esc; a text's connectors counted in the readout, none for the leaf; warnings visible; the Print step offers Plate and 3D layers; no menus inside cards; on a phone nothing wider than the panel; no page errors.

#### A13

**One size slider: never below the smallest that fits, a new picture starts inside 40 × 40 mm, bigger prints traced finer** · `app/A13-size-slider.test.js`

- **Why:** The print size and the detail it can hold are tied together: the needle and gap set how close lines may run, so a small print loses fine detail and a bigger one keeps more. One slider makes that a single move. Its low end is the smallest size where the finished line (strands, stroke-end loops) keeps the spacing; a new picture starts inside 40 × 40 mm (nine to a box); the far end is the widest that fits on the plate. A bigger print is also traced from the image at a finer resolution, so it really gains detail.
- **How:** Opens the app (leaf sample, 18G needle + 0.5 mm gap) and waits for the size marks. Reads the marks and the opening size; drags the slider far up and checks the width, the working resolution and the spacing; types 5 mm and checks it lands on the smallest; clicks the plate mark, then the smallest; checks the hint and that there are no page errors. Repeats the first checks at phone width, where the mark labels must not run into each other (the marks take turns below and above the track).
- **Pass when:** Marks smallest < plate, left to right; opens at 40 mm on its longer side, as printed; the slider far up gives a print over 80 mm, traced finer than the base resolution, with no crossings or tight spots; typing 5 mm gives the smallest; clicking a mark gives its width; marks alternate below and above the track, labels in a row don't overlap and none sits on the slider, at both widths; no page errors.

#### A14

**Layers: a base and an infill on the 3D tab, walls as Design draws them; the G-code climbs** · `app/A14-layers.test.js` · slow

- **Why:** Fill helps a print stand up, so it lives with the layers on the 3D tab: a Base (filled layers at the bottom, 0 by default) and an Infill (inside the layers above, 0% by default: hollow). Each has a density (100% puts the rows a line width apart, touching), a pattern, and for Lines an angle and how many layers keep it before turning 90°. Design is the drawing alone, so its trace must not change, while the 3D tab and the G-code show the layers.
- **How:** Opens the app, sets the leaf to 60 mm, notes Design's term count, goes to the 3D tab: 0 base layers and one layer 0.3 mm tall. Sets 2 base layers and 6 above; reads the readouts and the preview; puts the layer slider on layer 2 and makes the print taller; exports G-code and reads its Z range; types a height of 10 mm, then undoes. Sets the base density to 50% and 0%, then Rings at 100%; sets the infill to 30% and reads the line of the layers above and the turning angles.
- **Pass when:** Design shows no base or infill controls and its term count doesn't change; 0 base layers and one 0.3 mm layer to start; 2 base layers are filled at 100%; 8 layers, 2.4 mm; the preview shows the filled base; the slider shows every layer again after the print changes; printing Z from 0.3 to 2.4 mm; 10 mm gives 31 layers above (9.9 mm) and undo goes back; 50% makes the base line under 0.85 × as long, 0% leaves it open; Rings fills at 100% and hides the angle; 30% infill puts over 1.3 × as much line in the layers above, and the infill turns 45, 45, 135, 135, 45°; no page errors.

#### A15

**2D tab: the pen line on the page, SVG for Saxi (and the DXF for choc OS on the 3D tab)** · `app/A15-pen-plotter.test.js` · slow

- **Why:** A pen plotter (the AxiDraw, run through Saxi) can lift and go over a line twice, so the 2D files should hold the traced drawing itself, not the version spread apart for a nozzle. Saxi plots the SVG at the size it says, so the page has to be the paper chosen, in mm, with the drawing where the preview shows it.
- **How:** Opens the app, sets the leaf to 60 mm and goes to the 2D tab. Measures how much of the pen line runs back over itself (points within 0.1 mm of a stretch of line at least 3 mm further along) against the same measure for the chocolate line. Picks US Letter portrait, exports the SVG and reads its page size and coordinates; exports the DXF for choc OS from the 3D tab. Then picks A5 with 70 mm margins and reads the warning; a 40 × 40 mm custom paper (smaller than the drawing) and reads what the view frames; then the printer plate as the paper.
- **Pass when:** The pen line goes back over itself where the leaf's veins are (over 5% of its points) and the chocolate line doesn't (under 1%); the SVG page is 215.9 × 279.4 mm with a matching viewBox, one path, every point inside the margins; the DXF downloads as a zip holding one closed curve; A5 with 70 mm margins warns that it's too big; on paper smaller than the drawing the view frames the whole drawing and the paper, in the canvas's shape; Printer plate gives the plate's size, named in the note; no page errors.

#### A16

**2D tab: shapes to click and fill, one pen per layer** · `app/A16-pen-fills.test.js` · slow

- **Why:** Fills on the 2D tab are picked by clicking areas on the page: the chosen pen fills the area, the same pen clears it, another pen takes it over. Each pen must end up in its own layer of the SVG so the pen can be changed between layers in Saxi, and every change must undo and save with the design like any other.
- **How:** Opens the app, makes it for a pen plotter, sets the leaf to 60 mm on the Line step, goes to the Plot step and clicks the blade with Pen 2. Adds Pen 3 and clicks the blade again, then again, then once more. Undoes and redoes the last click. Exports the SVG and reads its layers. Removes Pen 3 and reads what's left. Checks a click outside the leaf does nothing. Then sets Close gaps to 4.9 mm, counts the shapes, turns on Draw bridges and exports the SVG again, drags across the blade and undoes back. Finally loads a picture of an outlined light-red circle, light-blue square and white triangle, adds a blue pen and presses Colour from image.
- **Pass when:** Pen 2's click fills the blade (hatch strokes on the page); Pen 3 takes the area over (still one filled area); clicking it with Pen 3 again clears it, and once more fills it; a click outside the drawing changes nothing; undo goes back a step and redo forward; the SVG has 2 layers (drawing, Pen 3) with Pen 3's colour on the fill; the design state holds the fills; removing Pen 3 removes its fill; Close gaps splits the blade into at least 3 more shapes, the shapes are tinted, drawn bridges are a second path in pen 1's layer, undo opens the gaps again; dragging across the split blade fills 3 or more shapes and one undo takes it back; Colour from image gives a light-red circle the red pen and a light-blue square the blue pen and leaves a white triangle empty; the Design tab's readouts are untouched; no page errors.

#### A17

**3D models: load an STL, turn it, slice it on the 3D tab, set its height, export** · `app/A17-models.test.js` · slow

- **Why:** A 3D model is a source like an image: picked in Design, turned to the side it should print on, then sliced and fitted on the 3D tab, where its height is set and the G-code comes from. Undo has to cover turning it, and going back to an image has to trace the image again.
- **How:** Opens the app and picks 3D model (the sample skull cup loads). Loads an STL of two 5 mm posts 20 mm apart (30 × 10 × 10 mm) through the file box and slices it on the 3D tab; tips it sideways and goes back to the 3D tab; tries the infill at 100%, then hollow with 2 walls, then back; types a height of 15 mm; exports G-code and reads its Z range. Checks the 2D tab's note, undoes back past the turn, and goes back to Image.
- **Pass when:** The sample skull cup shows (26.0 × 38.8 × 30.6 mm: the Printables skull cup, its bottom 2% cut so it prints 30 mm) and the tracing controls are hidden; the posts load as 768 triangles, 30 × 10 × 10 mm; the 3D tab slices them (layers in the readout) with one line reaching both posts; tipped sideways they stand 30 mm tall and the Height field shows 30; the infill shows its density and pattern and at 100% makes more line than hollow; hollow with 2 walls more than 1; 15 mm makes 50 layers and the G-code tops out at 0.3 + 49 × 0.3 = 15 mm; the 2D tab points to Draw this view; undoing back past the turn stands the posts 10 mm tall again; Image traces the leaf again; no page errors. Cutting 1 mm off the bottom and 2 mm off the top leaves a 7 mm print (the Height box and the layers agree); the solid layers view shows a brightness spread over 20 of 255.

#### A18

**3D → 2D: Draw this view turns a model into a traced line drawing** · `app/A18-draw-view.test.js` · slow

- **Why:** A model's 2D life (the pen plotter, or a single chocolate line of it) goes through a line drawing of one view: Draw this view renders it (hidden lines removed) and hands it to the tracer like any picture. The model stays loaded so the view can be changed and drawn again.
- **How:** Picks 3D model (the sample skull cup), turns on the drawing preview and reads how much of the preview is drawn at folds over 60° and over 1°. Sets 20°, exports the drawing as SVG and reads it, then presses Draw this view, waits for the trace, goes to the 2D tab, then switches to 3D model and back to Image.
- **Pass when:** The drawing preview draws less at 60° than at 1°; Export SVG saves sample-skull-cup-view.svg at the vase's size in mm (plus a 5 mm margin each side) with its edge pieces joined into under half as many strokes; Draw this view switches to Image with the source named 'sample skull cup · drawing' and traces it (terms in the readout); the 2D tab places the pen line on the page; 3D model brings the vase back, and Image brings the drawing back; no page errors.

#### A20

**Races found in the October 2026 bug hunt stay fixed** · `app/A20-races.test.js` · slow

- **Why:** Each of these was a real bug found by an independent review. They only show when things overlap in time (switching quickly, cancelling), which ordinary tests don't do, and they leave the page showing or exporting something other than what you set.
- **How:** In one page: starts and cancels a background call 40 times (0–19 ms apart) and checks the next call each time; starts a term-count sweep and loads a new 300 × 900 image straight after; types text and switches to Image at once; on the 2D tab, loads a blank image.
- **Pass when:** No second call rejected; the committed trace is the new image's (its working size is 3 times taller than wide); the source stays the image, not the text; the 2D page has no drawing after the blank image; both tabs' notes are kept after a reload; no page errors.

#### A21

**Size card: the gap leaves the size alone, fit inside a box, the plate limit, and text's size and letter size linked** · `app/A21-size-card.test.js`

- **Why:** Size is its own card on the Trace tab. A drawing for the pen plotter can be bigger than the chocolate printer's plate, so the slider goes to 1 m unless Keep the size within the build plate is ticked on the 3D tab (per printer). Fit inside a box scales to the biggest size that fits a given width and height. For text the print size leads: changing the width or height changes the letter size, and the other way round.
- **How:** Opens the app (the leaf). Reads the slider's top; sets the gap to 0.2, 2 and back to 0.5 mm, reading the size each time; fits the leaf inside 50 × 50 mm; ticks Keep within the plate and types a 400 mm width; unticks it. Then switches to Text, doubles the width and reads the letter size, and fits the text inside a box 300 mm wide. (Text can't shrink below the smallest readable letter size, so the box is a big one.)
- **Pass when:** A smaller gap leaves the size as it is; a 2 mm gap grows it to the new smallest and says so, and going back to 0.5 mm keeps that size; the slider reaches 1000 mm without the limit and the plate's width with it; the box fit is at most 50 × 50 mm with one side at 50 (to 0.2 mm); with the limit a typed 400 mm stops at the plate's widest; text: doubling the width doubles the letter size (to 3%), and the 300 mm box gives a print at most 300 mm wide (to 2%), at least 285 mm; no page errors.

#### A22

**The big view: the 2D page and the 3D layers, played, and the layers turned** · `app/A22-big-view.test.js`

- **Why:** The 2D page (where fills are clicked) and the 3D layers are part of the big view, with tabs (Line, 2D page, Plate, 3D layers); each settings tab brings its view. Play drawing plays whichever view is showing: the circles drawing the line, the pen drawing the page and then the fills, or the needle stacking the layers. The layers can be turned by dragging.
- **How:** Opens the app (the leaf). Goes to the 2D tab and counts the inked pixels on the page; plays it at Fast and counts again partway and at the end. Goes to the 3D tab, waits for the layers and counts the drawn pixels; plays it partway and at the end. Drags across the layers and compares the picture; double-clicks and compares with the first.
- **Pass when:** Each tab brings its view (2D: 2D page, 3D: 3D layers, Trace: Line); partway through playing, the page and the layers show less than at the end (under 90%), and at the end as much as before (within 2%); dragging changes the layers' picture and a double-click brings the first one back; no page errors.

#### A23

**Zoom in every view, and One copy / Whole plate** · `app/A23-zoom-copies.test.js`

- **Why:** Every view of the big view zooms (the − / + / Fit buttons, pinch or Ctrl / ⌘ + scroll about the pointer) and keeps its own zoom. Clicks (the image tools, filling shapes on the 2D page) must still land where you point. The Plate and 3D layers views show either one copy, to work on the design, or the whole plate with every copy, to see how they fit.
- **How:** Opens the app (the leaf). Line view: + twice and reads the scale and where the image tools map the centre; Ctrl + scroll about a corner point; Fit; − until it stops, then Fit. 2D page: zooms in and checks a click at the centre maps to the same paper point as before. Sets 6 copies; 3D tab: compares the layers with One copy and Whole plate, adds a base layer and looks for its fill moves; reads the whole print's moves by kind and hides travel and purge; then the Plate view the same way.
- **Pass when:** + twice is 225% and the line view's scale grows 2.25×; the point under the centre and under the pointer stay put (to 1 px); Fit is back to 100%; each view keeps its own zoom; a click at the page's centre maps to the same mm point zoomed or not (to 0.05 mm, under a screen pixel); Whole plate shows the 6 copies and a different picture from One copy, in the layers and on the Plate; adding a base layer adds fill moves to the whole print and changes the picture; the whole print has walls, travel, the purge line and a wipe per copy, and hiding travel and purge changes the picture; with One copy only the walls and fill switches show; − zooms out to 25% and stops there, and Fit brings it back to 100%; no page errors.

#### A24

**One drop area for every input file** · `app/A24-drop-area.test.js`

- **Why:** The Art tab's Layers card starts with one drop area: click it to choose a file, or drop one there or anywhere on the page. An image is traced, an STL model is sliced and a saved design is opened, whichever source was showing.
- **How:** Opens the app empty. Clicks choose a file in the empty preview and waits for the file chooser. Drops an STL (two posts) on the page, then a PNG drawn in the page, then a text file, reading the source each time.
- **Pass when:** Choose a file opens the file chooser; the STL switches to the 3D model source; the PNG switches back to an image; the text file shows a message and leaves the image as it was; no page errors.

#### A25

**Print checks: help behind ⓘ, the cartridge warning, the ready list, the layer slider and the test print** · `app/A25-print-checks.test.js`

- **Why:** October 2026 simplification: explanations sit behind an ⓘ (readouts and warnings stay on the page); a cartridge can't be changed mid-print, so the 3D tab says when a plate needs more chocolate than one holds; a checklist above Export G-code says whether the print is ready; a slider shows the print up to a layer; and a test print steps one setting across numbered strips.
- **How:** Opens the app: counts ⓘ buttons and visible help paragraphs, opens one. 3D tab: reads the ready list; sets a 15 mm height and 30 copies (20 until v207: with no gap the leaf starts smaller) and reads the cartridge line and the list; clicks Export G-code, which still exports (only a red line holds it back). Sets 2 base layers, opens the layers view and moves the slider to 2. Opens Test print, exports it and reads the strips' layer heights from the G-code; Use it on strip 4.
- **Pass when:** At least 10 ⓘ and no help paragraph showing until one is opened; ready list starts all ✓; 30 copies × 15 mm: the cartridge line warns and names the copy to refill after, the list shows ⚠; the slider reads 2 of N and names the base; the test G-code has strips at 0.2–0.4 mm (first-layer Z 0.2, 0.25, 0.3, 0.35, 0.4); strip 4 sets the layer thickness to 0.35; no page errors.

#### A26

**Print safety: a model's height doesn't follow you back, bad Fine-tuning boxes never reach the G-code, a typo in settings.js can't break the menus** · `app/A26-print-safety.test.js`

- **Why:** Found in the October 2026 review (REVIEW.md): the Height box kept a model's 40 mm and the height-leads logic read it (133 layers); Z, lift and speed went from the boxes straight into the G-code; and a chocolate's costPer100g written as a string threw during start-up, so the chocolate menu stopped switching.
- **How:** Opens the app, loads the sample model, goes to the 3D tab, back to Image, changes the chocolate and reads the layer count. Empties First-layer Z and sets Lift to −3, reads the ready list, exports G-code and reads its first printing move and its travel height. Then opens the app with costPer100g: "2.50" in settings.js and switches chocolate.
- **Pass when:** After the model the drawing is still 1 layer; with Z empty the ready list warns and the G-code's first layer is at the layer thickness (0.3), never Z 0, with travel at least 0.5 mm above it; the quoted price is named in the 3D tab, switching chocolate still changes the speed, and there are no page errors.

#### A27

**The G-code the app downloads: start lines, flow, feeds, layers, one copy at a time, travel above finished copies** · `app/A27-gcode-contract.test.js`

- **Why:** The engine's G-code writer is tested on its own (E09, E28), but this is the file the printer actually gets: the 3D tab's settings, the layers, the copies and the printer profile together. Found missing in the October 2026 review (REVIEW.md).
- **How:** Opens the app, goes to the 3D tab, sets 2 copies, 2 base layers and a height of 1.5 mm, exports G-code through the button and reads the whole file back move by move (lib/gcode.js). Compares it with the app's own numbers: E per mm (#gE), speed (#gFeed), first-layer Z (#gZ), lift (#gLift), the seconds per layer, the plate and the layer count.
- **Pass when:** The file is named design_needle_copies (e.g. leaf_084_2x-gcode.zip). Printer start lines with the purge line come first, then mm / absolute XYZ / absolute E; two copies, each with its layers 1 … N in order (N = the app's laps), one unretract before its first layer and one wipe or retract at its end, no travel inside a copy; every full layer pushes E per mm within 1% of #gE (the first and last wall laps ease in and out, 40–60%); every printing feed between the printer's slowest and #gFeed, and each layer at least the seconds per layer unless already at the slowest; first layer at #gZ, top at the height; every travel at least #gLift above everything printed so far; all printing on the plate; the end lines after a final lift; no page errors.

#### A28

**Support on the 3D tab: overhangs flagged, a skirt or a wall chosen, the step set in Fine-tuning** · `app/A28-support.test.js`

- **Why:** October 2026: supports are the print's own wall widened from the plate up (one continuous line can't print a separate one). The ready list has to say when a model needs one.
- **How:** Loads a mushroom (a 4 mm stem under a 14 mm cap) and opens the 3D tab with Support off: reads the ready list and the Overhang box's auto value. Picks Flared skirt, then Thin wall: reads the ready list and the line's length. Then Support off with Overhang per layer 2 mm.
- **Pass when:** Off: the ready list warns of an overhang over 1 mm at the cap and the box shows its default 0.28 (a third of the 0.84 mm line); each support: the ready list names it and the warning is gone, both lines are longer than with none; 2 mm a layer: no overhang warning; no page errors.

#### A29

**A text of several lines prints a piece for each line, all on one plate, in one G-code file** · `app/A29-text-pieces.test.js`

- **Why:** A list of names (or any text of several lines) should come off the printer as separate pieces: one continuous line each, with no strand of chocolate from one line to the next. From the Suggestion box (18 October 2026). The Trace and 2D tabs keep the text as one drawing; the 3D tab's Plate card decides how it prints (Lines of text: a piece for each line, or one piece with the lines joined).
- **How:** Opens the app, picks Text and types three names on three lines, notes the Trace tab's line, goes to the 3D tab and waits for the pieces. Reads the Plate card (in place to start with), picks A piece for each line, packed, and reads the placements and the ready list; exports G-code and reads it back move by move (lib/gcode.js). Sets 2 copies of each line and reads the plate again; picks the second piece for One copy; then switches Lines of text to One piece.
- **Pass when:** The Plate card offers Lines of text with A piece for each line chosen; three pieces named after the lines, each traced on its own (no connector between lines), different widths; all three on the plate, none overlapping; the G-code has three copies, each one continuous line (no travel inside) printed inside its own footprint; the Trace tab's line is unchanged; 2 copies of each line gives six pieces; One copy shows the piece picked; One piece goes back to one copy of the joined text; no page errors.

#### A31

**The Art tab: one input at a time, traced, or plotted as drawn** · `app/A31-art-tab.test.js`

- **Why:** Everything comes in through the Art tab's Input switch, one thing at a time: a picture, the text, a geometric pattern or a 3D model. Each keeps its settings while another is in use. The Trace tab traces the one in use; the 2D tab can plot a pattern or the text exactly as drawn, without tracing.
- **How:** Opens the app (the Art tab, the sample leaf as the picture); picks Pattern (a Labyrinth), changes it to Waves and shuffles it; types a width of 40 mm, changes the rows, fits the needle; picks the Vibrating spiral (drawn from a picture) and the face sample in the Pattern card; picks Picture and Pattern again; picks the Spirograph with Allow overlaps on, turns its second wheel on and off, sets a 60-tooth wheel, then turns Allow overlaps off, then back to Waves; picks Text and 3D model; makes it for a pen plotter, as drawn, and exports the SVG; checks As drawn is off for a picture; back to a printer; undoes a switch; saves the design and opens it again.
- **Pass when:** The app opens on the Art tab with the picture in use; the Labyrinth traces as 1 part, a closed loop with no connectors, no smaller than the smallest mark; Waves as 1 part, an open line; Shuffle re-traces; a typed width is the print's and stays through a change of rows, with a warning when the lines come closer than the spacing, and Fit the needle puts the closest lines at the spacing (up to 5% over); the Vibrating spiral traces as 1 part from the face sample (not the leaf, a line drawing), and a picture chosen there keeps the pattern in use; back on Picture that picture returns, and back on Pattern the Waves; the Spirograph shows its second wheel's settings only with one, is followed exactly as 1 part, keeps its crossings with Allow overlaps and none without, and Waves come back with their rows as left; Text and 3D model take over the trace; the Plot step shows the pattern as drawn, its SVG one Inkscape layer; As drawn is off for a picture, which gets separate strokes; undo returns to the previous input; a saved design reopens on the pattern with the leaf still kept; no page errors.

#### A32

**Image prep and plotting: grey levels, the background tapped, a picture turned, and art made for plotting** · `app/A32-prep-levels-plotting.test.js`

- **Why:** The Image prep card can reduce a picture to a few flat greys and trace the edges of the ones you pick, and remove the background from a point you tap; the Picture card turns and straightens the picture. The Art tab's Made for switch sets whether art is for printing (one line at the needle's spacing) or plotting (much finer patterns, plotted as drawn, traced only when asked).
- **How:** Opens the app; picks the still-life sample; on the Trace tab sets 5 grey levels, then sets the second grey to Skip; taps the background with the tool; turns the picture right on the Art tab; picks Pattern and makes it for a pen plotter, picks Wave rows (from a picture) and sets 200 rows; goes on to the Plot step (as drawn); exports the SVG; picks One continuous line; picks the Spirograph for printing; saves the design and opens it again.
- **Pass when:** Grey levels make the trace follow the greys' edges (the line changes) and the Grey levels card lists 5 greys; Skip changes the line again; the tap sets the background point and some tolerance; the turned picture is as tall as it was wide; for a pen plotter Wave rows go to 200 rows (printing stops at 120) and start as drawn, nothing traced; the 2D page shows the rows; its SVG is named after it; One continuous line traces them, filling the page with lines pen 1 + the gap apart; a Spirograph for printing turns Allow overlaps on and says so; the reopened design keeps 5 greys, the skipped grey and made for a pen plotter; no page errors.

#### A33

**The workflow: made for a printer or a pen plotter, Art → Line → Print or Plot, one switch for the line** · `app/A33-workflow.test.js`

- **Why:** What the art is made for comes first (a printer or a pen plotter, at the top) and decides the last step: Art → Line → Print, or Art → Line → Plot. The Line step has the one switch for how the art becomes lines: One continuous line (the Fourier trace, the only one a printer can make), Separate strokes (traced, the pen lifting between them) ; Trace off (the switch under the preview) leaves the art as drawn (a pattern's or text's own lines, nothing traced). The preview follows the step.
- **How:** Opens the app (a printer, the leaf); checks the steps, the line switch and the preview's tabs on Art, Line and Print; makes it for a pen plotter; checks the Plot step replaces Print, the leaf becomes separate strokes, the page plots them and the SVG has a path per stroke; picks a pattern (Trace off: as drawn, nothing traced), then turns Trace on with One continuous line (traced); follows Next from Art to Line to Plot; goes back to a printer.
- **Pass when:** For a printer: steps Art, Line, Print (no Plot), no line choices (the Line card hidden: a printer makes one continuous line), no preview tabs on Art or Line, Plate and 3D layers on Print. For a pen plotter: Plot replaces Print; the leaf is separate strokes (more than 5, the readout counts the pen lifts) shown on the line view and plotted on the page, its SVG a path per stroke; a picture starts traced (Trace on); a pattern starts with Trace off, as drawn with the page as its preview and isn't traced; One continuous line traces it (1 part); Next goes Art → Line → Plot; back to a printer, One continuous line and the Print step; no page errors.

#### A34

**Touch and scrolling: number steppers, the preview in view; fills per grey** · `app/A34-touch-fills.test.js`

- **Why:** On touch screens a number is easier to nudge than to type, so every number box has − and + (finger-sized on touch screens). The preview stays in view while the settings scroll: the picture fills the screen and the settings are a panel beside it that scrolls on its own (the tool palette, v148); closing the panel gives the picture its room. Making it for a pen plotter, grey levels can be filled (Fill, or Both with their edges traced), each with its own pen.
- **How:** Opens the app on a laptop-sized window; opens every step on Print and checks every number box has its buttons; presses + on Copies (Print step) and holds − on the margin; scrolls the settings and checks the preview stays put; Then an iPad-sized window: the Line panel scrolled, then closed. Then fills per grey: a pen plotter, the still-life sample, 5 greys, the darkest two Both and Fill; the page and the SVG.
- **Pass when:** Every number box on the Print step has − and +; + makes Copies 2 and the plate shows two copies; holding − on the margin steps it down more than once and never below its minimum; after scrolling 600 px the preview's top hasn't moved; on an iPad the Line panel scrolls without moving the preview, and closing it widens the preview by more than 300 px while Line stays the tool in use; the two filled greys plot as their own layers (3 in the SVG: strokes and two fills); no page errors.

#### A35

**A clean start: the app opens empty, and every example is one tap away** · `app/A35-clean-start.test.js`

- **Why:** The app opens on a clean workspace: nothing traced, the preview saying how to start (drop, paste or choose a file) with the examples — pictures, patterns, lettering, a 3D model and a vase — as chips there and in the Input card. settings.js can still name a sample to start on (defaults.sample), and the page's address can (?example=leaf).
- **How:** Opens the app with no example; checks the empty preview, its chips and the readout; visits the Line and Print steps; taps each example in the Input card and checks the input it makes; taps the Wave portrait then the Leaf.
- **Pass when:** Empty at the start: the empty preview showing with all fourteen examples, the readout saying nothing yet, nothing traced on Line and Print; each example becomes its input (five pictures, three patterns, the text, the theobromine molecule, the skull cup, the wavy vase and the letter morph made in the app, the badge) and the preview is no longer empty; after the Wave portrait the Leaf is the Picture in use; no page errors.

#### A36

**Take a picture: the live camera finds the page, its corners can be dragged, and the photo becomes a clean picture** · `app/A36-camera.test.js`

- **Why:** On an iPad or phone the quickest way in is a photo of a drawing (v110): a live camera in the preview (full screen on a phone) outlines the page it finds, the photo taken has its four corners to drag, and Use it straightens and cleans it into the picture to trace. The Photo card cleans it again as a drawing, printed art, an object or as taken; Clean up as a photo does the same to an image chosen. Without a live camera the device's own camera or photos open instead.
- **How:** Opens the app empty with a fake camera: a 800 × 600 photo of a page at an angle on a table, with a shadow. Taps Take a picture on the empty preview, waits for the outline, takes it, drags a corner and back, and uses it. Then on the Photo card picks Printed and As taken, opens Page corners and cancels. Then the leaf example, Clean up as a photo: checks each corner can be grabbed and drags one from beside it; Use it. Last, a camera that refuses: Take a picture opens the file chooser, and the photo given goes to the corners.
- **Pass when:** The live view says the page is found and outlines it; taken, the corners are within 6 px of the page's (on the 800 × 600 photo); a dragged corner moves by the distance dragged (within 3 px) and back; Use it closes the camera and stops its stream, and the picture is the page's shape (within 6%) with a photo label and a trace; Printed cleans it again (a new picture, Printed's settings) and As taken turns the cleaning sliders off; Page corners opens the corners and Cancel leaves the picture as it was; the leaf cleaned as a photo finds no page (it fills the frame), so the whole picture is used, and its four corners (on the photo's edges) are all grabbable, clear of the message and buttons, and a press near a corner (not on it) drags it without it jumping; the refused camera opens the file chooser, and its photo's page is found; no page errors.

#### A37

**The Trace switch: tracing on and off from under the preview, on every step** · `app/A37-trace-switch.test.js`

- **Why:** Turning tracing on and off is one switch under the preview (v112), on every step. On, the art becomes the line the Line step picks (one continuous line, or separate strokes on a plotter). Off, the art is left as it is: a pattern or text plots as its exact lines (what was the Line card's As drawn), a picture shows as the picture, and nothing re-traces while the art is adjusted. Printing, or plotting a picture, needs the line, so those steps say to turn Trace on.
- **How:** Opens the app on the leaf (a printer); turns Trace off; checks the line view shows the picture and nothing is traced; goes to Print; turns Trace on with the Print step's button. Saves a design with Trace off and opens it again, then opens an older design saved As drawn. Then a pen plotter: picks the labyrinth, checks it starts with Trace off (as drawn), turns Trace on. Last, the vase (a 3D model).
- **Pass when:** The switch is under the preview on Art, Line and Print; Trace off: the line mode is the picture as it is, the chip says Trace off, the trace isn't run (the traced line from before is kept, not redone), the Line card says Trace is off; Print says to turn Trace on, and its button does (the line traced again, the notice gone); a design saved with Trace off opens with it off, and an older one saved As drawn too; on the plotter the labyrinth starts with Trace off (as drawn, the page), and Trace on traces it into strokes; the 3D model's switch is on and can't be turned off; no page errors.

#### A38

**The layout: picture prep on the Art step, the tools on Line, the preview inside the window** · `app/A38-layout.test.js`

- **Why:** What changes the picture (Image prep, Grey levels) is on the Art step with the Picture card (v113), so the Line step is only how it's traced; the trace's tools belong to the Line step; on a laptop the preview takes the room and stays inside the window; notices can be put away (v115). Since the map of the steps (v140) each of these is a step on the map.
- **How:** Opens the leaf (a printer) at a laptop and an iPad size: reads the cards on Art, on Grey levels and on Line; checks the tools show on Line and not on Art, and the Photo box is inside the Picture card. On a 1512 × 900 laptop: the preview's width and bottom; closes a notice and reloads; the play speed's place; the printer's Line step. Opens empty: what the preview and the Input card offer.
- **Pass when:** Art: Input, Picture and Image prep; Grey levels: its own card; Line: neither; the tools on Line, not on Art; the Photo box inside the Picture card; on a 1512 × 900 laptop the preview at least 1000 px wide and inside the window; a closed notice stays closed after a reload; the play speed in the View menu; a printer's Line step has no Line card; empty: choose a file in the preview, Examples on the map, no drop zone in the Input card; no page errors.

#### A39

**Cut out the object: a box dragged round it on the preview, Keep and Remove strokes, and only the object traced** · `app/A39-cutout.test.js`

- **Why:** The floor an object stands on is hard to remove by colour (v114): Select the object (Image prep) lets you drag a box round it, and what's in the box that looks like what's around it is removed (UNB.cutout); Keep and Remove strokes fix the rest. Everything but the object is white before Grey levels and the trace.
- **How:** Opens the app empty and puts in a 960 × 720 photo of a vase on a wooden floor in front of a wall. Taps Select the object, drags a box round the vase, then paints a Remove stroke and undoes it; Done. Checks the picture that's traced. Saves the design, removes the cut-out, opens the design again. Last, picks the leaf example.
- **Pass when:** The box: the readout says how much of the box is kept (20–60%), Image prep says cut out, the traced picture is white on the floor and the wall beside the vase and not on the vase; a Remove stroke adds a stroke and works the mask out again, Undo takes it away; Done leaves the tool with the line traced; the design file brings the cut-out back (its box, and a mask worked out again); a new picture has no cut-out; no page errors.

#### A40

**The Molecule input: a name or SMILES drawn as a skeletal formula, traced or plotted as drawn** · `app/A40-molecule.test.js`

- **Why:** A chemist's input (v116): a structure as a skeletal formula, exact lines like text and patterns (engine UNB.molecule). Its examples come laid out; a typed SMILES is laid out by RDKit (loaded when first needed), a name is looked up on PubChem first.
- **How:** Opens the app empty with RDKit served from the test kit and PubChem answered here. Taps the Theobromine example and goes to the Print step (its pieces, the G-code, One piece); types a SMILES (paracetamol); types the name caffeine; types a name PubChem doesn't know. Makes it for a pen plotter and exports the SVG. Saves the design, picks the leaf, opens the design again.
- **Pass when:** Theobromine: the Molecule input in use, 13 atoms, traced into one line (the readout counts terms); on the Print step it prints in 7 pieces, the bonds and then each label, all placed together, its G-code exports, and Molecule: One piece turns the pieces off; the SMILES: 11 atoms and 11 bonds; caffeine by name: 14 atoms, its SMILES shown; the unknown name: said PubChem doesn't know it, the molecule in use unchanged; for a pen plotter: Trace off (as drawn) and the SVG has a stroke for every stroke of the drawing; the design file brings the molecule back; no page errors.

#### A41

**The structure editor: atoms, bonds, rings, elements and charges by tap and drag, Undo, Clean up, Use it** · `app/A41-structure-editor.test.js`

- **Why:** A chemist draws structures that aren't in a database (v117): Draw or edit… on the Molecule card opens an editor on the preview, touch first. The geometry and chemistry are the engine's (E40); this checks the gestures reach them.
- **How:** Opens the Molecule input, then Draw or edit… (empty). Taps a space (a carbon), drags from it (a bond), taps the new atom (grows the chain), picks O and taps the end (ethanol); taps the first bond twice (double, triple) and once more (single); picks + and taps the O; erases and undoes; puts a benzene on a space; Clean up (RDKit from the test kit); Use it. Then opens Theobromine's structure and cancels.
- **Pass when:** Ethanol: C3 C2 O1 with two bonds; the bond cycles 2, 3, 1; + makes the O O2+ (its hydrogens follow the charge); Erase takes an atom and Undo brings it back; a benzene adds 6 atoms with bonds 212121; Clean up says Tidied with a SMILES; Use it: the Molecule input in use with that structure (its atoms), traced; Cancel on Theobromine leaves it as it was; no page errors.

#### A42

**Colour levels: a picture as flat colours, each block traced or filled with a pen of its own colour** · `app/A42-colour-levels.test.js`

- **Why:** Levels (Art step) can find flat colours instead of greys (v120, UNB.colourLevels): colours that are equally bright stay apart, and a filled block's pen starts with its own colour, so a plotter draws it in colour.
- **How:** Opens the app with a photo of a teal vase on a wooden floor in front of a wall, makes it for a pen plotter, sets 4 levels and picks Colours. Sets the vase's level to Fill, then exports the SVG. Saves the design, picks Greys, opens the design again.
- **Pass when:** Colours: the card says 4 colours, the swatches are colours (not greys), one of the blocks is the vase's teal (blue and green well over red); the vase's level filled: its pen is that teal, the SVG has a layer drawn in it; the design file brings Colours back; no page errors.

#### A43

**Filled levels on a printer: a block set to Fill prints solid inside its traced outline** · `app/A43-printer-level-fills.test.js`

- **Why:** On a printer a level set to Fill (v121) has its outline traced and its inside printed solid, as part of the one continuous line: the layers' infill is given a mask of the level's blocks (UNB.infill areaMask), so only those areas fill.
- **How:** Opens the still life (a printer), sets 4 levels and the darkest to Fill; looks at its row, the note, the layer line, the Print step's layers and the G-code. Then makes it for a pen plotter and back.
- **Pass when:** Printer rows offer Trace, Fill and Skip (no Both) and no pen settings; Fill sets the mode to Both (outline and inside), the note says it prints solid on the Print step; the wall layer's line fills at least one area and is longer than the traced line, and fewer areas than with every area filled; the G-code exports; for a pen plotter the row has the pen settings; no page errors.

#### A44

**The picture's turn and photo through undo, Clean up as a photo, corners, the cut-out kept, the camera opened twice** · `app/A44-picture-camera-fixes.test.js`

- **Why:** Undo kept only the picture's canvas, not its turn, the picture as loaded or its photo. Every picture handed to the trace was a new source, so the cut-out was forgotten, and a restored cut-out's mask, worked out again, made a new undo step that cut off Redo. The camera's start and Switch camera could overlap.
- **How:** The leaf example: turn right, change Sensitivity, Undo, then Unturn. Turn right again, Clean up as a photo: corners nearly together, then a bow-tie, Use it. Printed, Undo, Redo. Object, a box round the leaf, Light 30. Text and back to Picture, Undo twice. Two quick Remove strokes while watching the busy chip. Last, a fake slow camera: Take a picture, Switch camera at once, Cancel.
- **Pass when:** After Undo the picture is still 90° turned (the card says so) with its original, and Unturn turns it back; Clean up as a photo starts from the turned picture; corners nearly together are refused (the camera stays open, a message); a bow-tie is untangled; Undo after Printed keeps the Photo card (Drawing), Redo brings Printed; the cut-out stays through the Light change and Text and back; undoing back to it leaves Redo on and the steps as they were; the busy chip is on all the while the cut-out works; after Cancel no camera is live; no page errors.

#### A45

**Molecules (October 2026 review): the Plate card's Molecule saved and undoable, the editor's Undo, redo and turning, the card after an undo, the plate hint** · `app/A45-molecule-review.test.js`

- **Why:** Found in the October 2026 review (scratchpad hunt, area B).
- **How:** Theobromine: Molecule set to One piece, undone and redone; Caffeine picked and undone. The editor on Theobromine: an O made S, Clean up, Undo twice, Use it; then Erase, Undo and Ctrl+Shift+Z; turned from landscape to portrait on a phone; a carbon with five bonds and Clean up. The plate hint worked out for one label piece and for two label pieces without bonds.
- **Pass when:** molPieces is a design setting, Undo brings back One piece (the start since v126) and Redo Bonds and labels apart; after Caffeine is undone the card shows theobromine; after the editor's Undo past Clean up no SMILES is kept, and Use it doesn't save the tidied one; Ctrl+Shift+Z redoes the erase; every atom on screen after turning; Clean up names the C with 5 bonds; the hints: 1 piece (1 piece: the label) fits … The label prints as one line, and … the labels … Each label prints as its own piece; no page errors.

#### A46

**Level fixes: levels only for a picture, an edge block filled, pens and modes kept apart, the advice and names** · `app/A46-level-fixes.test.js`

- **Why:** Levels are a picture's (the card is hidden for the rest), but the prep applied them to molecules and patterns too; a filled block on the edge had an open outline; a fill edit saved every level's whole spec, colours worked out from the picture included; a printer tap saved its own view of the modes (Fill as Both).
- **How:** Still life with 4 levels, then the theobromine example; a picture with a dark band along the bottom edge on a printer, 3 levels, the darkest on Fill, 100 mm wide; every level on Skip; a pen plotter: grey 2 on Fill, a printer tap on grey 3's Skip, back; grey 1 on Fill and its spacing edited, then Colours.
- **Pass when:** The molecule's prep has no levels and its trace is under 0.2 mm error; the printer fills at least 2 areas (the disc and the band); every level on Skip says so; the plotter's grey 2 is still Fill and grey 1 still Trace after the printer tap; after the spacing edit only the spacing is saved, and in Colours the pen is the level's colour and the controls are named Colour 1; no page errors.

#### A47

**Workflow and state: Trace off on a printer, the output switched by undo, the Next bar's messages, a model start, opened designs, the phone bar** · `app/A47-workflow-state.test.js`

- **Why:** Area D of the v123 bug hunt (scratchpad/hunt/d/REPORT.md, items 1–5 and 8–10).
- **How:** Lettering, printer, Trace off, text changed, Print: the ready list and the Next bar's Export G-code. Leaf for the plotter, Plot step, Undo. Vase, then A pen plotter. ?example=vase: history and Save design. Lettering as drawn saved and reopened in a fresh page. Labyrinth as drawn from the empty app: saved file name. Leaf for the plotter, Trace off, Export SVG. A design with an unknown art kind and one with outW null. A phone (390 × 844): the preview bar, the 3D layers view
- **Pass when:** No G-code with Trace off (a red Trace is off line, and the Export card says so); after Undo the Print step shows (view choc); no page errors; a model start has a history entry and saves; the reopened design's readout isn't Nothing yet; the pattern's file is labyrinth….json; the SVG message says to turn Trace on; a bad file leaves the art and size as they were; the phone's View button inside the screen, One copy / Whole plate clear of the Layer slider, Bigger clear of the What's shown row

#### A48

**Tuning a chocolate: the Flow in Fine-tuning, and test prints of the flow and the first layer's Z** · `app/A48-flow-and-first-z.test.js`

- **Why:** Prints fail on the settings first: a thin or broken line (too little chocolate) and a first layer that won't stick (the needle too high). v124 adds the Flow (%) to Fine-tuning and a First layer Z test print, and a Flow strip's Use it now sets the Flow (it used to say to set it on the printer).
- **How:** Opens the leaf example for a printer. Sets Flow 110% and reads E per mm. Makes a Flow test (80–120%) and a First layer Z test (0.2–0.4 mm) through the app's own plan, reads each strip's flow factor and its first layer's height, and uses strip 4 of each. Then undoes once.
- **Pass when:** E per mm at 110% is 1.1× the 100% value; with the Flow at 110%, the Flow strips push 80, 90, 100, 110, 120% of the worked-out amount; the First layer Z strips' first layers sit at 0.2, 0.25, 0.3, 0.35, 0.4 mm above the plate (the export's first-layer Z plus each strip's offset) and every strip's layers stay one layer thickness apart; Use it sets Flow 110 and First layer Z 0.35; Undo takes the First layer Z back; no page errors.

#### A49

**Test matrix: the skull cup as nine copies, each with its own speed, flow and layer thickness (L9), scored for the best levels** · `app/A49-test-matrix.test.js`

- **Why:** Settings are where prints fail (v124): a Taguchi L9 tests three settings at three levels in nine prints. The sample is a low-poly skull cup (Printables, CC BY-NC 4.0) at 30 mm, a harder shape than a plain vase.
- **How:** Opens ?example=vase (the skull now), goes to Print, sets levels 15/20/25 mm/s, 90/100/110%, 0.25/0.3/0.35 mm, and builds the matrix plan. Reads each copy's comb, first layer, layers, feed and flow. Exports the G-code and reads its head. Scores the nine copies so that 25 mm/s, 110% and 0.25 mm come out best, and uses the best levels.
- **Pass when:** The sample is the skull cup, 30 mm tall; nine combs with 1 to 9 teeth; each copy's first layer at its own layer thickness and its layers that far apart (30 mm ÷ the height, ±2 layers); its feed its speed; its flow (e against the export's) its layer thickness × flow ÷ the Print step's; nine copies inside the plate; the G-code names the nine copies; the best levels shown and put into Fine-tuning (25 mm/s, 110%, 0.25 mm); the levels and scores saved with the design; no page errors.

#### A50

**A molecule on the Print step: its labels printed by their bonds, One copy showing them, and the structure turned** · `app/A50-molecule-print.test.js`

- **Why:** Nicolaas (30 October 2026): drawn molecules lost their letters on the Print step. Every label piece was placed from its own corner, so all of them printed on top of each other at the molecule's corner. He also asked to turn structures so they read well, and for an aldehyde's H to be drawn.
- **How:** Opens theobromine, goes through the structure editor's Use it, then Print. Reads every piece's line on the plate against the bonds' box, and how far apart the labels are. Turns the structure −30° and reads it saved and undone. Opens vanillin and counts its labels.
- **Pass when:** 7 pieces; the labels spread over at least half the bonds' width and depth and no two labels at the same place; the 3D view's One copy says it shows the whole molecule; Turn −30° gives a −30° structure, saved with the design, and Undo takes it back to 0°; vanillin has 4 labels (the aldehyde's O and H, the ether's O, OH); no page errors.

#### A51

**Spirograph: more wheels from the Pattern card, a centre path drawn on its pad, and the frame** · `app/A51-spirograph-path.test.js`

- **Why:** v127: the Spirograph's centre can follow a path drawn by hand (Draw the path… opens a pad over the preview), with up to six wheels and an optional crop.
- **How:** Opens the Spirograph example (plotted as drawn), sets Wheels to 3, opens the pad, drags a wave across it, and uses it; reads the pattern; turns on Crop; undoes; then Clear.
- **Pass when:** The settings show in groups, Ring, Wheel 1 to 3, Figure and Frame, at 3 wheels; 3 wheels in the pattern; the pad opens over the preview and shows the drag's points; Use it puts the path in the pattern (over 20 points) and the line opens; the design keeps it; Frame Crop shows its width and height; Undo takes the crop back but keeps the path; Clear removes the path and closes the line again; no page errors.

#### A52

**Font picker: fonts that can write the text, style filter, Cyrillic and accents** · `app/A52-font-filters.test.js` · slow

- **Why:** Most fonts only have the basic Latin letters, so Cyrillic or accented text (ё, ü, é) would print as “?”. The font list sets apart and greys the fonts missing a letter of the typed text, says which letters, and the Style buttons narrow the list, while every font stays pickable for saved designs and presets.
- **How:** Types Cyrillic with Sans picked, reads the menu and the hint, picks Pebble and Bad Script and traces each, tries the Script style, then traces accented Latin.
- **Pass when:** With Cyrillic, Sans warns and names the missing letters, the Latin-only fonts sit greyed under “Missing letters” while Pebble, Bad Script and Chocolate stay enabled; both trace the Cyrillic with zero crossings; Script puts the script fonts that can write it (Bad Script, Chocolate) at the top and the rest under “Other styles”; accented Latin in Pebble traces with no warning; no page errors.

#### A53

**Text card: lettering toggles for a printer (join letters, close near-misses, i and j dots, measured smallest height)** · `app/A53-lettering-toggles.test.js` · slow

- **Why:** Joined letters, closed near-misses and dotless i and j make chocolate lettering cleaner, and the measured smallest height keeps holes from filling in; but on a pen plotter the pen lifts between strokes, so its letters must stay as the font draws them. Each toggle has to change the traced line, and say what it did.
- **How:** Types "Choco jelly" in Sans for a printer: traces with every toggle off, then joining on, then leaving out i and j dots, reading the connectors and the hint; asks for 3 mm letters with the measured height on and off; switches to A pen plotter and checks the toggles are hidden and the text traces as with them off.
- **Pass when:** The toggles show for a printer; joining cuts the connectors by at least half and the hint counts the joins; leaving out dots drops connectors further with the j and says so; the measured smallest height names the letter that sets it and differs from the fixed rule; for a pen plotter the toggles are hidden and the connectors match all-off; no page errors.

#### A54

**A text's lines printed in place: a piece for each line, keeping the layout as typed** · `app/A54-text-lines-in-place.test.js` · slow

- **Why:** Printing each line of a text as its own piece keeps strands of chocolate from running between the lines (A29); packing the pieces to save room suits a set of name labels but scrambles a message ("Ты и красавица, / и Зверева, / …" came out with line 2 beside line 1). In place, the lines keep their layout as typed: one under the other, centred as the Text card says, with the needle lifted between them. Raised 2 November 2026.
- **How:** Types a four-line message, reads the Line step's corner label, goes to the 3D tab with the default Lines of text, reads the placements and the plate hint, exports the G-code and checks each piece prints inside its footprint, then sets 2 copies.
- **Pass when:** On the Line step the connectors from one line to the next are marked as lifts ("lines print apart"), not counted; one piece counts them again. In place is the default; four pieces, one per line, each placed below the one before it with the lines' centres within 1 mm of each other (centred text), none overlapping and all on the plate; the hint says in its place; the G-code has four pieces, each one continuous line inside its footprint; 2 copies make two whole messages (8 pieces in two sets) and Copies isn't per line; no page errors.

#### A55

**Layers card: Height's − and + move a whole layer** · `app/A55-height-buttons.test.js`

- **Why:** The height snaps to whole layers (layers × layer thickness), but its buttons stepped 0.05 mm: + went 0.3 → 0.35, which snapped straight back to 0.3, so pressing + did nothing (found 3 November 2026). The buttons now step one layer, and − stops at the base (or one layer).
- **How:** Opens the Print step with the sample, presses Height's + three times and − once, reading the height and the layer count; then sets 2 base layers and reads the box's lowest value.
- **Pass when:** + goes 0.3 → 0.6 → 0.9 → 1.2 mm (1 → 4 layers), − back to 0.9; with 0.125 mm layers every press moves exactly a layer (the box once showed 0.38 for 0.375, and the next step landed on the same layer); with 2 base layers the lowest height is 0.6 mm; no page errors.

#### A56

**The print's name: typed at the top, it names every file saved or exported, and is saved with the design** · `app/A56-print-name.test.js` · slow

- **Why:** A print needs a name of its own, and the files it makes should carry it (asked 4 November 2026). The box at the top of the page is on every step. Left empty, files are named after the design's text, pattern or picture, as before, and the box shows that name in grey. File names keep to letters, numbers and dashes for printer screens and USB sticks, so Cyrillic and Greek are spelled in Latin letters (ты → ty) instead of being dropped.
- **How:** Types a Cyrillic text, reads the name box's grey name and exports G-code; types "Card for Anna" and exports G-code and saves the design, reading both names and the G-code's first lines; then opens the saved design again in a fresh page.
- **Pass when:** Empty: the grey name and the G-code are named ty-i-krasavitsa (…_084_1x-gcode.zip); named: card-for-anna_084_1x-gcode.zip, the G-code says "; name: Card for Anna", the design saves as card-for-anna.unbroken.json; opened again, the box says Card for Anna; no page errors.

#### A57

**Opening a design: settings it was saved without come back as they were then, and the Text card follows it** · `app/A57-design-reopen.test.js` · slow

- **Why:** A design file holds the settings the app had when it was saved. A setting added later (the lettering switches in v131, the print's name in v136) used to stay as it was on screen, so an older lettering design opened with its letters joined and dots dropped, and under the last print's name. Found in the bug hunt of 4 November 2026, with the font list and the printer-only switches not following a design opened, and Custom… staying in the needle menu.
- **How:** Saves a text design, removes the newer settings from the file as an older version would have saved it, types a name and turns the switches on, then opens the file; opens a pen-plotter design and a Cyrillic one; picks Custom… and opens a design.
- **Pass when:** The older design opens with the lettering switches off and no name; a pen-plotter design hides the printer switches; a Cyrillic design in Sans warns and sets the Latin-only fonts apart; after Custom…, an opened design's needle shows; no page errors.

#### A58

**Lettering for a printer reads: every letter stroke a pair of strands, connectors along the baseline** · `app/A58-readable-lettering.test.js` · slow

- **Why:** Traced text often didn't read (6 November 2026). The tracer drew some strokes only once, up one l, across the top and down the next, and two single strands a pair's width apart read as one letter: “Hello” printed as “Helo”. Connectors ran between the nearest points of two words, often at a letter's top or middle, closing an r into an a or putting a bar across a y. Seven fonts that printed hard to read were removed in v138 (Elfin, Nixish, Tech, Allure, Readability, Readability Italic, Osmotron).
- **How:** Types Hello world in Sans for a printer and reads the traced line: counts its strands across a level above the small letters (H, l, l: four strokes), and checks every connector point against the baseline. Opens a design saved in Elfin.
- **Pass when:** Eight strands across the H and the two l's (each stroke a pair); every connector point within the baseline band (plus a spacing); a pen plotter's Hello world traces too; the Elfin design opens in Sans with a note saying so; no page errors.

#### A59

**Make a vase: the profile editor, texture and movement, the Print step's checks, the G-code, undo and design files** · `app/A59-vase.test.js` · slow

- **Why:** Nicolaas (9 November 2026): a vase made from a profile curve he edits, with a surface texture and a movement pattern on the extrusion path, printed on the same Print step as a model. E57 checks the path; this checks the card, the checks on the Print step and the file.
- **How:** Last, on Layers picks the Spiral base with 3 layers, then opens the leaf. Before that: opens the Wavy vase example on the Art step. Drags the middle-right profile point outwards, taps beside the curve to add a point, undoes. Picks Zigzag, then Loops. On the Print step reads the ready list and exports the G-code; then shifts the movement half a wave a layer and reads the ready list again. Sets the Print step's Height to 30 mm. Saves the design, picks An STL file (the sample skull), opens the design again.
- **Pass when:** Spiral base: offered for a vase, 3 layers become 4, each an open line; not offered for a picture. The example is a vase (the Vase controls showing, the STL's turns and the Print step's cuts, walls and support hidden); dragging widens the vase and adds an undo step that takes it back; a tap adds a fifth point and Remove point takes it away; Loops says how far apart they are; the Print step's ready list says every lap sits on the one below, and with half a wave's shift that the wall steps out; the G-code's last printing move is within a layer of the vase's height above the first layer, every layer a wall after the base; Height 30 mm makes the vase 30 mm tall (same width); the design opens as the same vase after the skull; no page errors.

#### A60

**The tool palette: the design's rail, the output's screen, a panel per tool, settings as rows, examples in their own tray** · `app/A60-map.test.js` · slow

- **Why:** Nicolaas (11 November 2026) chose the tool palette: the picture fills the screen, a rail of tools opens floating panels, and Print… and Plot… open their own screens; the steps keep the map's shape underneath (the spine, the chips). Before it, he (9 November 2026) chose the steps as a map: a band on top, the preview biggest, settings in a narrow column as one row each (like a slicer), Material first, quiet steps faded, and examples as a module of the map that opens only when asked. The map moves the real controls into its rows while a node is open, so this checks they come back.
- **How:** Opens the empty start with the map on and reads Line, Size and Print. Opens the leaf with the map on: reads the spine and the chips, checks the tray is closed and no example chips show in the settings. Opens Material, sets Flow to 110 and reads its row, presses ↺. Opens Line (the math in its panel, no drop area, line width only in Material). Opens Size, scrolls and drags over the preview, then opens Layers. Opens Examples and picks the Wavy vase: reads the spine, opens Movement. Makes it for a pen plotter. Opens another step and finds every moved control back in its card.
- **Pass when:** Leaf: the design's rail is Start from, Picture, Grey levels, Tracing, Line, Size, Drawing, Math, Material and Print…, left of the preview; Print… shows Design, Print, Plate, Machine, Layers, Tests and Material right of it with Print open; Design goes back to Line; the open tool tapped, Esc or × closes its panel and the preview grows by more than 300 px, Line staying in use. The 3D preview no taller than its pane after the window shrinks; no step or chip of the band on another (leaf, vase, plotter); Empty: Line and Print say nothing yet, Size blank; Leaf: the spine is Material, Art, Line, Size, Print, with Examples, Grey levels, Tracing, Plate, Machine, Layers and Tests as chips, Tracing and Tests faded; the tray closed and no example chips in the settings; Material: its settings as rows (printer, chocolate, needle, line width, gap, layer thickness, speed, flow), Flow 110 marked changed with ↺, which puts back 100; Size: only the Size card, and scrolling over the preview zooms it and dragging pans it without moving the page; Layers: Print height and Seconds per layer as rows, the Walls and support group hidden for a drawing; the tray lists every example and the Wavy vase from it gives Material, Art, Print with Profile, Texture and Movement chips and a dot on Layers; Movement opens the 3D model card; a pen plotter: Art, Line, Size, Plot, no Material; another step opened: every control and the math back in its place; no page errors.

#### A61

**Features switched off: how well the app does without each one (the modules' scoreboard)** · `app/A61-features-off.test.js` · slow · needs browser

- **Why:** Nicolaas (10 November 2026) wants the app modular: a feature added or taken out by switching its module on or off, for printers, pen plotters and clay printers. This is the measure of that, taken before the work: each feature's scripts are left out and the app is asked to open, trace and export. The record per feature only goes up.
- **How:** For each feature, opens the leaf with the feature switched off (?off=name in the address, as settings.js would); opens every step of the map, notes the page errors, whether the leaf traced, whether the Print step exports G-code, and how many parts of the page only that feature's scripts read are still there. Scores it 0 to 3 and compares with the record in this file.
- **Pass when:** With every feature off at once the leaf traces with no errors, the map is a printer's, the art a picture or a text, the examples the pictures and the lettering, and none of the features' parts are on the page. Every feature scores at least its record (0 breaks · 1 runs with errors · 2 runs clean · 3 clean and nothing left on the page), and none scores above it without the record being raised; the scoreboard is in the notes.

#### A62

**Vase shapes in the app: the shape from above (a traced drawing's too), twist, strength, lattice and rim, undo, and a vase from before them** · `app/A62-vase-shapes.test.js`

- **Why:** Added 10 November 2026 with the vase shapes (E59 checks the engine): the controls have to reach the vase in use, show only what applies, undo, and open a vase saved before they existed.
- **How:** Opens the leaf (traced) and taps the Line tool's Make a vase from this line, then Star with 5 points, a circle at the rim and a 45° turn. Picks Diamond, the Middle strength, a lattice of 2 layers and a rolled rim; reads the Print step's ready list; undoes the rim; picks a scalloped rim. Last, puts in a vase with only the old settings (no shape, lean, strength or rim) and reads the controls.
- **Pass when:** The map shows Profile, Shape, Texture, Movement and Rim; the vase follows the leaf's line exactly (over 512 points), says so, and offers Drawing; the star's Points row shows and the drawing's message doesn't; the vase in use has each setting; the ready list has a Lattice line; undo takes the rim back to plain; scallops show their own rows and lift the preview's top; the old vase opens as a circle with no lean and a plain rim; no page errors.

#### A63

**Layout: no overlapping or cut-off words at iPad and laptop sizes, on every tool of the palette** · `app/A63-layout.test.js` · slow

- **Why:** Added 10 November 2026 after a sweep found the map unreadable on a phone (five steps in 390 px, captions cut off, chips overlapping), the vase's five chips crowding each other, the vase card widening the page on an iPad, and rows of a few cards (Photo, the molecule, a pattern's own settings) off the card's edge.
- **How:** Opens the leaf, the Wavy vase, Theobromine, the Spirograph and the lettering at 820 × 1180, 1180 × 820 and 1440 × 900, then the leaf made for a pen plotter at 1180 × 820; opens every step and chip on the map in turn and checks the page each time (lib/layout.js): text over text, text over a control it isn't part of, text cut off by its box, the page scrolling sideways, text off the screen.
- **Pass when:** No findings anywhere, and no page errors.

#### A64

**Each printer brings its own nozzles and G-code: adding one is an entry in settings.js** · `app/A64-printer-nozzles.test.js`

- **Why:** Everything about a printer lives in its settings.js entry (plate, speeds, nozzles, G-code), so another printer is added by copying the example entry, with no code to change. Switching printer must switch the nozzle menu, and the line width with it.
- **How:** Serves settings.js with its commented "my-printer" example switched on, unchanged. Opens the app on the leaf, goes to the 3D tab, picks My printer, then the choc mate 2 again, and builds the G-code file each time.
- **Pass when:** No settings notes and no page errors. With My printer: the menu has its 2 nozzles (+ Custom) and is labelled Nozzle; its default 0.6 mm nozzle is picked (it has no 18G) and the line width follows; the file has its start line and a Layer line per layer. Back on the choc mate 2: its own needles again, labelled Needle, its default 18G picked (0.84 mm), and no Layer lines in its file.

#### A65

**Draw your own from the empty start: the pad takes the strokes, and Trace drawing traces them** · `app/A65-draw-from-empty.test.js`

- **Why:** Draw your own is a way to start, so it's used from the empty app, on an iPad with a finger or a pencil. Earlier tests drew on the pad with a picture already loaded, where no message covers it.
- **How:** Opens the empty app at iPad size, taps Draw your own on the Picture panel, drags a stroke across the middle of the preview with real pointer input, then taps Trace drawing.
- **Pass when:** The empty-start message is hidden while drawing, the element under the preview's middle is the preview's canvas, the stroke is kept, and after Trace drawing the picture is the drawing and it traces. No page errors.

#### A66

**Make a vase from this line: the traced line itself, pushed from the Line tool, becomes the vase** · `app/A66-vase-from-line.test.js` · slow

- **Why:** Nicolaas (12 November 2026): making a vase from a pattern, it wasn't clear the trace was used (it was pulled from the vase's Shape tool), and a nice labyrinth became messy (its outside edge on a coarse grid, rounded, on a bulb with waves). The Line tool now pushes the traced line into a vase: the line exactly, at its own size, straight up, no texture or movement.
- **How:** Opens the labyrinth example (a printer), opens the Line tool, taps Make a vase from this line; reads the vase in use, the Shape tool's words and the model's size; goes to the Print step.
- **Pass when:** Rounded to 84% leaves the panel its width; the vase's shape is the drawing, exact (the line itself, over 2000 points), at the drawing's size (within 1 mm of the trace's width), a straight profile, no movement or texture; the Shape tool is open and says it's made from the traced line; the Print step has walls; no page errors.

#### A67

**Start over in the File menu: two taps clear the design and every setting** · `app/A67-start-over.test.js` · slow

- **Why:** Nicolaas (12 November 2026) asked for a full reset or start-over button. The File menu has Start over: the first tap asks (and the menu stays open), the second opens the app as it first opens.
- **How:** Opens the labyrinth example, sets the base layers to 3, opens File, taps Start over once and reads the menu and the button, taps it again and reads the page after it reloads.
- **Pass when:** One tap: the menu stays open, the button says Tap again, nothing is cleared; two taps: the app is empty (no design in use), the base layers back to 0, no example in the address; no page errors.

#### A68

**Ready for an agent: a picture from a link, a done signal, status() as data, readouts that say what they are** · `app/A68-agent-ready.test.js`

- **Why:** The first agent trial (23 November 2026, docs/AGENT-TRIAL.md) took the Polimeks logo from a link to G-code by pointing and clicking. It had to load the picture with a script (no link import; an SVG with only a viewBox came in at the wrong size), caught the page half-built, couldn't tell Centerline from Outline in a screenshot, wondered why the print shrank to 58 mm, and saw the last export's message after the design had changed.
- **How:** Opens the app with ?src= pointing at a test logo (an SVG with only a viewBox: a bold P with a thin grey ring over a bold word), waits on window.unbroken.whenReady(), and reads body data-state, the picture's shape, status() and the ready list. Exports G-code, changes the width and reads the message again. Opens a second page and loads the same logo through the Picture card's link box. Clicks Optimize tracing over a stale result and stops it. Checks the corner label is a live region, Optimize tracing is at the top of the Fit card, the preview box says what it measures, and From above turns the 3D view straight down.
- **Pass when:** data-state goes to ready, and whenReady() waits for the linked picture; Optimize tracing is busy and shows no old result from the moment it's clicked; the picture keeps the SVG's 340 : 146 shape and is 1600 px wide; status() gives the trace (terms, error, style centerline), the size the app picked and the ready list as data; the ready list says the size was picked for you until a width is typed; the export message clears when the width changes; the link box loads the same picture; the corner label has role status and aria-live; #optBtn sits at the top of the Fit card; From above sets the 3D view to look straight down; no page errors.

#### A69

**The agent API: open, parts, select, set, snapshot, optimize and export through window.unbroken** · `app/A69-agent-api.test.js`

- **Why:** The two logo trials (24 November 2026, docs/AGENT-PLAYBOOK.md) drove the app by calling its internals: picking a part with applySel and measured boxes, firing input events on sliders, screenshotting the Plate view for option sheets at different zooms. window.unbroken (agent.js) gives those as calls that work through the same controls a person uses and answer with plain data.
- **How:** Opens the app empty and calls unbroken.open() with the test logo (a mark over a word). Reads unbroken.parts() at 90 mm; selects the first part with unbroken.select(), sets its width with unbroken.set(), takes unbroken.snapshot() at 8 px per mm, and one at an angle ({ view: '3d' }); runs unbroken.optimize({ keep: false }); exports G-code with unbroken.export('gcode', { download: false }); goes back to the whole picture with unbroken.select(null); reads guide() and fetches its links; and tries an unknown setting.
- **Pass when:** open() answers ready with a trace; parts() finds 2 parts (the mark, and the word with its dot), the word 90 mm wide with strokes 1.5–4 mm; select() traces the mark alone (fewer connectors than the whole); set() makes it the width asked; the snapshot is as wide as the printed line (the line plus the needle) at 8 px per mm; optimize() says what it would change and puts the settings back; export() gives G-code text with a G1 move and the file name; select(null) traces the whole picture again; an unknown setting is refused by name; no page errors.

#### A70

**A picture in pieces: its parts traced on their own at one scale, a G-code file for each** · `app/A70-picture-pieces.test.js`

- **Why:** The logo trials (docs/AGENT-TRIAL.md) found a logo's mark traces far better on its own, and the plan (docs/PICTURE-PIECES.md, decided 23 November 2026) is: pieces are an option, never automatic; split where there's an empty gap (a slider); every piece at the picture's scale; each piece its own G-code. Tracing two selections by hand gave two scales.
- **How:** Opens the test logo (a mark over a word) at 90 mm wide with unbroken.open() and set(). Reads the Picture choice on the Plate card (One line), then sets Pieces; reads status().pieces and the Plate card. Exports G-code with unbroken.export('gcode', { download: false }) at 1 copy and at 3 copies, then saves it with Export G-code and reads the zip. Moves Split at gaps to 10 mm, then back to One line.
- **Pass when:** A picture starts as One line; with Pieces there are 2 pieces, the word about 90 mm wide and the mark as wide as parts() says at that size (within 10%: one scale); 2 G-code files named …-1_… and …-2_…, each with printing moves, one print each at 1 copy and three copy markers each at 3 copies; the saved zip holds 2 files; Split at gaps of 10 mm still gives at most 2 pieces; One line again gives one G-code text; no page errors.

#### A71

**Ties: Layers adds struts across the gaps between a drawing's parts, to the print only** · `app/A71-ties.test.js`

- **Why:** Nicolaas (24 November 2026): a large logo held together only by the trace's few connectors needs more to print tall without a base; he asked for it in the app (E63 has the why).
- **How:** Opens blocks-and-ring.svg (three blocks, a bar and a ring, 4 mm gaps at 120 mm) with unbroken.open(), traces the outlines at 120 mm, 10 mm tall, and reads the layers and an exported G-code. Then set({ ties: true }), the same again, and status().ties; then taps on the card's drawing: a tie taken away, brought back, taken away again, and Reset ties; then the longest tie at 2 mm; then ties off; then made for a pen plotter with ties on.
- **Pass when:** With ties: at least 3 ties, the layers' line longer and the G-code longer, the trace (its points) unchanged, the Ties card says how many and the map has a Ties chip; a tapped tie goes (one fewer, shown as taken away, the card says so, Reset on), tapped again comes back, and Reset ties leaves the rules' ties and no changes; the longest tie at 2 mm: no ties; off: the layers' line as at first; for a pen plotter the card says not for this print; no page errors.

#### A72

**A relief: a picture standing out from a wall, flat (a closed loop) or round, printed upright** · `app/A72-relief.test.js`

- **Why:** Nicolaas (24 November 2026): a picture turned into a relief wall, flat or round, a closed loop, the logo on each wall if wanted (E65 has the engine's side).
- **How:** Opens mark-and-word.svg with unbroken.open() at 80 mm wide, taps Make a relief on the Input card; reads the vase; picks Both; switches the shape to Circle and back (Undo); goes to Print, exports G-code; sets Material's Overhang to 0.15 mm; then a polygon of 3 sides with the picture on every face, and round with the picture turned 90°. Then Text as the input, to see the button stay (text makes a relief too: A77).
- **Pass when:** A relief is made (the model named relief, a plaque with the picture texture, on the front, its face about 80 mm wide, 10 mm front to back); Both reaches the texture; Circle keeps the picture's width (within 1 mm) and Undo goes back to the plaque; the Print step's ready list says every lap sits on the one below and the G-code exports; the lean is 90% of the overhang a bead holds per layer (0.84 mm/mm at 0.28 mm and 0.3 mm layers), and follows Overhang 0.15 mm (0.45) with every lap still on the one below; a triangle keeps the picture's width on a face, offers faces 1–3 and every face (instead of Front/Back/Both), and takes every face; round shows Turn the picture and takes 90°; with Text the button is still offered; no page errors.

#### A73

**All settings (View menu): the settings for another kind of art stay in the panel, greyed, saying when they apply** · `app/A73-all-settings.test.js`

- **Why:** Nicolaas (25 November 2026): Support and Overhang couldn't be found for a relief; he doesn't like settings that aren't always there.
- **How:** Opens mark-and-word.svg at 80 mm wide and makes a relief (a vase). Opens Layers: Support with All settings off, then on (the View menu's box). Opens Material (Overhang per layer). Switches to Text and opens Layers again. Turns All settings off. Reloads with it on.
- **Pass when:** Off: Support hidden. On: Support shown, greyed (inert), its note says it's only for STL models; the Walls and support group shows. Overhang per layer shows either way, not greyed. Text, on: Support says it's only for 3D models. Off again: Support hidden, no notes left. Reloaded: the box still ticked and Support shown. The preview's edit tools stay hidden for a relief with it on. No page errors.

#### A74

**Fixes from making a relief, a vase, a pattern and text on an iPad-sized screen** · `app/A74-walkthrough-fixes.test.js`

- **Why:** Nicolaas (25 November 2026), after a walkthrough of the app in its own browser.
- **How:** Opens mark-and-word.svg; taps Make a relief on the Input card; reads the Direction's words, the 3D model switch and the Input card's name; picks In, then Both. Then Text: types Chocolate at 12 mm, taps the Script tab. Then Pattern: Labyrinth, then Spirograph.
- **Pass when:** Make a relief makes one; the Direction says standing out, then pressed in, then mid-grey on the wall; the switch says A relief and the Input card says relief. The Script tab picks a script font; the letters raised to their smallest size bring a note saying so. Spirograph's new width brings a note with both widths. No page errors.

#### A75

**The interface on an iPad: one size as printed, the rail always at the left, controls big enough to tap** · `app/A75-ipad-interface.test.js`

- **Why:** Nicolaas (25 November 2026): a walkthrough on an iPad-sized screen; he picked one size (the outside as printed) and the rail always at the left.
- **How:** An iPad-sized window (1180 × 820) with a touch pointer. Empty: the chip and Make it 3D. The leaf: Size (the boxes, the readout, typing a width as printed), the Plate card, the Tools bar's place on Line and Grey levels, Math, the rail's side on Print and its controls' heights. Screenshots go to results/ipad-*.png.
- **Pass when:** Empty: the chip says what to pick; no Make it 3D. The Width and Height boxes equal the Plate card's footprint (within 0.15 mm) and the Size header; 60 typed as the width prints 60 (within 1.5 mm). The Tools bar keeps its height on Grey levels (greyed). Math shows its working. Print: the rail at the left, the layer bar hidden for one layer. Tap targets: every visible button, select, number box and segment at least 36 px tall. No page errors.

#### A76

**The rail keeps its shared tools in place; Design comes back where you were; small things from a third walkthrough** · `app/A76-rail-and-way-back.test.js`

- **Why:** Nicolaas (25 November 2026), after a walkthrough of v171 on an iPad-sized screen; he picked the shared tools pinned to the rail's foot.
- **How:** An iPad-sized window (screenshots of the three rails in results/rail-*.png). Empty: the corner label, Trace and Play drawing. The leaf, then Text, then a vase: where Size, Material and Print… sit on the rail. Text: Size open, Print…, Design. The skull cup: the name box's hint. Text on the Print screen: From above.
- **Pass when:** Empty: no corner label, Trace and Play drawing greyed. Size at the same height for the leaf and text; Material and Print… at the same height for all three (within 2 px), and Print… at the rail's foot. Design comes back to Size. The skull cup's hint names it. Text starts From above on the Print screen. No page errors.

#### A77

**A relief from a logo, text, a pattern or a photo: one button, the height style, the inset's taps, made again keeping its shape** · `app/A77-relief-sources.test.js` · slow

- **Why:** Nicolaas (26 November 2026): image manipulation for reliefs, kept simple: text, logos, patterns and pictures all make one, one style with one slider, and the parts tapped on an inset like the Ties card's (docs/RELIEF-PLAN.md).
- **How:** Opens mark-and-word.svg at 80 mm; taps Make a relief on the Input card; reads the style, the inset and its readout; taps the middle of the largest part on the inset twice (in, then flat), then Undo and Redo; picks Circle. Then Text (Nicolaas), Make a relief; then Pattern, Make a relief; then the Face example, Make a relief. Saves the design's state and opens it again. Screenshots in results/relief-*.png.
- **Pass when:** The button shows for the logo, the text, the pattern and the face; the logo starts on Shapes, the face on Smooth, the text and pattern on Shapes with a line width (the pattern's under its gaps: at most 2.4 mm); the inset is drawn and its readout counts parts; a tap presses the part in, the next leaves it flat, Undo brings it back in and Redo flat again; made again from the text, the relief stays round (Circle) and as wide, its source the text with no taps, and the text's joins along the baseline aren't in its source; the design file brings the relief back with its source and taps; no page errors.

#### A78

**The Solid view's light (Front, Raking, Light from, the slope up the wall) and a relief from a picture with a transparent background** · `app/A78-light-and-clear.test.js` · slow

- **Why:** Nicolaas (26 November 2026): the Solid view's lighting doesn't show reliefs off well, and a relief should know a transparent background from white in the art (docs: claude/solid-view-lighting-plan.md, review item 21).
- **How:** In the page: beadShade for a bead's side facing you, stepping out (its underside) and stepping back (its top edge), under Front and Raking light from the top and from the bottom (lightVector, the default view); beadOffsets on two laps 0.2 mm apart. Then four PNG badges (a dark ring and letters, white inside the ring): on a transparent background, on white, on blue, and white art on a transparent background; each through Make a relief, reading the relief's source, its swap, and the wall at the picture's corner (outside the ring) with and without Swap out and in; and the Print step's Solid view with Light on Auto, Raking from the top and from the bottom (the drawing's pixels compared), then a reload. Screenshots in results/light-*.png.
- **Pass when:** Raking from the top: a top edge takes more light than the flat wall, an underside less, and from the bottom the other way round; Raking's top edge against its underside differs more than Front's; the wall facing you isn't black under Raking (at least 0.2); the offsets come out 0.2 mm; a relief puts Auto on Raking, a drawing on Front; Light from 0° and 180° draw different pictures; the light comes back after a reload. The transparent badge keeps its transparency (source.clear) and, swapped, its corner stays the wall while the white badge's corner stands out; white art on a transparent background starts swapped with parts raised; the blue background raises the corner as a panel; no page errors.

#### A81

**UI cleanup (v182): one shape picker, lettering drawn, the verdict and From above on the preview, Layers for a vase, the tray and the folds** · `app/A81-ui-cleanup.test.js` · slow

- **Why:** Nicolaas (27 November 2026), after trying v181: all twelve suggestions — Layers without what a vase doesn't use, a one-line warning with a fix, one height, no Trace for 3D, the verdict on the preview, lettering as pictures, one shape picker, a from-above view, the tray putting the panel away, the morph's design first, Image prep folded, the model filling an upright iPad's view.
- **How:** Opens the Wavy vase, makes a morph; on Bottom taps the grid's Star, reads the radios, the chip and From above; reads Top's lettering pictures; opens Layers; opens the Morph node; opens Examples over a panel and closes it; opens the leaf and reads Image prep.
- **Pass when:** The Star button lit and the vase's star in use, its radio put away; the chip says Prints and From above shows; each lettering button draws an A; Layers has no infill or height and a one-line warning with its Allow … s button, which sets the time; Trace isn't shown; the Morph node shows the 3D model card above Input, no drop zone; the tray puts the panel away and closing it brings it back; Image prep folded, its heading opening it. No page errors.

#### A83

**2D · 2.5D · 3D: the header says what it is, the rail follows, and going between them keeps the work** · `app/A83-dims.test.js` · slow

- **Why:** Nicolaas (27 November 2026): organise the app by 2D, 2.5D and 3D; reliefs are 3D, a one-layer print is 2.5D; build it.
- **How:** Opens the leaf (2.5D), goes to 2D, then 3D → A morph from this line, then 2.5D, then 3D → A relief, then 2D. Opens the skull (3D). Opens the leaf with ?off=dims.
- **Pass when:** Each step's dimension and rail are as listed; the morph from the 2D leaf is the print's size, not the page's; coming back from 3D gives the picture again; the skull opens in 3D; with dims off the For chips are back and no D chips. No page errors.

#### A84

**One letter into another, numbers, Draw this view from 3D, the 3D Kind, the Examples grouped by D** · `app/A84-letters-views.test.js` · slow

- **Why:** Nicolaas (28 November 2026): morph one letter into another, add numbers, and do the rest of the 2D · 2.5D · 3D list.
- **How:** Opens the A into B example; reads the morph, its name, verdict and the Kind card; types 12 and 7 into the Letters fields; taps 2D and picks Draw this view. Opens the skull and taps 2D. Opens the Examples tray.
- **Pass when:** A into B is a morph with A at the bottom and B on top, named morph A to B, and prints; the Kind card reads Vase, Morph, STL file; digits are kept in both Letters fields; Draw this view makes a 2D picture with no morph verdict left on it; the skull's 2D menu has only Draw this view; the tray has the 2D · 2.5D and 3D groups with A into B in 3D; the chosen D's tooltip says what the design is. No page errors.

#### A85

**The morph drawn: both ends on one canvas (Draw or Letters), the canvas's size, straight walls, the check, saved and opened again** · `app/A85-morph-draw.test.js` · slow

- **Why:** Nicolaas (28 November 2026): no ready-made shapes; draw your own or use letters, at the bottom and the top; the canvas's size gives the piece's; keep it simple and follow the walls; rotation stays.
- **How:** Opens the leaf; 3D → A new morph. Clears the bottom and draws a five-pointed star with the mouse, then an open zigzag, then Undo stroke. Types # and then LOVE at the top. Sets the canvas to 80 mm. Letters A at the bottom and B on top, solid. Mirrors the bottom. Saves and opens it again; opens an old morph (no canvas). Prints and exports G-code. Make a vase. Opens with ?off=morph.
- **Pass when:** As each check says. No page errors.

#### A86

**Layers: the number of layers for a 2.5D print, the height following** · `app/A86-layer-count.test.js` · slow

- **Why:** Nicolaas (28 November 2026): the 2.5D layers only showed the time for a layer; add layers to change the height.
- **How:** Opens the Lettering example in 2.5D and the Layers tool; taps + on Layers nine times; sets 2 base layers; types a height of 1.5 mm. Opens the skull.
- **Pass when:** 10 layers make a 3 mm print with 10 layers in the 3D layers bar; 2 base layers keep 10 layers (2 base + 8 above); 1.5 mm reads 5 layers; the skull has no Layers field. No page errors.

#### A87

**Morph: each end has its own lettering; changing one leaves the other as it was** · `app/A87-morph-end-fonts.test.js` · slow

- **Why:** Nicolaas (28 November 2026): changing the morph font on the top or bottom reset the other side; he'd rather it fail and adjust it himself.
- **How:** Opens the A into B example; in the Top tool picks Desert; in the Bottom tool picks Grand; goes back to the Top tool.
- **Pass when:** Top Desert leaves the bottom in Chocolate; Bottom Grand leaves the top in Desert; each tool's picker shows its own end's lettering. No page errors.

#### A88

**Text for a printer: one line made from the font's strokes, round letters open at the top, joins along the baseline** · `app/A88-text-line.test.js` · slow

- **Why:** Nicolaas (28 November 2026): "the text is just not that clean". The picture the text was traced from was only about 4 px a mm: ramps at the joins, notches, wobble. He picked the openings at the top of four (bottom, by the stem, top, shortest), lines printed apart, a dot on a stalk.
- **How:** Types Happy and Birthday on two lines in Sans, for a printer; reads the walk the line came from, the fit and the joins. Opens it again with ?off=textline.
- **Pass when:** On: the walk is a vector one (made from the strokes), one closed line, fitted within 0.05 mm, with connectors marked; off: a traced walk. No page errors.

#### A89

**Bug hunt (28 November 2026): an emptied text leaves no line, 2.5D from a shape with no line, one undo step per morph lettering** · `app/A89-bug-hunt.test.js` · slow

- **Why:** Nicolaas asked for a bug hunt. Found: emptying the text left the old line ready to export; 2.5D from the skull or a vase example opened an empty picture; a morph's lettering changed took two undos to undo; a 500 mm height crashed the page slicing a model.
- **How:** Lettering: empties the text and reads the Print step. Skull: taps 2.5D, picks Draw this view. A into B: picks Desert on the Top tool, then undoes once.
- **Pass when:** A height typed taller than the printer reaches stops at it. The emptied text leaves nothing traced and no line; 2.5D on the skull opens a menu with Draw this view, which ends in 2.5D with a line; one undo takes the top's lettering back. No page errors.

#### A90

**The Input tool: its own icon on the rail and its own tray; text shown from its strokes** · `app/A90-input-tray.test.js` · slow

- **Why:** Nicolaas (29 November 2026): "The input tile should have its own toolbar icon and tray. Why does text not use the font vectors, it seems like it makes an image and then draws it."
- **How:** Opens the leaf; taps Input on the rail; picks Text in the tray; reads the Art tool and the text's picture. Opens the skull (3D).
- **Pass when:** Input is on the rail under Examples; its tray shows Picture, Text, Pattern, Molecule and Badge; picking Text closes it and opens the Text tool; the Art tool no longer holds the Input card; the text's picture is drawn at 12 px a mm (or as fine as 1600 px across allows; was 4); 3D has no Input. No page errors.

#### A91

**Live or on a press: off, changes wait for ▶ Update, then run once** · `app/A91-live.test.js` · slow

- **Why:** Nicolaas (29 November 2026): "I think we need to add a toggle for rendering in real time or only on a button press. I think this will help with more complex shapes."
- **How:** Opens the leaf; turns Live off; moves the terms slider twice; reads the line, the button and the state; presses ▶ Update; reloads; uses unbroken.set with Live off.
- **Pass when:** With Live off two changes leave the line as it was, the app ready, ▶ Update showing 2; one press works them out (the terms change) and hides the button; Live off is kept after a reload; an agent's set() applies at once; Live back on runs changes as they're made. No page errors.

#### A92

**Examples and Input open as small menus beside the rail, like the 3D menu; the drawing pad is clear** · `app/A92-menus-pad.test.js`

- **Why:** Nicolaas (29 November 2026): "the input and examples menus are huge let's make them more consistent with the 3d menu. Also when we draw an image … let's make it have a transparent background, it currently looks white."
- **How:** Opens the leaf at 1280 × 820; opens Examples and Input from the rail and measures them; taps outside; opens Draw and reads a pixel in the pad.
- **Pass when:** Each menu is at most 420 px wide and 500 px tall, starts just right of the rail level with its button, has an icon on every tile; a tap outside and Esc close it; the pad inside its edge is clear (alpha 0). No page errors.

#### A93

**A picture or text after a vase: Layers and Height are back in Height and time** · `app/A93-layers-after-vase.test.js`

- **Why:** Nicolaas (29 November 2026), a 2.5D print of a picture with only Seconds per layer showing: "So where do I [add] layers on the 2.5d print?" The vase opened earlier kept the page marked as a vase.
- **How:** Opens the Wavy vase, then the Face example, then the text; reads the Layers and Height fields and the page's mark; sets Layers to 4.
- **Pass when:** With the vase the fields hide (its height comes from its profile); after it, for the face and the text, Layers and Height show, the page isn't marked a vase, and Layers 4 gives 4 layers. No page errors.

#### A94

**Nothing left over from the last design: the skull after a vase or a morph, the rows after text, an open tool after Undo** · `app/A94-leftovers.test.js` · slow

- **Why:** Nicolaas (29 November 2026), after Layers went missing on a 2.5D print because of a vase opened earlier: "Check for other bugs like this and let's fix some of them." A sweep of example pairs found these.
- **How:** Opens the Wavy vase then the Skull cup; A into B then the Skull cup; the lettering then the Skull cup; the Wavy vase, the Art tool open, the face, then Undo.
- **Pass when:** The skull cup opens as the skull (an STL, not the vase or the morph, Kind on STL); after text the page isn't marked as text made from strokes; after Undo back to the vase, the open Art tool shows the vase's Kind only, as when it was opened on the vase. No page errors.

#### A95

**Whole plate with many copies: one copy drawn, stamped at every place, as it looked drawn bead by bead** · `app/A95-plate-stamp.test.js` · slow

- **Why:** Nicolaas (29 November 2026) picked "a faster whole-plate view": with many copies it was slow and heavy (60 copies of the face, 30 layers: 1.2–1.4 s a redraw).
- **How:** The face 11 mm wide, 12 layers, 30 copies; 3D layers, Whole plate, Solid; draws it stamped and bead by bead (plateStamp off), times redraws and compares the two pictures.
- **Pass when:** A redraw at most 150 ms (bead by bead: several times that); the stamped picture differs from the bead-by-bead one in under 1 % of the view's pixels. No page errors.

#### A96

**The Size card's Height: the print's whole size in one place, the same Height as in Layers** · `app/A96-size-height.test.js`

- **Why:** Nicolaas (29 November 2026) picked "one Size box with a height": Width × Depth × Height together for a 2.5D print, Height staying in Layers too.
- **How:** Opens the face on the printer; reads the Size card; types 3 mm in its Height; reads Layers; sets Layers to 4; reads the Size card; switches to the plotter.
- **Pass when:** On the printer the Size card shows Height, as Layers' Height; 3 mm there gives 10 layers of 0.30 mm in Layers; Layers 4 shows 1.2 mm in the Size card; the Size step's summary reads W × D × H; on a plotter no Height. No page errors.

#### A97

**An agent makes a 3D shape through the calls: make(), the vase's and morph's settings by name, status().shape, save() and load()** · `app/A97-agent-3d.test.js`

- **Why:** Nicolaas (1 December 2026) asked for the app calls an agent needs to make a cup (80 mm tall, an interesting shape) without the screen: the 3D shapes were only reached through their controls, and options couldn't be kept and brought back.
- **How:** Opens the app empty; make("vase"); set() a tulip, 80 mm tall, a 7-petal flower from above, a 90° twist, ribs, a flared rim and 60 mm wide; reads status().shape; with no base, then 4 base layers, reads its capacity; takes a 3D snapshot; save(); sets the twist to 0; load() the saved one; asks for a texture that doesn't exist; make("morph") with morphLetters U to N; exports its G-code as text.
- **Pass when:** make gives a vase; the settings come out in status().shape (80 mm tall, a flower of 7, twist 90, ribs, a flare) and the width is 60 mm as printed (±0.5); with no base there's no capacity and the hint says it's open at the bottom, with a base it holds 60–200 mL and the hint says so; the snapshot is a PNG with the same size, solid chocolate (more than 15% of it dark, not thin lines); load() brings the 90° twist back; a texture that doesn't exist is refused, naming the ones there are; the morph is a morph from U to N; its G-code exports; no page errors.

#### A98

**The agent calls are reliable: ready means done, one call at a time, values checked first, sizes one at a time, the box, the layers as numbers, a molecule by name** · `app/A98-agent-reliable.test.js` · slow

- **Why:** Reviewed 20 December 2026: a change waited a moment (a debounce of 150–600 ms) before its work started, and the app said ready in that gap, so an agent could read the old layers as the new; two calls could run over each other; a bad value half-way through set() left the first half applied; widthMM and heightMM together let the last quietly win; a molecule could only be picked by typing into its card. An agent acting on any of these makes the wrong file without knowing.
- **How:** Opens the test logo. On the Print step, changes the print height the way a person does (an input event) and at once waits with whenReady(), then reads status().layers.heightMM. Calls set() with widthMM and heightMM together, then with copies and an out-of-range threshold; starts two set() calls without waiting and records the order they finish; sets 60 mm and 200 mm wide and reads status().box and the ready list; asks for 3 mm letters on a text; sets molecule: "caffeine"; opens a link that isn't one, and one that doesn't load.
- **Pass when:** whenReady() after the change answers the new height (to 0.05 mm) with whole layers as numbers (count, minutes); the two sizes are refused with code conflict and the size is unchanged; the bad threshold is refused with code bad-value and the copies are unchanged; the two calls finish in the order made and the last value stays; 60 mm fits settings.js's Box 5 × 5 in (named) with no box line in the ready list, 200 mm doesn't and the ready list says so as a note (not red), and with a 250 mm box added to the list it fits that one; the letters come back adjusted, higher than 3 mm, and a 30 mm box the text can't come down to is reported adjusted too; the molecule is the design's input and traced; snapshot() is awaited; every ready line has a registered code; 60 copies are a note saying how many plates (no red line) and export; export with anyway is refused (not-allowed); start("molecule-topper") gives centerline on the 16G at 25 mm and says to aim for 120 mm, an unknown kind is refused; a bad link is refused (bad-value) and one that doesn't load answers ok: false with a code; no page errors.

#### A99

**Every export keeps what made it: the file, the original as it came in, the design and the steps; replay() makes it again with a change** · `app/A99-export-bundle.test.js` · slow

- **Why:** Nicolaas, 20 December 2026: "When you export … capture 1) the gcode, 2) the original images or text or design, 3) the instructions that made the gcode, that way we can always go back and fix or update something instead of having to start over." Before, an export was the G-code alone, and a saved design kept only a redrawn copy of the picture (an SVG became a PNG).
- **How:** Chooses the test logo's SVG file as a person does (the file input), changes the needle and the copies on screen, and exports G-code with the button. Unzips it and reads the design, the original and the steps. Then, through the calls: sets the style, exports with download: false and reads its bundle; replays the design with another needle. Also types a text and exports a DXF.
- **Pass when:** The zip holds the G-code first, the .unbroken.json, original-mark-and-word.svg byte for byte as chosen, and the steps (.md); the steps name the needle change; the design file carries the original and the steps; the agent's export answers a bundle with the same parts and its steps show the set() call as code; replay(design, { needle }) gives that needle with the design's size; a text's DXF zip holds original.txt with the text; no page errors.

<!-- catalogue:end -->

## Results log

| Date | Change | Result |
|---|---|---|
| 2026-10-14 | Test suite created: 13 engine tests, 10 app tests | all 23 pass |
| 2026-10-14 | Cleanup: refinement and the Python version removed, pen-lift and unused code removed, benchmark moved onto the shared trace | all 23 pass; each trace about 15–30 ms faster (no refinement target to build) |
| 2026-10-14 | `index.html` split into a stylesheet and 14 script files; `settings.js` added (chocolates, needles, printer, defaults); tests E14 and A11 added | all 25 pass; split page renders pixel-identical to before |
| 2026-10-14 | `theme.css` added: all colours, fonts and corner / text / spacing dials, preview overlays included; test E15 added | all 26 pass; page renders pixel-identical in light and dark mode, desktop and phone |
| 2026-10-14 | `settings.js` holds every program default (all controls, presets, rules, engine tuning); E14 and A11 extended | all 26 pass; start-up screens pixel-identical to before |
| 2026-10-14 | Simple / Advanced cleanup: Simple shows the tracing sliders, line spacing or needle, size (fixed or smallest that fits) and export, with help as hover tips; Advanced folds the details into 'More…' groups; test A12 added | all 27 pass; A12 fails when help paragraphs show in Simple |
| 2026-10-14 | `core.js` reordered into ten sections in pipeline order with a contents list; no code changed | all 27 pass; every trace, measurement and export byte-identical to before (fingerprint of 22 outputs) |
| 2026-10-14 | `web-app/build.js` added: tests first, then the flat `dist/` copy, file check and a headless check of the built page | built copy identical to the hand-made one; stops on a failing test, a missing file and a page error (each tried on purpose) |
| 2026-10-14 | Simple / Advanced on the choc mate 2 tab (machine numbers, printer profile and planned list in Advanced); folded groups no longer overflow on a phone; A12 extended | all 27 pass; A12's new phone check fails without the fix (43 px over on Design, 21 px on choc mate 2) |
| 2026-10-14 | Source card reordered: source → starting point → style → sliders → Optimize; the Lettering button removed (the Text switch does it); A02, A05, A08 click the switch; A12 checks the order | all 27 pass |
| 2026-10-14 | Toolbar: Save / Open in a File menu (opens and closes like View); Crossing areas and Connector paths Advanced only, closed when switching to Simple; A07 and A12 updated; A12's visibility check now uses the browser's own `checkVisibility` | all 27 pass; phone toolbar one row shorter |
| 2026-10-14 | Tidy-ups: connector jumps moved into the preview readout (Export's Connectors row removed); Collapse / Expand all Advanced only; smaller mini-map on phones; empty status lines take no space; A12 extended | all 27 pass |
| 2026-10-14 | The app opens in Needle mode (18G + 0.5 mm) instead of Line spacing 0; built-in fallback matches. A01 now checks the opening needle and its 1.34 mm gap, and reads accuracy with spacing off; A03 and A12 start from Line spacing where they need it | all 27 pass; at open the readout shows error 1.41 px (two strands 1.35 mm apart), 0.25 px with spacing off |
| 2026-10-14 | No retracing: out-and-back strokes print as two strands one spacing apart with a keyhole loop at each end (r = d, centre r + w/2 back from the end); 'Draw back over the same line' removed everywhere (text, Logo preset, Optimize, design files); letter height counts 2w + g stroke widths; test E16 added | all 28 pass; E16 fails without the loop (stroke ends 1.0 spacing wide instead of ≥ 1.6, tips overshoot) |
| 2026-10-14 | X/Y/Z engine: the line is one real series per axis (x(t), y(t); z(t) = 0), terms chosen per axis; Play drawing shows an X chain and a Y chain; the math panel, term table and coefficients file are per axis; G-code reads a Z offset per point; test E17 added, E12 updated | all 29 pass; all terms rebuild the path within 1e-11 px; E17 fails when the axis amplitude is wrong (off by 80+ px) |
| 2026-10-14 | Millimetres only: the mm / px switch removed; error, stray, missing, the error chart, the math panel, Optimize messages and the coefficients file in mm; image-side sliders show mm at the current size; working resolution reads Fast / Standard / Detailed; older px design files converted on open; A01, A08, A11, A12 read mm | all 29 pass; A12's new check fails if any px label shows on the Design panel |
| 2026-10-14 | Non-crossing walk: strands joined only to their neighbours at each junction, loops merged by swapping neighbours, each strand on the side of the corner it turns round, copies of a stroke kept to their own side, small offset loops at sharp bends cut out; loops never reach back past a junction; test E18 added, E16 measures real stroke ends only | all 30 pass; crossings before clean-up: leaf 13 → 0, smiley 8 → 2, shapes 20 → 2; E18 fails with the old walk |
| 2026-10-14 | Full spacing at junctions: strokes drawn once ease half a spacing into the corner they turn round near a junction; junctions get no spacing slack; folds on the inside of narrow corners cut out up to 10 spacings long; E18 also measures the closest gap anywhere | all 30 pass; closest gap anywhere, junctions included: leaf 0.31 → 1.01, smiley 0.37 → 1.00, shapes 0.20 → 1.01 spacings; E18 fails on the previous engine |
| 2026-10-14 | "Smallest that fits" with strands and loops: the size search lays out the real print (strands, stroke-end loops, crossings removed) at every width it tries, and the app traces again at the width found; E07 rewritten | all 30 pass; leaf at 18G + 0.5 mm: Low 20.5, Medium 23.0, High 30.0 mm, 0 crossings, closest gap 1.0 spacing |
| 2026-10-14 | One size slider replaces Fixed / Smallest that fits: its low end is the smallest that fits, marks at medium and high detail and the plate width, typed sizes never below the smallest; the image is traced at the working resolution per 100 mm of print (up to 2000 px), so bigger prints keep finer detail; automatic size moves aren't undo steps; settings: defaults.size, engine.sizeDetail, engine.maxWorkingResolution; test A13 added, A05, A12, E14 updated | all 31 pass; leaf opens at 23.0 mm (medium), smallest 20.5, high 30.0; at 88 mm traced at 640 px instead of 500 |
| 2026-10-14 | Round corners: a slider (0–5 mm) rounds the drawing's own corners to at least that radius before the strands and the fit (`UNB.roundCorners`); junctions, stroke ends and connectors never move, smooth curves are left as drawn, no point moves more than the radius; the size marks and Optimize use it; settings: defaults.cornerRounding; test E19 added, A12 and E14 updated | all 32 pass; tightest drawn turn: leaf 0.37 → 1.05 / 1.09 / 1.20 × R at 1 / 2 / 3 mm, square and triangle 0.3 → 0.89–1.00 × R |
| 2026-10-14 | Size marks stricter: 98% of the line within the detail tolerance (was 90%); moved lines shaded orange in the preview (`UNB.drift`, View → Moved lines, defaults.movedLines) with a note under Size past 2.5%; E07 checks the share pushed off | all 32 pass; leaf marks 20.5 / 23.0 / 30.0 → 27.5 / 36.3 / 46.6 mm; shapes 35 / 48 / 63 → 50 / 78 / 111; pushed off at the leaf's medium mark 2.0%, at 80% of the smallest 11.3% |
| 2026-10-14 | Infill: Off / Rings / Lines fills every enclosed area with the same continuous line one spacing apart (`UNB.infill`: distance field on a fine grid, ring contours or paired rows, loops merged by bridges, bridged into the printed line); Leave small areas open (0–400 mm²); infill points left out of the error; the term count is re-picked when infill is on; settings: defaults.infill, infillAngle, infillMinArea; test E20 added, A12 and E14 updated | all 33 pass; leaf 80 mm 18G: emptiest 1% of the enclosed area 4.5 → 0.69 (Rings) / 0.67 (Lines) spacings at gap 0.5, 7.5 → 0.75 / 0.67 at gap 0; no crossings, closest gap ≥ 1.0 |
| 2026-10-14 | Clean-up after an independent review: size marks draw crossing areas at the base resolution; undo / redo reuse cached marks (keyed on the painted areas, not a counter); a new image or selection is traced once more at the resolution its proportions call for, and starts at the default mark; working resolution in 10% steps; size changes are undo steps even when nothing re-traces; Rings infill scans only each area's box (shapes at 300 mm, 0.84 mm spacing: 35.6 s → 1.7 s); "too fine to fill" shown; stale names and comments removed | all 33 pass (A09 caught a stale term count after a re-trace, fixed: a resolution change re-picks the term count); every control on both tabs (61), the three samples, text, infill and rounding combinations, all six exports, G-code and 8× undo / redo run with no page errors |
| 2026-10-14 | Layers on the choc mate 2 tab: Filled base (the same switch as Design's Infill) for 1–50 layers, then wall layers spiralling up one layer height per lap (`UNB.layerStack`), flow easing in on the first spiral lap and out on a level finishing lap; Lines bases alternate 90°; layer height from the chocolate or printer; readout, minimum-layer-time warning and a tilted preview; G-code prints every layer of each copy and travels above everything printed; base/wall variants worked out in their own background engine (`UNB.stagePrint`); tests E21 and A14 added, E14 updated | all 35 pass; leaf at 60 mm with 2 filled + 6 wall layers: 8 layers, 2.9 mm, 4.5 m of line, G-code Z 0.8 → 2.9 mm |
| 2026-10-14 | Outputs split into a **2D** tab (pen plotter: the pen version of the line with no strands or loops, paper / orientation / margins / pen width, page preview, SVG for Saxi at the paper size in mm, flat DXF) and a **3D** tab (a printer menu from the `printers` list in `settings.js`, layers, G-code with the printer's start / end lines, or 3D DXF of the whole stack); PDF, EPS, HPGL and JSON no longer offered in the app; a broken settings.js no longer stops the app now that the printer comes from a list; tests A15 added, E11, A12 extended | all 36 pass; leaf at 60 mm: the pen line goes back over itself at 55% of its points (the veins), the chocolate line at 0%; SVG 215.9 × 279.4 mm on Letter portrait, every point inside the margins |
| 2026-10-14 | Fill pens on the 2D tab: click an area the pen line closes off to hatch it with the chosen pen (colour, width, spacing, angle, cross-hatch; up to 7 fill pens), the same pen clears it, another takes it over; strokes stop where their ink would touch the drawing's, rows centred across the area (`UNB.penFills`); SVG has one Inkscape layer per pen with its own stroke colour (Saxi splits by group or colour), DXF one layer per pen; fills undo and save with the design; tests E22 and A16 added, E11, E14 updated | all 38 pass; 40 × 20 mm divided box: two areas, solid fill 39 rows exactly 0.5 mm apart reaching both fill limits, no stroke over the divider; shapes sample at 120 mm: 19 areas, letters' insides included |
| 2026-10-14 | Infill moved off the Design tab into the 3D tab's Layers (Filled base: Rings or Lines, angle, leave small areas open, areas-filled readout): Design traces the drawing alone, the filled base is fitted on its own in the layers engine, and the big preview on the 3D tab shows the first base layer; older settings and design files keep working; A14 rewritten, A12 updated | all 38 pass; leaf at 60 mm: Design keeps its term count with the base filled, 1 area filled, base line ×2+ longer than Design's, G-code Z 0.8 → 2.9 mm |
| 2026-10-14 | 2D shapes: Show shapes tints every fillable shape and counts them; Close gaps bridges stroke ends to the line ahead within 0–10 mm (dashed, bounding fills only, or drawn with pen 1 by Draw bridges); Smallest shape joins shapes under 0–100 mm² to their neighbouring shape; page preview moved above the pens; a duplicate element id that made the 2D tab overwrite Design's 'Lines set by' readout caught and fixed; E22 and A16 extended | all 38 pass; divided box: a 1.5 mm gap stays open at 1 mm and closes at 2 mm with one 1.5 mm bridge, a 3 × 3 mm corner cell joins its half at 10 mm²; leaf at 60 mm: 1 → 7 shapes at 4.9 mm |
| 2026-10-14 | 2D fills: drag across shapes to fill or clear them (one undo step; a waiting undo step is taken first so it can't swallow part of a drag); per-pen style Hatch or Contours; Follow tone (rows or rings dropped by a van der Corput threshold so spacing follows the image's darkness, none where white); Colour from image (each shape gets the nearest fill pen in CIE Lab by hue, light colourless shapes stay empty); strokes are polylines; stray screenshots removed from the repo folder; E22 and A16 extended | all 38 pass; contours: 10 rings in a 20 mm square half, all clear of the outline; tone: 3.5× the ink in the darkest strip of a gradient as in a light one, none where white; a drag fills 4 leaf shapes, one undo takes it back; light red / light blue / white shapes → red pen / blue pen / empty |
| 2026-10-14 | 3D tab: Height (mm) field in Layers: shows first layer + (layers − 1) × layer height, and typing a height sets the wall layers (snapping to whole layers); follows base / wall layers, layer height, print Z, printer and chocolate; A14 extended | all 38 pass; leaf at 60 mm with a 2-layer filled base: 10 mm → 30 wall layers, 10.1 mm, readout 32 layers; undo back to 2.9 mm |
| 2026-10-14 | 3D models: STL (binary or ASCII) as a third source with a sample vase, quarter turns and a shaded preview you can look round; the 3D tab slices it every layer height, moves outlines in half a line width, joins parts and holes with connector strands one spacing apart, fills the base layers if asked, fits each layer with a Fourier series (0.05 mm) and spirals the walls; Height scales the model; footprint on the plate from its hull; tests E23 and A17 added | all 40 pass; 20 mm cylinder: 65 layers, mean radius 9.575 mm (10 − 0.42), 8 terms, no jump between layer starts; tube: 2 loops, 1 connector; posts at 15 mm: 48 layers, G-code top 14.9 mm |
| 2026-10-14 | 3D models: Hollow or Solid; solid fills every layer at a fill density of 5–100% (rows spread to spacing ÷ density, the joins stay one spacing wide), walls and filled base stay solid; 1–5 walls one spacing apart, alternating direction so their connectors don't cross; infill's grid follows the join width so sparse fills keep a clean edge; E23, A17 and E14 extended | all 40 pass; 40 mm disc: 3 walls → 3 loops, 2 connectors, innermost 16.9 mm; fill length at 50% about half of 100%, at 25% under 40%; sample vase: hollow 8.7 m, solid 20% 12.1 m, 2 walls 18.8 m |
| 2026-10-15 | 3D → 2D after plotter.vision: `UNB.hiddenLines` draws a model's outlines, open edges and folds sharper than an angle (1–90°, default 20°; low = wireframe), hidden lines removed by a depth buffer; the Design preview can show it live; Draw this view renders it and makes it the image to trace; tests E24 and A18 added, A17 updated | all 42 pass; a box shows 9 of 12 edges and no face diagonals; the torus outline has no gaps; the sample vase at 20° traces in 3.6 s (246 terms), at 1° (wireframe) fills the 4000-term limit |
| 2026-10-15 | Export SVG of a model's view (the line drawing as vectors before tracing: edge pieces chained into strokes, model size in mm); the Design tab renamed Trace; A18 extended | all 42 pass; sample vase at 20°: 35 strokes from ~400 pieces; at 1°: 105 strokes from 4014 |
| 2026-10-15 | Code audit (see `AUDIT.md`): the engine split into thirteen parts with shared helpers in `00-util.js` (E25 added: the part lists agree, no private helper used across parts); duplicated code merged (labelling, contours, resampling, term count, line shaping, DXF / SVG writing; app helpers in `ui.js`); bugs fixed (mirrored tags one point off, NaN gap, layer and cache keys, busy label, empty model layers, open-line rasters, G-code size); "can be slow" notes on the page | 43 tests pass (A02 and A17 each timed out once under full-suite load and passed on their own) |
| 2026-10-15 | Unused features removed (PDF, EPS, HPGL, plain SVG, 3D DXF, chocolate product records, working-resolution menu, the Planned list); exports take mm only. E11 now checks only the files the app offers. A19 added: the Suggestion box keeps ideas and bugs across a reload | 44 tests |
| 2026-10-15 | One interface: the Simple / Advanced switch removed (details stay folded into 'More…' groups, explanations on the page); A12 rewritten for it. The desktop-app track dropped (plan kept in ROADMAP.md) | 44 tests |
| 2026-10-15 | Second audit round: bugs from two independent reviews fixed; E26 (engine edge cases), E27 (state owners) and A20 (races) added; a fast tier (`npm run test:fast`, about 1 min); A02's limit 150 → 200 ms (it measured 153–159 ms only when the machine was busy, 46–110 ms alone) and A17's wait for slicing 60 → 120 s under load | 47 tests |
| 2026-10-15 | G-code follows choc OS's own file: E28 checks the purge line, retraction, wipe and E per mm from the needle against the sample in source/printer/choc-mate-2/sample; A11 checks E per mm follows the needle (the chocolates' typed extrusion is gone) | 48 tests |
| 2026-10-15 | Your notes: the big view's tabs and the Trace tab's cards. A21 (Size card: fit in a box, the plate limit, text size and letter height linked) and A22 (the big view: 2D page and 3D layers played and turned) added; A03 now drives the 3D tab's needle and the line width; E21 checks open lines step up at the ends; E28 checks three choc OS needle files and the time per layer | 50 tests |
| 2026-10-15 | Zoom in every view and One copy / Whole plate: A23 added | 51 tests |
| 2026-10-15 | Every path in the views: E28 reads the G-code back by kind; A23 checks the whole print's moves and the view switches | 51 tests |
| 2026-10-15 | From the Suggestion box: A21 checks the gap leaves the size alone (and grows it only when the lines no longer fit); A12 and A16 open the 2D Fills group | 51 tests |
| 2026-10-15 | From the Suggestion box: A12 checks the 3D tab's four folding cards, A23 the Solid view, A17 that a model clears the 2D page | 51 tests |
| 2026-10-15 | One drop area for every input file: A24 added; A07 and A17 open files through it | 52 tests |
| 2026-10-15 | Height = layers × layer height, the first layer at Z 0.3: A14 and A17 expect the new heights; A14 checks 0 filled layers without a filled base and one layer reading 0.3 mm | 52 tests |
| 2026-10-18 | v97, from the Suggestion box: a piece for each line of text (E31 the line maps and the pieces' plate layout, A29 the app and the G-code); A14 checks the layer slider goes back to every layer after a change; A13 checks the size marks alternate below and above the track | all 60 pass; the model and lettering challenges come out byte for byte the same as v96 |
| 2026-11-06 | v138 readable lettering: every letter stroke a pair of strands (`doubleOpen`), connectors along the baselines, seven fonts removed; E56 and A58 added; A04's font count is now exactly 6 (was at least 9, the fonts were removed on purpose), A52 and A57 use Dune Rise instead of Readability | engine 56 pass; app 57 pass |
| 2026-11-09 | v139 Make a vase (`17-vase.js`, `vase.js`): a profile curve, ribs or rings, a wave, zigzag or loops along the path; E57 and A59 added, A35 counts the Wavy vase (12 examples). Then a tidy-up: `segParam`, `segDist2` and `startNearest` shared in 00-util.js (engine outputs identical before and after), Prettier across the code, the weekly tidy-up (`docs/TIDY.md`, `source/tools/tidy-report.js`) | engine 56 pass; app 58 pass |
| 2026-11-09 | v140 (experiment, branch claude/map-ui) the steps as a map (`map.js`); A60 added; every test page starts with the map off (lib/app.js) unless the test asks for it | engine 56 pass; app 59 pass |
| 2026-12-25 | v225: a new picture opens inside 40 × 40 mm. A83's "width again" allows one step of the width box (0.1 mm, it was under 0.1: 39.9 and 40.0 are the same size rounded); A95 draws the face at the size its limits were measured at | 166 of 168 in the full run, these two after |

## Related

- [`../bench/`](../bench/README.md) is the place to explore and measure, with free-form benchmarks, comparison
  images and history. These tests are the pass/fail gate; a benchmark finding becomes a test once it describes
  something the app must always do.
