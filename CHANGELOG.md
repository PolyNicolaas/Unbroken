# Changelog

One entry per published version, newest first. The build reads the version from the top heading and shows it next to
the page's title (it shows "dev" when the page runs from the source folder). Add the next heading before building.

## v228 · 2027-01-02

- **Spike: Wider at the top**, a switch (on, as before). Off, the spike is simple: one width all the way, straight off
  the nearest flat of the piece and centred on it. The piece's own walls run on down into it and its fill stops at the
  flat, so nothing shows inside an open letter (Nicolaas: "i want the spike to be simple and extend from the flat space
  of the N"). With **Filled solid** off too it's the one line, down round the spike and back up. None of it has been
  printed yet.
- **Rooted inside the piece** (0 to 12 mm, none to start, with Wider at the top off): the fill reaches up inside the
  piece, for a stronger joint. It shows in an open letter.
- For an agent: `set({ spike: { flare: false, rootMM: 0 } })`, and the same in `status().spike`. Engine: `flare` and
  `root` in `UNB.spike`, `flat` in `UNB.spikePlace`; the two ways of making a spike share their rings and joins. Tests
  E75, A103.

## v227 · 2027-01-01

- **Spike**, a new module (Print: Spike): a filled chocolate spike under the middle of a piece, to stand it in a cupcake
  (Nicolaas: "a long 30 mm chocolate spike … but ours will be chocolate and edible"). Printed flat with the piece, part
  of the one line. **Straight** (walls straight up) or **Sharpened** (every layer's point starts further back, so the
  walls slope to a point), 30 mm long and about 6 mm wide to
  start (from two lines wide), **Filled solid** with touching rings, and
  10–100% up the print's wall (Nicolaas: "it can end 10 to 100% up the wall of the normal print").
  Nothing of it has been printed yet.
- The plate, copies, box check, pictures and G-code have room for it; the design's own size stays the drawing's. A text
  of several lines gets one on each line, packed.
- The ready list stops a spike that can't be joined and notes one under 3 mm thick or wide.
- For an agent: `set({ spike })`, `status().spike`, `start("cupcake-topper")`.
- Docs for people and agents: when to use a spike and which settings (docs/RULES.md), a worked request with measured
  sizes, times and chocolate (the playbook), and the manual.
- For features: `printLine` and `layerLine` (a line with something added outside the drawing, flat and by layer).
- Engine: `UNB.spike`, `UNB.spikePlace` (`23-spike.js`). New tests E75, A103.

## v226 · 2026-12-30

- **Every G-code export has a picture of what it should print** (Nicolaas: "also include an image file of what it should
  print, maybe from a few angles"): `…-preview.png` in the zip, one sheet with the print from above, at an angle and
  from the front at one scale, the plate with its copies (or the side, for one copy), and its size, layers, needle,
  chocolate and a scale bar. Drawn from the same layers as the G-code, in the chocolate's own colour.
- **And one like a photo** (Nicolaas: "is there a way to allow them to be rendered to a photo image?"): `…-photo.jpg`,
  the print on a table with soft shadows and a slight sheen; the sheet is lit the same way. It needs a graphics card:
  a browser without one (an agent's or a test's, on a server) draws the sheet in the Solid view's look, and no photo.
- A module of its own, `features/printpicture` (`?off=printpicture` leaves it out), through a new moment, `exportFiles`:
  a feature can add files to an export's zip. An agent's `export()` has them in its `bundle`.
- Fixed: `snapshot({ view: "3d" })` of a print the plate packs turned (a wide text, a tall narrow piece) turned it
  further instead of back to the front.
- New test A102. Test prints and the test matrix export as before, without a picture.

## v225 · 2026-12-24

- **Only the smallest size is looked for** (Nicolaas: "it is really only important to find the smallest size"): the
  searches for medium and high detail are gone, with their marks. The Size panel says bigger keeps more detail.
- **A new picture opens inside 40 × 40 mm, as printed** (Nicolaas: "that way you can fit 9 pieces on a layer in the
  box"), or at the smallest that fits when that's bigger; it was medium detail. Patterns, molecules, text and badges
  start at their own sizes, as before.
- The width slider's first half is the smallest to four times it, where most prints are.
- For an agent: `status().size.pickedByApp.mark` is now "inside 40 × 40 mm" or "the smallest that fits".
- settings.js: `defaults.size` takes a box in mm ([40, 40]), "smallest" or a width ("medium" and "high" in an older file: the box);
  `engine.sizeDetail` is now `sizeTolerance` and `movedTolerance`.

## v224 · 2026-12-24

The first module that only makes a drawing, and a faster app (Nicolaas: "build it, leave it on, and then let's see how
we can optimize and cleanup the other modules"):
- **Badge**, a new input: a name, a number or both on a box (words inside) or an oval (words outside), as one closed
  line that never crosses itself. Joins **Hidden**, **Touching** or **Strong**; Sans or Rounded; **Smallest that fits**.
  It's drawn again for every needle and size, not stretched. Nothing of it has been printed yet.
- **One step fits any plain design to the needle** (`UNB.fitDesign`, `21-fit.js`), so the next module only has to draw.
  How to add one: `docs/MODULE-GUIDE.md`.
- For an agent: `set({ badge: { … } })`, `status().badge`, `start("badge")`; ready codes `badge-small`, `badge-apart`.
- **Smallest, medium and high detail are found about three times faster**, the longest wait after opening something:
  ready in 7.6 s instead of 17.5 (Spirograph), 4.2 instead of 8.6 (Labyrinth), 3.4 instead of 5.6 (Theobromine). Same
  answers.
- **Lettering and morph letters are drawn about three times faster**, with the same outlines.
- Cleaner modules: the map and the dimensions no longer list the inputs by name; Molecule, Pattern, Badge and 3D model
  each bring their own card, icon and words.
- `source/bench/fit/` draws sheets of badges with the app's own engine; it replaces `source/bench/badge/`.
- New tests E74 (the fitting: every letter and digit, both shapes, three levels) and A101 (the Badge input).

## v223 · 2026-12-24

Getting ready for modules that make drawings (badges first; plan agreed with Nicolaas, 24 December):
- **An input pushes its own standard tracing settings, and nothing is locked.** A molecule or a pattern used to tick the
  Line panel's own controls, and they stayed that way for the next picture (a spirograph left Allow overlaps on). Now
  each keeps its own set, saved with the design, and a picture's settings are as they were when it's back.
- **Back to standard**, at the top of the Line and Tracing panels: how many tracing settings are changed, one button for
  all of them and a ↺ beside each. It leaves the needle, size, copies and material alone, and Undo brings them back.
- **Tracing** is on the rail for a molecule and a pattern too, so what they push can be changed.
- **`open()` takes an agent's own drawing** (a `data:` picture): it was refused by the link check.
- For an agent: `set({ tracing: "standard" })` and `status().trace.changed`. `start("logo")` goes to the picture first.
- The core no longer names the molecule or the pattern in the inputs an agent can pick, the Line step's words, the
  panel's title, the original in an export or the trace: each says it itself (`label`, `trace`, `original`,
  `doubleAll`).
- **An agent making its own picture** (Nicolaas: "update the agent instructions with guidelines for how it can make its
  own images"): the playbook's new section, `start("drawing")`, and in RULES.md the app's own tools first, a person's
  logo from them, and what a badge is (an exception to rules 3 and 4). Written from six drawings and the FRED / 80
  trials. Also: copies worked out from the cartridge.
- `source/bench/badge/`: the badge prototype the shared step will be built from.
- New test A100 goes through every input that pushes settings, so a new module is covered as it's added.

## v222 · 2026-12-21

A review of everything since v209 (Nicolaas: "look through everything and see if we have missed any big bugs … keep
our code clean, keep the modules well organized and make sure we not accidentally bloated the app"):
- **The lettering check no longer slows the size slider**: it measured the picture again at every size, while
  dragging too. The parts are found at a fixed 100 mm, so they're now measured once a picture (and threshold) and only
  scaled for the size, needle and style.
- **An agent's calls stay with the design they made**: a new picture or text after an agent's work, by a person or
  an agent, starts them again, so they no longer showed up in the next design's steps. A99 checks it.
- **Fill the plate with a print in pieces** no longer greys out Copies (pieces aren't filled).
- Dead code: unused variables in readouts.js, layers.js, config.js and the engine (08-shape, 09-plate, 13-patterns,
  20-morph). A lint of every script in load order finds no undefined names and no unused top-level functions.
- Size: the app's code (without the manual and fonts) is 1.56 MB, 3.6% more than v209, mostly the agent calls.
- web-app/README.md's table of files lists the boxes, dims, live, morph and textline features (five were missing),
  and the manual's build now fails when a script isn't in it.

## v221 · 2026-12-20

- **The agent trials as standing challenges** (item 7): `source/challenges/agent/trials.js` makes the three requests
  of trial 2 through the calls (`start()`, `set()`, `compare()`), writes a report with each option sheet, and compares
  with `agent/baseline.json`, flagging only a real difference (size or chocolate off by more than 5%, a note added or
  gone, a red line, a failed export). Run on request; `--save` keeps a new baseline. The bakery logo is in
  `agent/sweet-haven-logo.svg` (made up for the trials).

## v220 · 2026-12-20

- **Copies over more than one plate** (item 6): more copies than a plate takes are shared evenly over the plates they
  need (12 copies, 10 a plate: two plates of 6, one file printed twice). The plate holds one plate's share; the Plate
  card and the ready list's `copies-dont-fit` note say how many plates and how many on each (`{ asked, plates,
  perPlate }`). For a picture or text printed as pieces, and a 3D shape, it's as before (a plate's worth).
- **Fill the plate** (the Plate card; `set({ fillPlate: true })`): as many copies as fit at the spacing; Copies waits
  while it's on. Saved with the design.

## v219 · 2026-12-20

- **An option sheet built in** (item 4): `compare([{ design, label }, …])` draws the saved options on one picture
  for the owners to choose from: a row each with its name, size and the box it fits, time and chocolate a copy, the
  ready list's notes, the print from above (every option at one scale) and at an angle. The design on screen is put
  back after, its steps as they were (`openDesignData(…, { asIs })`). Agents only, as decided. A69 compares two.

## v218 · 2026-12-20

- **The 3D snapshot shows one copy, facing front** (item 5): `snapshot({ view: "3d" })` takes One copy whatever the
  Whole plate switch says (and puts it back), so options packed differently on the plate no longer come out turned on
  a sheet. A flat print faces front at 65°, turned back by the angle the plate packs it at (copies that fit best
  upside down came out upside down before; checked by eye). A print 15 mm or taller, a cake topper, is shown from the side and a little above (25°), as
  it will stand on the cake. `turn` and `tilt` still set the angle.

## v217 · 2026-12-20

- **Lettering against the needle, before printing** (item 9): the ready list notes a picture's part that's smaller
  than the needle prints well (`small-lettering`): under 12 needle widths tall or strokes under 3 (10 mm and 2.5 mm
  on the 0.84 mm needle, the Recommendations' numbers), with the smallest height and stroke in its data. Measured on
  the picture's parts at the size now (`parts.js` letteringCheck; `pictureParts`, moved from agent.js, is what
  `parts()` answers), and kept until the picture, size, threshold or needle changes.
- **Text pieces by name**: `set({ textLines: "in-place" | "each" | "one" })`, and `status().textLines` says how a
  text's lines print (rule 4: a piece for each line, in place, is the start). Kept in the pieces feature (`addAgentSetting`, and a new
  `on("agentStatusMore")` for a feature's own part of `status()`), so the core names no feature (E58).
- Tests: A69 (the mark at 20 mm gets the note), A98 (textLines).

## v216 · 2026-12-20

- **Starting points as data** (item 2 of the agent plan): `settings.js` `starts`, one entry per kind of piece (a
  logo, lettering in a picture, words, a molecule, a cake topper, a molecule cake topper, a cup), each with its
  settings by `set()` names, what to aim for and why. For agents only: **`start(kind, more)`** applies the settings
  (a cup's vase made first) and answers what to aim for; the size stays the agent's call.
- **RULES.md's Recommendations table is written from that list** by `source/tools/manual.js` (between markers), and
  the build checks every setting's name is one `set()` knows: a number is changed in one place. Chocolate and copies,
  which hold for every piece, are now a short list under the table.
- `status().layers` (and `.ties`) is null while the layers on hand are for an older design: off the Print step they're
  built only when shown, so after a change they described the print as it was. `view("layers")` builds them.
- E14 checks each starting point; A98 starts a molecule topper and refuses an unknown kind.

## v215 · 2026-12-20

- **Every export keeps what made it** (Nicolaas: "capture 1) the gcode, 2) the original images or text or design, 3)
  the instructions that made the gcode, that way we can always go back and fix or update something instead of having
  to start over"). Every export, from the app or an agent, of every kind (G-code, DXF for choc OS, the plotter's SVG,
  a model's view), is one zip: the file first, then the design (`.unbroken.json`), the original, and the steps
  (`…-steps.md`). `export.js` exportBundle and stepsMarkdown.
- **The original as it came in**: a picture keeps its file byte for byte (`controls.js` originalOf; a logo's SVG, a
  photo's JPEG, up to 25 MB), with the design and in the zip; a text or a molecule goes in as `original.txt`. A saved
  design keeps it too (before, only a redrawn PNG or JPEG copy).
- **The steps**: each undo step since the picture (or text) came in, as what it changed ("Needle: 18G → 16G"), from
  `history.js` designSteps; an opened design brings its own steps with it. An agent's calls that change the design are
  kept in order (`agent.js`), and written as code in the steps file.
- **`replay(design, changes)`**: a design made again with a change, from the design's own settings.
- The plotter's SVG and a model's view now download as a zip too (the SVG inside it). The engine's `UNB.zip` takes
  binary files.
- Tests: A99 (the bundle from the app and from an agent, the SVG byte for byte, the steps, replay, a text's
  original); the tests that read an export take the file from the zip by name.

## v214 · 2026-12-20

From the walk-through of what helps agents (claude/agent-improvements-plan.md, item 3):
- **Every line of the ready list has a code** and its numbers: `status().ready` is `[{ level, code, text, data }]`,
  so an agent reads `copies-dont-fit` with `{ fit, asked, plates }`, not the words. Every code is registered with
  `addReadyCheck(code, level, what, fix)` (state.js; the core's in export.js, the features' beside their own checks),
  and a line without a registered code says so in the console. 34 checks.
- **The manual's Reference lists every check**: its code, level, what it means and the usual fix, built from those
  calls by `source/tools/manual.js`.
- **Levels** (Nicolaas, 20 December 2026): not every copy (or piece) fitting one plate is now a **note**, not a red
  line: it says how many plates they need, and the file has a plate's worth. **A line that crosses itself** is a note
  too. One copy too big for the plate stays red.
- **An agent never exports past a red line** (RULES.md rule 1): `export()` with `anyway` is refused (`not-allowed`),
  and `notReady` gives each red line's code.
- Tests: A98 (every line coded; 60 copies are a note with the plates and export; `anyway` refused); A97 exports its
  morph without `anyway`.

## v213 · 2026-12-20

- **Copies start 15 mm apart** on the plate (was 5 mm; Nicolaas, 20 December 2026): `settings.js` defaults
  `copySpacing: 15` and the Plate card's Spacing between copies. Designs saved with their own spacing keep it. Fewer
  copies fit a plate at the new spacing.

## v212 · 2026-12-20

- **Rules and guidelines** (Nicolaas, 20 December 2026): cake toppers are sized to fit the box, about 120 mm on their
  longest side (a soft size: a bigger one is a conversation with the owners); **each line of text is its own piece**
  (a rule; the app already starts that way, `textLines: "in-place"`); and a new **Recommendations** table: the
  starting point for a logo, lettering, words, a molecule, a cake topper, chocolate per copy, copies and a cup, from
  the trials.
- The playbook's topper uses `fitInside: [120, 120]` (the print's outside) instead of a height less a needle width.

## v211 · 2026-12-20

- **Boxes are a list, not a number in the code** (Nicolaas: "a place where we have a list of boxes with dimensions,
  today we only have the one box, but in the future we can have additional sizes"): `settings.js` has `boxes`, each
  with an id, a name and the room inside (`widthMM`, `depthMM`, and `heightMM` if the depth matters). Today one: the
  Box 5 × 5 in (125 × 125 mm, 50 mm deep). Add a box there and the app checks it too; an empty list switches the
  checks off. E14 checks each entry.
- **The box check is a feature of its own** (`features/boxes/boxes.js`, `features.boxes` in settings.js, `?off=boxes`),
  joining the core through two moments: `readyDesign` (export.js: what a feature checks about the design itself) and
  `boxFit` (agent.js). The hard-coded `BOX_MM` is gone from export.js.
- `status().box` is now `{ fits, box: { id, name, widthMM, depthMM, heightMM }, fitsIn: [ids], sizeMM: [w, d, h] }`:
  the smallest box the print fits (or null), every box it fits, and its size with the height once there are layers.
  A piece fits either way round; the height counts when the box gives one. The ready list's note names the box.
- Docs: RULES.md (rule 2 points to the list), Printing, Files and settings, AGENT.md. Tests: A98 adds a second box and
  checks the print fits that one; A61 records the feature switched off.
- **Agent trial 2** (`docs/AGENT-TRIAL-2.md`): a logo, a text and a molecule cake topper run through the calls. The
  playbook now makes a molecule (and a molecule topper) in centerline on the 16G, offers fewer copies when a plate
  can't take them, and tries Sans and Script for words. Fixed on the way: `set({ fitInside })` says in `adjusted`
  when the print can't come down inside the box (a text's readable letters), and `status().layers.chocolateML` is one
  copy for pieces too (it was the whole plate).

## v210 · 2026-12-20

- **Rules and guidelines in one place** (Nicolaas: "a section specifically for rules and guidelines, that way we have
  one thing to update"): `docs/RULES.md`, a page of the manual and a file beside the app (`manual/RULES.md`). The
  playbook, the calls and the agent system point to it; `llms.txt` and `guide()` (now with `rules`) list it first.
  New rules from the owners of Melt and Molds: **pieces up to 125 × 125 mm fit a nice box** (larger ones need extra
  handling: a soft limit), and **words and molecules go through their own generators**, not a traced picture.
- **The box in the app**: `status().box` says whether the print fits (`BOX_MM` in `js/export.js`), and the ready list
  notes a piece bigger than the box (a note, never a red line).
- **Ready means done.** A change waited a moment before its work started (150–600 ms: the layers, the picture, the
  text, the pieces, the plotter's page, a morph's check, a photo), and the app said ready in that gap, so an agent
  could read the old layers as the new ones; a short job between two checks could pass unseen too. Those waits now
  go through `later()` (`js/ui.js`) and count as working, and any work starting turns `body[data-state]` to working at
  once (`appStir()`). The morph's own engine and a molecule's lookup count as working too.
- **The agent calls, cleaner and safer** (`js/agent.js`):
  - calls run one at a time, in the order made;
  - `set()` checks every name and value before changing anything (a value out of its control's range or not one of
    its options is refused with what it wants), refuses two sizes at once (`widthMM`, `heightMM`, `fitInside`,
    `letterHeightMM`), and answers `adjusted`: each number the app changed from what was asked;
  - every call is awaited, and answers `ok`, or `ok: false` with `error: { code, message }`; a call made wrongly
    throws an Error with a `code`. **Breaking:** `parts()` and `snapshot()` now answer a promise; `status().layers` is
    an object of numbers (the readout's words are its `text`); `open()`'s failure is `{ ok: false, error }`;
  - `set({ molecule: "caffeine" })`: a molecule by name, example or SMILES (features can add an early setting:
    `addAgentSetting(name, apply, { check, read, early })`);
  - the 3D snapshot always puts the view, its angle and the step back, and waits for the layers themselves rather
    than a line of the ready list;
  - `parts()` reads the ink with the trace's own threshold; `status().lastExport` covers the plotter's SVG too.
- Test A98 (each of these; the ready check fails with the fix taken out); A69 awaits `parts()` and `snapshot()`.

## v209 · 2026-12-01

- **Agents find the playbook from the app** (Nicolaas: "make it easy for agents to find the playbook when they are
  pointed to the app"): `llms.txt` beside the app (the usual place an AI looks on a site) points to the agent
  playbook, the calls and the manual, each a plain markdown file (`manual/AGENT-PLAYBOOK.md`, `manual/AGENT.md`,
  `manual/MANUAL.md`). The page's head links it (a description, `rel="help"`, `rel="alternate"` and a comment), the
  console says it on load, and `window.unbroken.guide()` gives the links; `status()` names it. All built by
  `source/tools/manual.js` and held current by E73; A69 reads guide() and fetches its links.
- **The agent playbook rewritten** for clear instructions: six rules, an eight-step loop (ask little, pick the kind of
  piece, read the picture, make options, show them as printed, refine, judge, deliver), a table of kinds of piece
  with their settings, what each warning means, and two worked requests (the Gateway topper, the 25 mL cup).

## v208 · 2026-12-01

- **A 3D snapshot shows the print as it will look** (Nicolaas: "the presented images are the printed ones, not the
  line work, as the other ones are closer to real"): `snapshot()` of a vase, morph or model read the line view's
  canvas, under the 3D layers view's own, so it came back as thin lines. It now waits for the layers and reads the
  solid view: each line a lit bead of chocolate. The playbook says to show options as printed.
- **A flat print at an angle** (Nicolaas: "for things like this it should also show the prints at a slight angle to
  show depth"): `snapshot({ view: "3d" })` shows a picture or text in layers solid, tilted 65° (from the front, a
  little above), so a cake topper's height shows; `turn` and `tilt` set the angle. The view is put back after.
  Tests: A69 takes one, A97 checks a 3D snapshot is solid.

## v207 · 2026-12-01

- **3D shapes through the agent calls** (Nicolaas: "let's start by building out the app calls", for an agent making a
  cup 80 mm tall with an interesting shape): `make(what)` taps the 3D menu as a person does ("vase", "morph", "vase
  from line", "morph from line", "relief", and "2d" / "2.5d" back); `set()` takes 33 vase settings by name (the
  starting shape or the profile's points, height, the shape from above and at the rim, twist, lean, texture,
  movement, rim, and `vaseWidthMM` last, scaled until the cup is that wide as printed) and 8 morph settings (two
  letters, the font, where the change starts and ends, the turn); `status().shape` says what came out; `snapshot()`
  of a 3D shape is the 3D layers view as printed, with its size. A relief's own rows are still only on screen.
- **How much a vase holds**, for reference (Nicolaas: a cup that holds 25 mL, "the volume is only for reference"):
  the vase's hint says "holds about 34 mL" once a base closes the bottom (inside the wall's bead, above the base),
  and `status().shape.capacityML` gives it to an agent. Without a base the hint says it's open at the bottom.
- **Options kept and brought back**: `save()` gives the design as data (File → Save design's file) and `load(design)`
  puts it back, so an agent can hold several options and switch between them.
- **Features add their own calls**: `addAgentSetting` and `addAgentCall` (state.js), and `on("agentStatus")`, so a
  feature's settings come and go with it. The manual's Reference lists them with the core's, and E73 holds AGENT.md
  to every one.
- **Gap between lines: 0 to start** (was 0.5 mm; Nicolaas): lines start a needle width apart, centre to centre
  (0.84 mm with the 18G). Raise it in Line → Spacing when neighbouring lines run together.
- Tests: A97 (a cup and a morph made through the calls). With no gap to start: A01 opens with none; A03 types its
  0.5 mm; A31 sets 0.5 mm (its checks were measured with it); A25 asks for 30 copies to run past a cartridge (the
  leaf now starts smaller).

## v206 · 2026-11-30

- **A manual, in the app** (Nicolaas: "write a manual to use the app that gets updated every time we make changes and
  can be accessed from the app"): the **?** at the top right (or the ? key) opens it beside the picture, at the page for
  the tool that's open; search finds a word across every page. 16 pages: start here, the screen, inputs, tracing, the
  line and its size, material, printing, 3D shapes, pen plotting, files, the agent pages, a reference and what's new.
  `?help=page` opens it from the address. A feature (`help`): `?off=help` takes it away.
- **Written once, read three ways**: the pages are markdown in `docs/manual/` (`manual.json` lists them and the tools
  each explains); `node source/tools/manual.js` builds `web-app/manual/manual.js` for the app and
  `web-app/manual/MANUAL.md`, the whole manual in one file for an agent. AGENT.md and the agent playbook are pages of it
  as they are. The **Reference** (the settings `set()` knows, the calls, the examples, the features, the rail's tools)
  and **What's new** (the newest entries here) are written from the code, never by hand.
- **Kept current by the build**: test E73 fails when a setting, call, rail tool, feature or example has no place in
  the manual, a link between pages goes nowhere, or the built files are behind; `build.js` builds the manual first.
- **The agent system, planned** (manual: The agent system): the runner (Unbroken in a headless browser behind an MCP
  server, its tools built from the Reference), the agent for Nicolaas first, then hosted with a review queue, the
  storefront later, and the browser-free core last; what the app still needs for it.
- Tests: E73; A61 has the help feature. Two tests brought up to date with v203–v205 (both failed on v205 too): A59
  opens the Profile tool before dragging the profile, and picks Spiral again on the skull cup (a new example starts
  from its own settings), where a pair of base layers that pinches in two gets rings; A75 reads the Size header as
  width × depth, then the height.

## v205 · 2026-11-29

- **The whole plate, fast** (Nicolaas picked "a faster whole-plate view"): with 4 copies or more, the 3D layers view's
  Solid draws one copy's beads once, as a picture, and puts it down at every copy's place, the back ones first
  (`plateStamp`). 60 copies of the face, 30 layers: a redraw 1.2–1.4 s → about 10–40 ms; the picture is kept while
  the view pans or the layer stays. It looks as before (A95: under 1 % of pixels apart). Playing the drawing still
  draws every bead.
- **Height in the Size card** (picked "one Size box with a height"): on a printer the Size card shows Width × Depth ×
  Height, the print's whole size in one place, its Height the same as in Layers (either one moves the other), with the
  layers it makes. The Size step's summary reads W × D × H. None on a plotter's page, nor for a vase or a morph (theirs
  is in their shape).
- **Leftover-state sweep, finished** (picked "finish the leftover-state sweep"): all 156 pairs of the 13 examples, the
  plotter ⇄ printer round trip for each, and saving then reopening a design (also across a plotter and a printer):
  only the morph's two end marks were left behind after another design; now cleared. Everything else came back as
  opened fresh.
- Tests: A95, A96.

## v204 · 2026-11-29

- **Height means one thing** (Nicolaas: "I think we are using height multiple ways and it can be confusing"): how tall
  a print stands, up from the plate: in Layers, the vase and the morph. The other heights are renamed:
  - Size: Width × **Depth** on a printer's plate (a plotter's page keeps Width × Height); the Fit box W × D.
  - Text: **Letter size** (was Letter height), Line spacing × letter size.
  - Machine, chocolate, the test matrix: **Layer thickness** (was Layer height), in labels, hints and messages.
  - Relief: **Raised from** Smooth · Steps · Shapes (was Height from the source).
- Tests: A93 checks the words.

## v203 · 2026-11-29

Leftovers from the last design (Nicolaas: "Check for other bugs like this and let's fix some of them"). A sweep opened
pairs of examples, round trips through 2D and 2.5D, and Undo across examples, and compared each with the same design
opened fresh. Found and fixed:
- **The Skull cup opened as the vase or the morph** when one of them came first: the example kept the model in use.
  It now loads the skull itself.
- **An open tool kept the last design's parts** after Undo to a different kind of design (back to a vase with the Art
  tool open, the vase's whole card showed instead of its Kind). The open tool's parts follow the design after Undo and
  after an example (`mapPartsSync`).
- **Text's "made from its strokes" mark stayed** after a model or picture: it now holds only while text is the input.
- Checked and fine: the 2D ⇄ 2.5D round trips from a picture, the lettering, a pattern and a molecule.
- Tests: A94.

## v202 · 2026-11-29

- **Fixed: Layers and Height missing from a 2.5D print** (Nicolaas: "where do I [add] layers on the 2.5d print? … The
  2.5d is just a 2d line pulled up"). A vase or relief opened earlier left the page marked as a vase, which hides the
  STL-only rows, Layers and Height among them, for the picture or text that came after. The mark now holds only while
  the model is the input, and Height and time is shown again whenever the input changes.
- Tests: A93.

## v201 · 2026-11-29

- **Examples and Input as small menus** (Nicolaas: "the input and examples menus are huge let's make them more
  consistent with the 3d menu"): each opens beside the rail, level with its button, like the 3D menu: small headings,
  tiles of an icon and a word or two, what each is in its tooltip. Every example has an icon (a feature's example
  brings its own: `addExample(…, icon)`); Open… and Start over sit under Yours. A tap outside or Esc closes them.
- **The drawing pad is clear** (Nicolaas: "make it have a transparent background, it currently looks white"): no white
  sheet, the grid shows through, the ink in the page's own colour (light in dark mode).
- Tests: A92; A81 closes the menu with Esc.

## v200 · 2026-11-29

- **Live or on a press** (Nicolaas: "a toggle for rendering in real time or only on a button press … for more complex
  shapes"): a Live switch beside Trace. Off, a change to the settings waits; the orange ▶ Update shows how many are
  waiting and works them all out in one run, from the earliest stage any of them needs. A new picture, text or example
  and the app's own follow-ups still run at once; an agent's `unbroken.set()` applies at once. Kept on this device.
  Its own module (features/live, `?off=live`); the core only asks `hold` before a change runs and says `launch`.
- Tests: A91; A61 scores live 3.

## v199 · 2026-11-29

A clean-up pass (Nicolaas: "make the engine more efficient and keep it as modular as possible … more robust, remove
unused code and clean it up").

- **Faster text line**: each join between letters is worked out in the box round its two pieces, and joins and slits
  are stamped straight into the grid instead of a distance transform of the whole grid each. Happy Birthday on two
  lines: 3.7 s → 1.7 s; one line: 1.5 s → 1.0 s.
- **The engine keeps its recent answers** (worker.js): the same trace, prep, size marks, sweep, text line or vector line
  asked again (an example opening traced its picture four or five times over) is answered from the last 8, by a
  fingerprint of the call.
- **Morph letters at least 17 mm** (MORPH_MIN_CAP; was 14): a sweep of every character found some that didn't make at
  14 (I J O S U 8 in Chocolate; C D I N S U 0 in Desert). A letter that comes out as two outlines at one grid (Desert's
  8 at 17 mm, Grand's D at 18) is tried again a little finer and coarser: every character in all three letterings now
  makes from 16 mm up. **Desert text** has its own smallest height (18.5 mm, the same letters at text size): below it a
  Desert text fell back to being traced from a picture.
- **Text made from its strokes hides the tracing's own settings** (Path, Loose ends, Stroke ends, Crossings, Optimize
  tracing): they don't apply when nothing is traced; with All settings on they show greyed, saying so.
- **Removed**: the morph's predrawn shapes (UNB.morphShape, MORPH_SHAPES, the vase's naming of them; dropped from the
  app on 28 November), two unused names (dimsSay, LINE_SUB), CSS for classes nothing uses (.construction, .panel-tools,
  .vhead, .mo-grid, .dims-sep), the abandoned big-morph trial scripts and their logs (source/bench/morph-trial/big),
  and the morph trial logs.
- **Fixed: the app could stay on "working" for good** after a change made while the number of terms was still being
  picked (e.g. text after a relief from a photo): the finished run left the busy mark for the sweep, and a sweep whose
  pick was no longer wanted never cleared it. The sweep now clears it whenever nothing else is queued.
- Every module still switches off cleanly (A61: all 17 at the top level).
- Tests: E72 (every morph character at 17 mm, Desert text at its smallest height, the text line's speed); A85 (17 mm).

## v198 · 2026-11-29

- **Input has its own tool and tray** (Nicolaas: "The input tile should have its own toolbar icon and tray"): Input
  sits on the rail under Examples; its tray shows Picture, Text, Pattern and Molecule as tiles (with Make a relief), and
  picking one closes it and opens the Art tool on that input's settings. The Art tool no longer holds the Input card.
  In 3D there's no Input: a shape's kind is the 3D Kind. The rail is a little tighter under 880 px tall, so it still
  reaches Print… on an iPad.
- **Text shown as its strokes** (Nicolaas: "it seems like it makes an image and then draws it"): since v195 a text for
  a printer is made straight from the font's strokes, but its preview was still the blurry picture the old trace read
  (4 px a mm, thick strokes). It's now drawn sharp and thin from the strokes (12 px a mm). The Chocolate lettering is
  still traced from its picture. Letters join a little closer to the baseline (its lowest tenth of a capital).
- Tests: A90; A31, A32, A33, A38, A41, A60 pick inputs from the tray.

## v197 · 2026-11-28

A bug hunt (Nicolaas: "I think it is worth looking for bugs"): every example through every tool and 2D · 2.5D · 3D,
every control on every panel pushed to its end, and edge cases of the newest parts.

- **An emptied text** left the old line on screen, ready to export. Now the line goes with it (pipeline.js `lineGone`).
- **2.5D from a 3D shape with no line** (the skull, a vase or morph example) opened an empty picture. It now offers
  Draw this view, as 2D does, and goes on to 2.5D with the drawing; with a line from before, straight back to it.
- **A morph's lettering changed took two undos**: the turn the check finds is now part of the same step, and one copy's
  centred position on the plate (it follows the design's size) is no undo step of its own.
- **A height typed far past the printer** (500 mm) sliced a model into thousands of layers and crashed the page. Height
  and Layers now stop at the printer's reach (settings.js buildHeight, 160 mm), and say so.
- Found, not changed: the Whole plate 3D view of dozens of copies is slow and heavy (35 vases: about 18 s, 300 MB).
- Tests: A89.

## v196 · 2026-11-28

- **Desert for text, in place of Dune Rise** (Nicolaas picked it of three): Dune Rise's thin capitals read badly (an A
  with no bar, B as 3, ? as P, & as 6). Desert, the morph font made from the same face, is a text font now: its
  letters' outlines filled and printed, as a morph's are, with the morph's ways in, joined along the baseline,
  lowercase set in capitals, its H as tall as the letter height asked for. A design saved in Dune Rise opens in Sans
  and says so.
- **Script and Bad Script** keep to a bigger smallest height (Nicolaas: "Bigger smallest size"): measured from the
  letters typed, as before (about 30 and 35 mm for Happy Birthday with the 0.84 mm needle); with Measured off, 12 and
  14 stroke widths (were 8 and 10). Below that their small loops fill in and their strands run together.
- The text line keeps every letter whole: an opening that would cut a piece of a letter off isn't made (another way
  is tried, or the counter filled); strokes outside the layout's box (a script capital's swash) fit on the grid; each
  line of text joins along its own baseline.
- Tests: A88 (Desert), A52 and A57 (Desert in place of Dune Rise).

## v195 · 2026-11-28

- **Text made from its strokes** (Nicolaas: "the text is just not that clean"), a module of its own
  (`features/textline/textline.js`; `?off=textline` traces it as before). A text for a printer was drawn as a picture
  at about 4 px a mm, thinned and traced: ramps where letters joined, notches, wobble. Now the line is built straight
  from the font's strokes (`UNB.textOutline`, the morph's outline engine in a ribbon mode, on a 0.05 mm grid): each
  stroke a ribbon the line runs round, its two sides one line spacing apart; the font's polygons made smooth first,
  corners kept.
  - Round letters open **at the top** (Nicolaas picked it of four: bottom, next to the stem, top, shortest).
  - Letters join along the baseline (lowest 15% of a capital); the joins are the line's connectors, shown as such.
  - A dot on a stalk to its stem. Lines printed apart, as before; as one piece they join at their left ends.
  - Letters at least two line spacings apart (one ribbon, one gap); words three.
  - A selection or erasing, a pen plotter and the Chocolate lettering are traced as before.
- Tests: A88; A61 has textline on its scoreboard. Bench: `source/bench/text-line/` (the line, the four openings).

## v194 · 2026-11-28

- **Layers**, a count in the Layers tool's Height and time (Nicolaas: "we need to be able to change the height by
  adding layers"): the print's layers, base included, with − and + a layer at a time; the Height follows (layers ×
  layer height), and typing a Height still sets the layers. Not for a 3D model, whose height leads.
- **Morph lettering per end** (Nicolaas: changing the font "resets the other side. I would prefer if it fails and I
  adjust it"): each end keeps its own lettering (`pad.bottom.font`, `pad.top.font`); the picker sets the end of the
  open tool (Top or Bottom) and shows its lettering. If the new letters don't fit, that end says so and the other
  stays as it was. A morph from before keeps its one lettering for both ends.
- Tests: A86 (Layers), A87 (lettering per end).

## v193 · 2026-11-28

- **Mirror**, on the morph's Bottom and Top (Nicolaas: "one of the letters/sides have to be mirrored for it to make
  sense and be read from both sides"): the end flipped left to right about the canvas's middle. The bottom is read from
  below, so letters there read the right way round only mirrored. The canvas shows the end as it prints, seen from
  above; what's drawn on a mirrored end is kept the other way round, so it stays under the pencil. Kept with the
  design (`pad.bottom.mirror`, `pad.top.mirror`).
- Tests: A85 mirrors an R at the bottom.

## v192 · 2026-11-28

**Icons and few words** (Nicolaas: "we should have icons and limited words for the things we want to do … keep the
menus and cards as clean as possible"). What each thing does is its tooltip now.

- **3D menu**: tiles, an icon over a word or two, under From this line (Vase, Morph, Relief) and New (Vase, Morph,
  STL file…). **2D from 3D**: Draw this view, Your picture. Each item has a `data-item` key (vase-line, morph-line,
  relief, vase, morph, stl, draw-view, back).
- **Morph**: Draw and Letters with a pen and an Aa; Undo stroke and Clear as icon buttons; Change says Starts, Ends,
  Pair, Turn top, Auto turn, Twist, Lean. A morph's Kind tool no longer shows the STL's line drawing rows.
- **Kind** (Vase · Morph · STL file) and **Input** (Picture · Text · Pattern · Molecule) with icons, no second lines.
- **Picture**: Camera, Image…, Draw (with icons).
- **Edit tools**: Select, Erase, Start, Draw, Crossings, Paths, with icons.
- **Examples**: each tile its name; the header Examples.
- **Empty screen**: Start with a picture; drop or paste one, choose a file, or try an Example.
- **Print**: the morph's line says Morph: Prints (turned 20°); the old G-code notice (v95) is gone.
- Tests: A83, A84, A85 and A60 pick menu items by `data-item`; A38 checks a notice only when there is one. 149 of 149 pass.

## v191 · 2026-11-28

**The morph's letters** (Nicolaas: "improve the morph fonts … allow a way into the letters like A and B to make it
more clear what they are"; "get rid of the swirl font … evaluate the Dune font").

- **Ways into the letters**, picked letter by letter: each counter is cut straight out in a direction of its own, as a
  stencil opens it, instead of the shortest way (which made B read as 3 and closed some letters up):
  A down (its crossbar split), B and 8 top and bottom, D through its stem, O, Q and 0 at the top, P and R under the
  bowl, 9 to the left; 4 and 6 as they were. The same in every lettering (`UNB.MORPH_WAYS`; a cut can also start from
  a point of the counter, `[degrees, across, up]`). Checked: every character into the next still prints at 20 mm in
  Chocolate and Desert; in Grand all but R→S (47 mm).
- **Desert** in place of Swirl: made from Dune Rise (Fontswan, SIL OFL 1.1; its licence in
  `docs/licenses/Dune_Rise-OFL.txt`), at weight 30. Its letters are its own (A without a crossbar, D a half circle).
  Checked: every digit from a pebble, heart, square and star; 31 of 36 neighbouring characters into each other at
  20 mm (the rest 25–38 mm). A design that used Swirl opens in Chocolate.
- The morph's messages no longer show in the other end's tool (setting their class dropped the rail's part-off).
- Bench: `source/bench/morph-trial/ways/` (the sheets and options), `fonts/dune.js`.
- Tests: E71 uses Desert.

## v190 · 2026-11-28

From Nicolaas ("we don't need two morph things … we don't need the stl skull example in that menu … click around to
see what UI improvements can be made"):

- The 3D menu has one **A new morph** (its Bottom and Top are each drawn or lettered, so letter to letter is the same
  morph); the skull cup is no longer in it (it's in Examples).
- A vase's or a morph's first tool shows its **Kind** only (Vase · Morph · STL file): a morph showed the vase's
  Profile, Shape from above and At the rim there, which it doesn't use. (A node's part can depend on the design.)
- The morph's **Lettering** and **Solid letters** show only in the Bottom or Top whose end is letters.
- Lean: its slider says **How far sideways** (it said Rim moves sideways, under Lean).
- The empty screen says Examples is on the rail (it's no longer at the top of it).
- Engine: a letter's counters can be opened in a direction of its own (`UNB.MORPH_WAYS`, `opt.ways`): each counter cut
  straight out that way, as a stencil does (an A's crossbar split). Not switched on yet: the options are with Nicolaas.
- Tests: A62 (a vase keeps one shape bottom to rim; a shape at the rim is a morph's), lib/app.js opens the tool that
  shows a row's part.

## v189 · 2026-11-28

**The morph, drawn** (Nicolaas: "get rid of the predrawn outlines and make it so you can draw your own. The
combinations should be a draw or letter for the bottom and draw and letter for the top. You just set the size of the
canvas"; "drop all shapes, let's keep it simple and just follow the walls"; "rotation is still good").

- **Bottom** and **Top** are each **Draw** or **Letters**, on one canvas seen from above:
  - Draw with a pencil, a finger or the mouse: a closed stroke is a shape, an open one a line made a wall's width
    (2.4 spacings); pieces are joined and holes slit open, as letters are (`UNB.morphDrawing`, the letter pipeline's
    outline step made shared: `morphOutline`). Undo stroke, Clear.
  - Letters fill the canvas (80% of it), at least 14 mm tall: a word grows the canvas to fit, and says so.
  - Each canvas shows the other end dashed, to draw one to the other, and the outline that prints in the accent.
- **Size**: the canvas (20–150 mm) is the piece's size (everything on it scales with it), and the height.
- **The walls follow the ends**: both are kept where and how big they were drawn (the canvas's middle is the axis:
  `UNB.vaseLineLoop(x, y, about)`, `plan.keep` in 17-vase.js), and the wall runs straight between them. No profile, no
  rim, no ready-made shapes or patterns in the morph (the engine still has them).
- **Change** as before: where it starts and ends, Corners or Evenly, the turn with Auto, twist and lean.
- A new morph: a drawn round bottom and A on top, 40 mm, 20 mm tall. Make a morph from this line puts the traced line
  on the canvas as the bottom (the canvas made to fit); Use as the top shape, as the top.
- The design keeps the canvas (`vase.pad`); a morph saved before opens with its ends drawn on one.
- Trials (`source/bench/morph-trial/draw/draw.js`, 20–25 mm tall): a drawn circle (centred or off-centre), a heart,
  a zigzag line and two separate circles into A, a zigzag, a heart or a circle all print.
- Tests: A85 (new: the canvas, drawing with the mouse, an open line, Undo stroke, letters and the canvas growing, the
  canvas's size, A into B solid, saved and opened again, an old morph, ready list, G-code, Make a vase, ?off=morph)
  replaces A79, A80 and A82; A81 and A84 follow. 149 of 149 pass.

## v188 · 2026-11-28

Nicolaas: "we do need to be able to morph from one letter to another letter, and we should add numbers. Then also do
the rest of the list" (not M2).

- **Numbers in the morph**: 0–9 in all three letterings (Swirl's and Grand's made from Lobster and Playfair as their
  capitals were: `source/bench/morph-trial/fonts/digits.js`), in the Top and Bottom Letters fields.
- **One letter into another**: the 3D menu's *One letter into another* and the new **A into B** example start a morph
  with A at the bottom and B on top (type your own; the morph is named "morph A to B"). The Bottom's Letters field now
  says it's for a letter or a word.
  Trials (`l2l.js`, `l2l-wide.js`, 20 mm letters, 20 mm tall):
  - every letter into the next prints in every lettering (Swirl's Z→0 needs 30 mm); every digit into every other
    prints with Solid letters in all three (with open counters: Chocolate 77 of 90, the misses mostly to or from 6);
  - 60 random letter pairs: Chocolate 60, Grand 57–59, Swirl 59;
  - two-digit numbers (18→19, 29→30, 99→00…) print with **Solid letters**, 60 mm tall; a failing letter-to-letter
    verdict now says to use Solid letters.
- **2D from 3D** asks: **Draw this view** (the model tool's hidden-line drawing of the preview's angle, as the picture
  to plot) or back to your line (only when there was one: an example opened straight into 3D has none).
- **3D Kind**: the 3D model card is called Kind, and reads Vase (or Relief), Morph, STL file.
- **Examples** grouped: the lines (2D · 2.5D), then the full shapes (3D: the skull cup, the wavy vase, A into B).
- The chosen D's tooltip says what the design is ("2.5D … Now: a picture, 1 layer: no base · 0.30 mm each").
- **Cartridges**: a morph's verdict says "✓ Prints · needs N cartridges" when it takes more than one (from the
  preview's laps; the Print screen's ready list says it too).
- Going back to 2.5D from the plotter is one Undo step with its size put back.
- The morph's verdict and From above hide when the art is no longer a morph (after Draw this view).
- Already so, checked: 2.5D starts at one layer; each kind's Layers tool shows only what it uses (a vase: Base, its
  floor, no Infill; an STL: Walls, Infill, Support), so Infill and Base stay where they are.
- The rail's tools are a little shorter on a landscape iPad (under 880 px tall), so a picture's rail, Layers included,
  reaches Print… with the D's above it.
- Tests: E71 (digits, letter and number morphs), A84 (A into B, Kind, digits, Draw this view, the skull's 2D menu,
  the grouped tray); A83 and A60 answer the 2D menu; A35 counts 13 examples; A74 reads Relief; A79 uses # (digits
  morph now); E58 lets dims read the morph. 151 of 151 pass.

## v187 · 2026-11-28

- **The D's are in the tool rail** (Nicolaas: "instead of putting the D in the header … put them in the tool bar"): 2D
  (Plotter), 2.5D (Layers) and 3D (Shape) are their own group at the top of the rail, above the tools, so what it is
  comes first and its tools follow under it. The chosen one is tinted and outlined (a filled button in the rail is
  the open tool). The 3D menu opens beside the rail. The header is back to the name and the print's name.
- On a landscape iPad (under 880 px tall) the D's show their names only, so a morph's rail still fits down to Print….
- Tests: A63 (layout, both iPad sizes), A83, A12, A60, A61, A81.

## v186 · 2026-11-28

From walking through v185 on the site (every kind: 2D plot, 2.5D print, a vase, a morph and a relief from the line, a
new morph, the skull cup, and back):

- **3D in 3D opens the menu** (a new vase, a new morph, an STL, the skull cup): starting another full shape no longer
  means going back to 2.5D first. A second tap closes it.
- **The print keeps its size** through 3D and the plotter: the leaf at 37.9 mm comes back at 37.9 after a vase, a
  morph, a relief or a plot (it came back at 48.3: the 3D shape's width, or the size set while the plotter's strokes
  were still the line).
- Tests: A83 (the menu in 3D, the width back from a relief, 2D from 3D). 

## v185 · 2026-11-28

**2D · 2.5D · 3D** (Nicolaas, 27 November 2026: organise the app by what it makes; relief is 3D, a one-layer print
is 2.5D). The plan is docs/DIMENSIONS-PLAN.md.

- The header says **Make: 2D · 2.5D · 3D** where it said For: Print · Plot. 2D is a line for a pen plotter, 2.5D the
  line in layers for a printer, 3D a full shape.
- **3D** opens one menu for every full shape: a vase or a morph from the line you have, a relief from it, a new vase,
  a new morph, an STL file, the sample skull cup. The scattered ways in (the 3D model tile, Make it 3D, Make a vase /
  morph from this line, Relief) are folded into it.
- Going back from 3D to 2D or 2.5D brings back the line you had; each keeps its own size (the plotter's page fitting
  no longer carries over to the printer).
- A full shape opened while plotting (an example, a file) goes to the printer; 2D from a model is still Draw this view.
- 2.5D shows Layers on the rail, as 3D does.
- Under 1000 px wide the chips show their names only.
- Morph: the verdict says "Checking…" as soon as anything changes (an old "Prints" no longer stays up while the new
  check waits), and a word that doesn't fit says to start from a heart, star or pebble, or use Solid letters.
- `?off=dims` gives back the For chips and the old ways in.
- Tests: A83 (new); A12, A60, A63 click the 2D · 2.5D chips; A17, A31, A62, A66, A75, A79, A81 reach the folded 3D buttons (lib/app.js); A61, E58 know the module. 149 of 149 pass.

## v184 · 2026-11-27

**Big morphs (M1)** (Nicolaas, 27 November 2026: the morph on bigger prints, 125 mm tall, pattern to pattern and
full words, a limited set that works; words over two lines, the lines touching). The trials are in
docs/DIMENSIONS-PLAN.md §7 and source/bench/morph-trial/big/.

- **Words at the top:** up to 4 letters on a line, or 5 over two lines (type a "/"), the lines touching and centred.
  A word raises the height to about its width (60–150 mm) and grows a small bottom to about its size. Heart, star
  and pebble → LOVE, Moore → LOVE, pebble → HAP/PY print 72–125 mm tall.
- **Solid letters** (Top): every counter filled, an O a solid shape. That's what makes word to word and two-line
  words print.
- **Letters at the bottom** (Bottom): word to word (HOPE → LOVE, MOM → DAD), at the top's size and lettering.
- **Patterns** in the Bottom and Top grids: Moore at three levels of detail and the spiral, plain and twisted
  (`UNB.MORPH_PATTERNS`, `UNB.morphPattern`). A pattern's end is made wide enough for its channels. Moore → Moore,
  fine prints 125 mm tall.
- The check's time budget grows with the morph (up to 3 minutes for a big one; it runs in the background).
- Changing either end keeps the wall's shape between them (a straight wall stays straight; no more pinch or bulge).
- Engine: `UNB.morphLetter` takes a word or two lines (`UNB.MORPH_MAX` 4, `UNB.MORPH_MAX2` 5) and `solid`.
- Tests: E70, A82; A79 (a 7 is left out of the Letters field as it's typed); A80 counts the pattern buttons; E25 skips quoted text. 148 of 148 pass.

## v183 · 2026-11-27

Small things from clicking through every tool of a picture, lettering, a pattern, a molecule, an STL, a vase and a
morph, for a printer and a pen plotter (Nicolaas, 27 November 2026):

- **No empty tools on the rail.** For a pen plotter's separate strokes, Math and Size had nothing in them, and Fills
  nothing for the art as drawn: they aren't on the rail then (a node's `off()`, map.js), and come back when they apply.
- **The Size readout is one short line:** "×1.3 smallest · line centre 37.0 × 32.7"; the tilted box is in its hover
  text.
- The folded Image prep's arrow has room beside its title; Tests' Best strip row sits in line with the rest.

## v182 · 2026-11-27

Twelve UI improvements from trying v181 (Nicolaas, 27 November 2026: "i like all of these"):

- **Layers, for a vase or a morph:** no Infill and no second Height (Profile has it), since a vase is printed lap by
  lap. A too-short warning is now one line ("66 of 66 layers are too short to take 20 s, even at the slowest speed")
  with the fix that works here, **Allow 13 s per layer**. The other ways (bigger, more copies, a filled base) and how
  the path is made are written under it.
- **No Trace switch for a 3D design** (a vase, a morph, an STL), and no stray divider in the toolbar.
- **The morph's verdict on the preview:** ✓ Prints, Too short: about … mm, or Checking…, top right. Tap it for Change.
- **From above:** a small view in the preview's corner with the bottom (grey) and the top (coloured) drawn over each
  other as they print (`UNB.vaseEnds`), so Turn and Pair can be judged.
- **Lettering as pictures:** Chocolate, Swirl and Grand each show the letter in that lettering.
- **One shape picker:** in a morph, Circle, Polygon, Star, Flower (and Flat at the bottom) are buttons at the start of
  the shapes grid, drawn like the rest. Top's choice is just Letter (or Shape / Drawing).
- **The Examples tray puts the open panel away**; closing it without picking brings the panel back.
- **The Morph / Vase node shows the design first;** where the input comes from (Picture, Text, …) is last, without
  the drop zone (dropping on the page still works).
- **Image prep folds away while it's off**; its heading opens it (it opens itself when something in it is on).
- **The 3D preview fills its view:** fitted across to the model's widest, any way round, and up and down to its
  height as tilted (it was fitted to a sphere round it). An iPad held upright shows it about a third bigger.
- Tests: A81; A12, A32, A39 and A44 open the folded Image prep from its heading; A79 and A80 pick shapes from the grid. 146 of 146 pass.

## v181 · 2026-11-27

Cleaning up the tool panels (Nicolaas, 27 November 2026: keep cleaning up the UI; desktop and iPad only):

- **A tool's panel shows only that tool.** Bottom, Top, Change, Profile and Rim (and a vase's Shape, Texture,
  Movement…) no longer repeat the 3D model card's heading, its STL / vase / morph switch and its size: those stay on
  the design's own node (Morph, Vase), with all its settings. The size and movement note ("… mm across") is on
  Profile and Movement only. A panel row can belong to several tools (`data-part="a b"`, map.js).
- **A morph's Change has everything about how it goes from bottom to top:** where the change starts and ends, how
  the shapes pair, the top's turn and Auto, then **Twist as it rises** and **Lean** (they were on Bottom), and the
  verdict last, as a green ✓ (prints) or an orange note (too short).
- A morph's Profile has no line drawing of the view (it's with all the settings, on Morph).
- Top no longer says the letter three times; the ready-made shapes are **More shapes**, after the built-in ones.

## v180 · 2026-11-27

From trying v179 on the published site:

- **A ready-made shape's button is lit only while it's the bottom.** After Circle (or any of the vase's own shapes),
  the shape's button stayed lit and the row still named it. **Shape** still brings it back. A80 checks it.

## v179 · 2026-11-27

Shapes and lettering for the morph (Nicolaas, 27 November 2026: lots of basic shapes for the top or the bottom, drawn
cleanly, not all symmetric, gone over one by one; and other fonts, fancy ones, so there are options):

- **18 ready-made shapes**, each drawn and approved one by one: square, triangle, pentagon and hexagon (every corner
  rounded 2.5 mm on a 40 mm shape), a hand-drawn heart, a chubby star, a pebble, a crescent, a cloud, a soft gear, a
  gem, a plus, a rainbow, a bell, a round tree, a fir, a bolt and a speech bubble (`UNB.MORPH_SHAPES`). **Bottom** and
  **Top** each have a grid of them: tap one to put it there. The top's button then says **Shape** and both name it;
  a shape at the top is named in the print's name ("morph star").
- **Lettering for the letter: Chocolate, Swirl or Grand.** Two new morph fonts (`source/engine/morph-fonts.js`):
  **Swirl**, a script made from Lobster, and **Grand**, a high-contrast serif made from Playfair Display Black (both
  SIL Open Font License; the changed versions have their own names). Each is drawn bold enough that its thinnest
  stroke prints, every counter given an opening the morph makes into its slit. Every character of both morphs from a
  pebble, a heart, a square and a star at 20 mm, but Swirl's G and Grand's C and G from the pebble (the check says
  so). The lettering is kept for the next letter and when the design is opened again.
- Small fixes: "Fine-tuning" is called **Machine** everywhere; a relief's rail says Relief; a leftover height sync
  removed (controls.js).
- Tests: A80 (the shapes at the bottom and the top, the three letterings, each printing); A31 allows the printed width
  within 1 mm.

## v178 · 2026-11-27

From trying v177 on the published site:

- **A morph is named a morph:** the print's name, the file's and the preview's label say "morph A" (they said vase).
  A feature can name a vase it makes into something else (`ask("vaseName")`, model.js).
- **The design preview keeps a morph's laps apart, as the print does** (it showed the middle laps before they were
  untangled). Not for a lap of more than 2,500 points, where that held the page up for seconds
  (`UNB.vaseLapPoints`).
- **A detailed drawing at the bottom no longer stalls the check for minutes.** Keeping a lap apart uses 20 rounds of
  spacing (as good as 80 on all 112 letter morphs tried, in half the time); turns too tight are rounded only near
  where they are; and the check stops trying turns after 20 s, saying so ("a detailed shape is slow to check") with
  the height that would print. The Shapes & text drawing into an A: an answer in about 25 s, was minutes.

## v177 · 2026-11-27

The morph as its own design (Nicolaas, 27 November 2026: all the morph's things in one place, shape to letter first;
the vase stays vases):

- **Make a morph.** The 3D model card has **Make a morph** beside Make a vase: a letter on top of the vase in use (or
  a new one), 20 mm tall, no texture or movement. The rail then says **Morph**, with only a morph's tools:
  **Bottom** (the shape on the plate), **Top** (a letter first, or a shape, or a traced line), **Change** (where it
  starts and ends, how the shapes pair, the top's turn with Auto, and whether it prints), **Profile** and **Rim**.
  Make a vase turns it back into a vase.
- **A drawn or imported shape into a letter.** The Line tool's **Make a morph from this line** puts the traced line
  at the bottom, at its own size, with the letter on top. **Use as the top shape** (there while a morph is in use)
  puts it at the top instead. Bottom says so for a shape you draw or import.
- **A vase is a vase.** Its Shape tool has no shape at the top with the morph on (that's the morph's Top).
- **Changing the top no longer resets.** A shape at the top after a letter now replaces it (the letter used to come
  straight back), and a letter after a shape keeps the height, profile and bottom (it used to start over at 20 mm).
  Drawing brings back the traced line last at the top.
- The rail's design tool can be named by a feature (`ask("artKind")`, map.js).
- Tests: A79 walks the new layout (Make a morph, the rail, the top changed and back, the bottom, Make a vase, a traced
  line at the bottom and the top).

## v176 · 2026-11-27

The morph (Nicolaas, 26–27 November 2026: one shape at the bottom changing into another at the rim; trials in
docs/MORPH-PLAN.md):

- **A letter at the rim.** The Shape tool's **At the rim** has **Letter**: one capital letter, ! or ?, and the vase's
  shape changes into it as the wall rises. The letters are the Chocolate lettering made into one closed outline each
  (counters slit open where choc OS opens them, so the line goes in, round and out again). The first letter makes the
  vase 20 mm tall, with no texture or movement; **Letter size** moves the rim.
- **A traced line at the rim.** **Use as the rim shape** on the Line tool, beside Make a vase from this line (a vase
  is made first if there isn't one).
- **Every rim shape pairs corner to corner** and each lap is kept a spacing apart, so the wall doesn't twist or cross
  itself on the way. **Change starts / ends**, **Pair the shapes** (Corners or Evenly) and **Turn the rim shape** are
  new rows on the Shape tool.
- **Auto finds a turn that prints**: no turn, then 20°, 45°, 90° and 180°, the smallest that prints. The panel and
  the ready list say whether the morph prints, and when it's too short, the height that would; **Turn it over** shows
  when the other way up prints.
- **A drawing at either end is followed through the middle.** A vase pushes anything nearer the middle than 1 mm
  out; a drawing was exempt only at the bottom, so a letter at the rim of a star was pushed out of shape.
- **The stacking check searches the whole lap below** for a morph, whose laps no longer pair share for share once
  untangled (it reported steps of 30 mm that weren't there).
- Tests: E68 (the engine), A79 (the app), A61 (the morph switched off); the test browser's favicon request no longer
  counts as a page error.

## v175 · 2026-11-26

From the v174 browser check (a logo with a transparent background, swapped):

- **A transparent picture's soft edges and thin lines stay as dark as they are.** Scaling a picture down for a relief
  averaged each small block with the transparent background read as white paper, and a soft edge was already mixed
  with it, so a thin dark line or a letter's edge read light and rose when swapped (11 slivers on the test logo).
  The background is now left out of the average and the paper taken back out of the soft edges; only the logo's
  genuinely light-grey ring rises when it's swapped.

## v174 · 2026-11-26

From testing v173 (Nicolaas, 26 November 2026: the Solid view doesn't show reliefs off, and a relief should know a
transparent background from white in the art):

- **The Solid view shows a relief's shape.** Each bead is shaded by how far it steps out from the layer below as well
  as by which way it turns, so an overhang faces down and a step back faces up: a raised part's top and bottom edges
  catch the light or fall into shadow (before, they shaded like the wall round them). It helps every print a little
  (the skull cup's facets read more clearly). Worked out once per print; 16 shades instead of 10.
- **Light** (View menu): **Front** (mostly from in front, as before), **Raking** (low across the wall, the way
  reliefs and coins are photographed) or **Auto** (Raking for a relief, Front for the rest); **Light from** turns it
  round the screen. Both are kept in the browser.
- **Transparent backgrounds in a relief.** A picture with transparent parts keeps them beside the white version
  everything else reads, and a relief makes them the bare wall whatever its style, swap, direction or taps. Swap out
  and in on a transparent badge raises its white inside as a coin, not the background; white art on a transparent
  background starts swapped, so it stands out straight away. A coloured background still frames the art as a panel.
- The camera's "choose a photo" fallback puts a transparent picture on white first (the clean-up read it as black).
- Tests: A78 (the light, the slope, four badges: transparent, white, blue, white art on transparent); E67 adds
  transparency. Fixtures: `badge-*.png`.

## v173 · 2026-11-26

Reliefs from any flat source, with their own height controls (Nicolaas, 26 November 2026: image manipulation for
reliefs, kept simple, with an inset to tap like the Ties card's; plan in docs/RELIEF-PLAN.md):

- **Make a relief from a picture, a text or a pattern.** One button, on the Input card's **Make it 3D** row (the
  Picture card's and the Line tool's buttons are gone). Made again, from the same source or another, the relief keeps
  its shape and settings and takes only the new source (a plaque's height follows the source). A text is drawn again
  from its layout without the joins along the baseline (they're for the trace).
- **Height from the source**, one choice with one slider: **Smooth** (greys as a slope; Contrast), **Steps** (2–6
  flat Levels), **Shapes** (each dark shape one height with a Rounded edge). A logo or drawing (nearly all black and
  white) starts on Shapes, a photo on Smooth, text and patterns on Shapes. **Line width** for a text's or pattern's
  strokes starts under the narrow gaps between them, so letters and a pattern's lines don't run together.
- **The inset**: the relief's face as it will print, lit so raised and pressed parts read. In Steps and Shapes each
  part is outlined; tap it to press it in, again to leave it flat, again to raise it back (kept with the design,
  through Undo). A part that can't reach its depth is outlined in orange, and the readout says how wide and tall a part
  must be at this depth; specks smaller than the bead are circled. **Swap out and in** replaces Light parts stand out.
- **Softening follows the depth.** Along each layer the relief was softened 1.3 mm whatever its depth, which flattened
  strokes narrower than about 2.7 mm (a text's letters barely stood out). It's now just enough that the line turns no
  tighter than about two thirds of the bead: 0.65 mm at 1 mm deep with the 0.84 mm needle, 0.86 at 2 (the engine's
  turn check: 1.1 and 0.68 mm turns against the 0.42 it asks for). The Soften edges slider is gone.
- Strength up the wall is hidden for a relief (it's a vase's).
- Code: the relief is its own feature (`features/relief/relief.js`, switchable in settings.js, needs the vase) and
  engine part (`19-relief.js`: `UNB.reliefHeight`, `UNB.reliefGrid`, `UNB.reliefShort` …); the vase joins it through
  four moments. `texture.kind` is `"relief"` and its image `texture.source`. vase.js is 224 lines shorter, 17-vase.js
  188. The Ties card and the relief share `insetCanvas` (ui.js).
- Tests: E67 (the styles, a text's strokes, specks, taps, what can't be printed), A77 (logo, text, pattern and photo,
  taps through Undo, made again keeping the shape, a design file); E65, E66, A72–A75 follow the new names and button.

## v172 · 2026-11-25

From a third walkthrough on an iPad-sized screen (Nicolaas, 25 November 2026; he picked the shared tools pinned to
the rail's foot):

- **The rail's shared tools keep their places.** Line, Size, Drawing, Math (or a 3D object's Layers), Material and
  Print… sit at the rail's foot, in the same places whatever the art is; the art's own tools (Grey levels and
  Tracing for a picture; Profile, Shape, Texture, Movement and Rim for a vase) are at the top under its button. Before,
  Size moved with the art and was easy to miss (a tap landed on Math).
- **Design comes back where you were.** From the Print or Plot screen, Design reopens the design tool open last
  (it opened Line, or Material).
- **The files' name follows the art.** The name box's hint names a 3D model, a vase or a relief (it kept the text or
  pattern before it, e.g. "now: happy-birthday" for the skull cup).
- **Text starts From above** on the Print screen, the way lettering is easiest to check (until you turn the view
  yourself).
- **The empty start** has no faint corner label (the start message says what to do), and Trace and Play drawing are
  greyed until there's something to trace.
- Wording: the start screen says Examples is at the top of the rail (not "on the map"); position, overhang and E per
  mm point to Machine and Material (they said Fine-tuning, a card no longer on the rail).
- Tests: A76 (the rail's places for a picture, text and a vase; screenshots in results/rail-*.png); A60 opens Line
  before Print… and comes back to it.

## v171 · 2026-11-25

The interface on an iPad, from a second walkthrough (Nicolaas, 25 November 2026; he picked one size and one layout):

- **One size: the print as it comes out.** The Width and Height boxes, the Size header, the slider's marks, the
  smallest-size hint, the size notes and the Pattern card's Width are all the chocolate's outside edge, square to
  the plate, the same as the Plate card. The preview's dashed box is that box, upright ("as printed"). The line's
  centre size and the tilted smallest box are a note in the Size card. (Inside, sizes are still the drawing's width;
  the agent API's widthMM keeps its meaning and its snapshot adds asPrintedMM.)
- **The rail stays at the left.** Print and Plot are laid out like the design: rail and panel at the left, preview at
  the right. The Tools bar under the preview keeps its place on the design's screens, greyed where its tools don't
  apply (Picture, Grey levels, nothing traced), so the preview no longer changes size.
- **Big enough to tap.** On a touch screen every button, dropdown, number box, switch and checkbox is about 40 px or
  more, steppers 40 px, sliders with a tall hit area, the ready list's links and the notices' close too. Card
  headings are bigger everywhere.
- **Math shows its working** in its panel (it was empty: its fold-out stayed shut with its header hidden), the series
  a term to a row so it fits the panel.
- Make it 3D shows only with a picture; Grey levels says what it does under its slider; quiet rail buttons (Tracing)
  no longer look switched off; the preview's Plate tab is **Top view** (the Plate panel keeps its name); the empty
  start says what to pick; Height shows one decimal like Width; Play speed only in the Drawing tool; a one-layer print
  has no layer slider; the Tests matrix's button stays on one line.
- Tests: A75 (an iPad-sized window with a touch pointer; screenshots in results/ipad-*.png); A13, A21, A31 read the
  size as printed where it is shown, A38 and A60 follow the greyed Tools bar and the rail at the left.

## v170 · 2026-11-25

Fixes from a walkthrough on an iPad-sized screen (Nicolaas, 25 November 2026: a relief, a vase, a pattern and text):

- **A relief's note follows its Direction.** Under the picture it said "its dark parts standing out" whatever was
  picked; now standing out, pressed in, or mid-grey on the wall (dark out, light in), and the other way round with
  Light parts stand out.
- **Make a relief from the Picture card.** The Picture card has **Make it 3D: Make a relief from this picture**; it
  was only at the bottom of the Line step, under a heading called Make a vase (now **Make it 3D** there too).
- **A relief is called a relief.** The 3D model card's switch says **A relief** instead of Make a vase, and the
  Input card names the relief (it kept the model before it, e.g. sample skull cup).
- **The font style tabs pick a font.** Tapping Script (or Plain, Rounded, Display) when the font in use isn't one
  switches to the first that is and can write the text; before, it only reordered the list and kept the font.
- **The size says when it jumps.** Letters raised to the smallest readable size by a font or text change bring a
  note ("Letters made bigger, 20.0 → 35.1 mm tall…"); a new pattern style whose size is much bigger or smaller
  than before says so once it settles ("Spirograph: 107 mm wide (was 35)…"). Toasts can stay up longer.
- Tests: A74.

## v169 · 2026-11-25

- **All settings (View menu).** Settings for another kind of art (a picture's, text's, a 3D model's, a vase's, an STL
  model's) no longer have to disappear: with **All settings** ticked they stay in the settings panel, greyed and
  unchangeable, each saying when it applies ("Only for STL models: a vase or relief is built from its profile, not
  sliced" under Support, Walls and Cut off for a relief; "Only for 3D models" for text). Off by default; the browser
  remembers it. The steps on the rail still follow what you're making (Nicolaas, 25 November 2026: Support and
  Overhang couldn't be found for a relief).
- `web-app/js/showall.js`; the hiding rules in app.css apply outside the settings panel as before.
- Tests: A73.

## v168 · 2026-11-25

- **Reliefs go in as well as out: Direction.** Texture, Picture, **Direction**: **Out** (as before: the dark parts
  stand out), **In** (pressed into the wall, like an engraving) or **Both** (mid-grey stays on the wall, the dark parts
  come out and the light parts go in, for photos and shaded pictures). **Depth** is always black to white, so Both goes
  half the depth each way and its edges turn no tighter than Out (at the full depth each way a 2 mm relief turned at
  0.29 mm, tighter than the bead). Pressed in on a plaque, the front and back stay at least 1.5 mm apart (with the
  picture on both, each face gets half the room); round a wall, no deeper than half its reach (Nicolaas,
  25 November 2026).
- Engine: texture `dir` ("out" | "in" | "both"), `UNB.vaseReliefInMax`.
- Tests: E66; A72 sets the Direction.

## v167 · 2026-11-25

- **"Something went wrong" says where.** The message now always names where the error came from: a file and line in
  Unbroken (`pipeline.js:240`), a browser extension, or, when the trace has no web address, **not in Unbroken's files**
  with the first frame as the browser gives it (e.g. `user-script:4:1201`) and "try another browser". Before, an error
  from code a browser adds to the page (Edge on an iPad: `undefined is not an object (evaluating
  'n.isForSelection')`, after taking a picture or tracing a drawing) showed no place at all (Nicolaas, 25 November 2026).

## v166 · 2026-11-24

- **Reliefs on a polygon: the picture on a face.** On a polygon (a triangle, a hexagon…) the picture now sits on one
  flat face, centred, never round a corner: Texture, **On**: Face 1 (the one toward the front), Face 2, … (anticlockwise
  seen from above), or **Every face** (a copy on each wall). Before, it was placed by angle like a round wall, so on a
  triangle it sat 30° off the front face and bent round a corner (Nicolaas, 24 November 2026).
- **Turn the picture** (round walls): where the picture starts, moved round the wall in degrees.
- Changing the shape, or a polygon's sides or rounding, keeps the picture's width on its face (the profile scales).
- **Soften edges** starts at 1.3 mm (was 1): at 1 mm a picture 60 mm wide turned tighter than the 0.84 mm bead.
- Engine: texture `faces` ("one" | "every"), `face`, `turn`, `place` ("around": a polygon wrapped by angle as before).
- Tests: E65, A72.

## v165 · 2026-11-24

- **Reliefs: a picture standing out from a wall printed upright.** On the Line tool, **Make a relief from this
  picture** turns the picture (as Image prep makes it, cropped to its dark parts) into a wall the needle builds layer by
  layer, each layer's line pushed out where the picture is dark, so the picture shows in light and shadow on the wall.
  It's a vase underneath (the 3D model input, Make a vase), so every vase tool works on it:
  - **Shape: Flat** (new): a plaque, a front and a back a few millimetres apart joined by round ends, one closed line
    round, so it stands stiff (**Front to back**, 10–40 mm, 10: at least 10, Nicolaas). Or any round shape: a cup with the picture wrapped
    round it (**Round the wall**: how far round one copy goes, 50%).
  - **Texture: Picture** (new): **On** the front, the back (it reads the right way from behind) or both; **Depth**
    (2 mm); **Soften edges** (1 mm: the line curves in and out of a raised part no tighter than the bead); **Light
    parts stand out**.
  - Each layer leans out or back no more than 90% of the overhang a bead holds (Fine-tuning's **Overhang per layer**,
    a third of the bead when empty: 0.25 mm a layer with the 0.84 mm needle), and follows it and the layer height when
    they change; so a raised part's top and bottom are short ramps, its sides sharp. Going between flat and round keeps the picture's width.
  - Starts as a plaque its face as wide as the drawing, 10 mm front to back, tall enough for the picture, the picture
    2 mm out on the front. The model, the files and the label say relief.
- Engine: vase plan `plaque` (`thick`), texture `picture` (`picture`, `sides`, `span`, `invert`, `slope`, `soft`,
  `margin`).
- Tests: E65, A72.

## v164 · 2026-11-24

- **Fill gaps too narrow for the needle** (Line step, Tracing: an outline for a printer; on). Paper narrower than the
  line spacing plus the line's width (2.2 mm for the 0.84 mm needle: a W's notch tips, the sliver between two serifs,
  between a thin and a thick stroke) can't take the two walls an outline puts there: they were squeezed in, pushed
  apart and wobbled. It's filled before tracing (a grey opening, a disc half that width), so the outline sweeps round
  in one smooth line; wider gaps and thin dark strokes stay. The width comes from the size the working resolution was
  picked for, so it changes only when the resolution does. Designs saved before keep it off. Found on the Gateway City
  Big Band logo ("why are the W's lines wavy?").
- Agent API: `set({ fillNarrowGaps })`.
- Engine: `UNB.fillGaps` (`11-stages.js`), and `stagePrep`'s `fillGap` (px).
- Tests: E64.

## v163 · 2026-11-24

- **Ties, by hand** (Print: Ties). The card draws the line with its ties: blue for the ties, grey dashes for ones left
  out inside a letter, orange dashes for ones you took away. **Tap a tie** to take it away (no other tie moves in
  beside it), **a faded one** to bring it back or add it, **a gap** to add the shortest tie across it, whatever the
  rules. Green: ties your taps added. **Reset ties** goes back to the rules. The taps are kept with the design and
  undo; when the line itself changes they're set aside (the card says so). For the Gateway City Big Band logo the
  taps reproduce Nicolaas's pick of 22 ties exactly.
- **Stands up (cake topper): row to row first.** For a piece printed flat and stood on its edge: ties up and down
  (one row to the next, the legs to the letters) carry the weight, so they're placed first; one across counts as
  three times its length.
- Agent API: `set({ tiesStandUp })`; `status().ties.leftOut`.
- Engine: `UNB.ties` options `addAt` and `stand`; it answers `skipped` (with why), `tapped` and `missed`.
- Tests: E63 and A71 cover the taps and standing up.

## v162 · 2026-11-24

- **Ties** (Print step, Layers: **Ties**, a chip under Print): more connectors for a large print. The trace holds a
  drawing's separate parts (letters, rows, an arch over them) together with as few connectors as it can, a single
  strand each, and a tall wall held on by one strand flexes and snaps. **Tie the parts together** adds short struts
  across the open gaps between the parts, the full height of the walls: two strands side by side, out from one part
  and back, spliced into the walls' line so it stays one continuous line that never crosses itself. They only cross
  gaps that open to the outside (not a letter's closed bowl), join one part to another (not across a letter's own
  notch or opening: a W's V, an E's arms; **Inside a letter too** allows those) and leave the trace's own connectors
  be. **Longest tie** (2–20 mm, 7) and **Ties at least … apart** (4–40 mm, 10). The trace and a base are left as they are; the card says
  how many ties and how much line they add. Off by default; for a printer's whole design (not a text's pieces, a 3D
  model or a pen plotter). Made for the Gateway City Big Band logo (150 × 210 mm, Outline), to stand up as a cake
  topper: Nicolaas went through the first 32 ties and took 10 away, 7 of them across a letter's own notch, so those
  are left out now, each still keeping its place so no other tie moves in beside it: 22 ties, 19 of them his, +0.20 m a
  layer, 98 → 103 min at 10 mm.
- Agent API: `set({ ties, tieMaxMM, tieEveryMM, tiesInsideLetters })`, and a base: `baseLayers`, `baseDensity`, `basePattern`,
  `baseCover`, `baseTurn`; `status().layers` (the layers' readout) and `status().ties` (`{ count, addedMMPerLayer }`).
- Engine: `UNB.ties` (`18-ties.js`; `leaveOut` and `only` choose ties by place). The layers ask a feature for the walls' line (`wallLine`) and a key
  (`layersKey`).
- Tests: E63, A71.

## v161 · 2026-11-24

- **A picture in pieces** (Print step, Plate card: **Picture**: One line / Pieces, a file each; docs/PICTURE-PIECES.md).
  Its parts, found the way a logo is laid out (bands one above the other, then groups side by side within them: a
  mark, a word, a tagline; `js/parts.js`), are each traced on their own, all at the picture's one scale, and Export
  G-code saves **a G-code file for each piece** in one zip (`logo-1_084_3x.gcode`, `logo-2_084_3x.gcode`), Copies
  being copies of each piece. **Split at gaps of** (0.5–10 mm) sets the empty gap that separates parts one above the
  other; side by side, a gap wider than a fifth of their height. Off by default: a picture stays one line unless
  Pieces is picked (decided 23 November 2026).
- Agent API: `set({ pieces: true, splitMM })`, `status().pieces`, and `export("gcode", { download: false })` answers
  `files` for a picture in pieces.
- Engine: `UNB.zip` takes a list of files too.
- Not yet (in the plan): pieces drawn with Select area, tapping to merge or split, each piece's readout on the Line
  step. Pieces are traced from the whole picture's working image, so a part with very thick strokes can come out
  thinner than when it's selected and traced alone.
- Tests: A70.

## v160 · 2026-11-24

- `unbroken.parts()`: groups side by side split where the gap is wider than a fifth of their band's height (at least
  4 mm), not a fixed 4 mm, so a big word's letters stay one part (+Jakarta at 140 mm came apart as "Ja" and "karta").

## v159 · 2026-11-24

- **The agent API** (`js/agent.js`, `window.unbroken`): an agent or a script drives the app through the same controls
  a person uses, without reaching into the app's own functions, and every call waits for the app and answers with
  plain data:
  - `open(url)`: a picture from a link;
  - `parts()`: the picture's parts the way a logo is laid out (bands one above the other, groups side by side within
    them), each with its box, size and typical stroke width in mm, to hold against the needle;
  - `select(box)`: trace one part (or the whole picture again);
  - `set({ … })`: settings by name (size, style, threshold, needle, copies, name …), applied in order;
  - `optimize({ keep })`: Optimize tracing, answering what it changed;
  - `snapshot({ pxPerMM })`: the printed line from above at a fixed scale, as a PNG, for option sheets;
  - `export("gcode" | "dxf" | "svg", { download })`: save the file, or get its text;
  - `view()`, `status()`, `whenReady()` as before.
  web-app/AGENT.md lists them; docs/AGENT-PLAYBOOK.md says how an agent works with them, now with the difference
  between several small pieces (best at about 10 mm tall each) and one large decorative piece.
- Tests: A69 drives the test logo through every call.

## v158 · 2026-11-24

From the second agent trial (the +Jakarta logo):

- **Fixed: "ready" before a linked picture arrived.** With `?src=`, the app said it was ready (empty) while the
  picture was still on its way, so `whenReady()` returned too early. A picture loading from a link or a file is
  working now.
- **Fixed: Optimize tracing showed the last run's result while starting.** Until the picture was read, the previous
  run's message and Accept stayed on screen and the app didn't count as busy, so a new run could be taken for done.
  It's busy, with the old result cleared, from the click. Accept and Undo also hide their buttons.
- **The ready list wraps a long line beside its mark**, not under it.
- Tests: A68 checks both fixes.

## v157 · 2026-11-23

- **Fixed: the preview's "as printed" label ran off the edge** when the box reached the right side of the view (the
  Polimeks logo showed "as"). It now sits over the box's left side, kept on the canvas.
- **Fixed: a warning dot on Print… straight after a trace.** v156's check of how much of the picture the line misses
  refreshed the ready list before the layers were built, so it said "Layers still being worked out". It now leaves
  that to the layers.
- Tried on the live site: the Polimeks logo from its Wikimedia link (`?src=`) now comes in at 1600 × 685 px in its own
  shape and traces with the thin ring round the "P" (817 terms, 64.4 mm, the line missing under 1% of the picture).

## v156 · 2026-11-23

Fixes from the first agent trial (docs/AGENT-TRIAL.md: the Polimeks logo from a link to G-code, pointing and
clicking), which help people as much as agents:

- **A picture from a link.** The Picture card has a link box (paste a link, Open link); a link to a picture pasted
  anywhere on the page opens it too, and `?src=https://…` in the page's address starts on it. Works when the site lets
  other pages load its pictures (Wikimedia and most image hosts do); when it doesn't, the label says to save the
  picture and choose the file.
- **Fixed: an SVG with only a viewBox** (most logos) came in at the browser's default 300 × 150, stretched. It now
  comes in at 1600 px on its long side, in the viewBox's shape.
- **The app says when it's done.** `<body data-state>` is loading, empty, working or ready, and the corner label is a
  live region (a screen reader reads the new trace's numbers). `window.unbroken.status()` gives what's on screen as
  data (the trace, the size, the ready list, the last export) and `window.unbroken.whenReady()` waits for it.
  `web-app/AGENT.md` lists these and the controls an agent uses.
- **The ready list says more:**
  - when the app picked the size for a new picture ("Size picked for you: medium detail, 58.1 mm wide"), until you
    set one;
  - far-away parts the trace left out;
  - how much of the picture the line misses: the share of the picture's dark parts more than a line spacing from
    the line (from 8%: "thin or light parts may be missing. Try Optimize tracing (Line, Fit)"). The error readout can't see
    this: it measures the line against the strokes that were traced;
  - when more than 2.5% of the line is pushed off the drawing to keep the spacing.
- **Readouts that say what they measure.** Optimize tracing reports **Line to picture** (against the whole picture),
  not "Closer to the image", so it isn't mistaken for the error readout. The Size card's line reads "the line itself
  … mm", with a tip on how it differs from Width and Height. The preview's dashed box says **as printed** (the
  smallest box round the printed line, needle included); when that box sits at an angle it says so ("smallest box at
  16°"), where it used to say "tilted", which read as if the drawing had been turned.
- **Optimize tracing moved to the top of the Fit card**, from under the error chart, and the ready list points to
  it when the line misses part of the picture.
- **From above** in the 3D layers view: straight down on the plate, to check lettering by eye.
- **A chosen option is clearer**: the picked side of every two- or three-way switch (Centerline / Outline, the views,
  One copy / Whole plate) has an accent outline.
- **Fixed: an export's message stayed after the design changed** ("Exported polimeks-90mm…" while a new trace was on
  screen). It clears once the design, name, copies, width or needle changes.
- Select area's hint says the preview now shows the whole picture.
- Tests: A68 checks these with a test logo (`source/tests/lib/fixtures/mark-and-word.svg`).

## v155 · 2026-11-12

- **Fixed: a round hole in a vase made from a line, when its top is narrower.** Every vase kept its wall at least
  1 mm from the middle, pushing any point closer out onto a 1 mm circle. A labyrinth's line runs right through the
  middle, so narrowing the top brought part of it that close and the push cut a round hole in it. A vase made from a
  line now follows the line all the way in. E62 checks it.

## v154 · 2026-11-12

- **Fixed: the Shape panel shifted when you changed Rounded.** A vase made from a line has a long shape name in the
  panel's header ("the traced line (Labyrinth), as traced, rounded 84%"); it widened the panel past its edge, so
  everything moved each time the value changed. Long header values are now cut off with "…". A66 checks it.
- **Start over in the File menu.** A full reset: the first tap asks ("Tap again to clear it all", the menu stays
  open), the second opens the app as it first opens, with no design and every setting back to its default. It was
  only on the Examples tray before (still there too). Test A67.
- **Fixed: a big print looked wrong in the 3D layers view.** With many points (a 75 mm labyrinth vase: 800 000) the
  view drew only every 20th or so point of each lap, which cut the labyrinth's corners into a jagged mess though the
  G-code was right. It now drops only the points a straight run doesn't need (within 0.02 mm, more only if it has
  to), so every corner and every layer is drawn.

## v153 · 2026-11-12

- **Use the last traced line is gone** from the vase's Shape tool: a vase is made from a trace by pushing it, with
  the Line tool's **Make a vase from this line**. Drawing shows among the shapes only for a vase made that way, so
  you can go back to it after trying a star or a polygon. A62 now makes its drawing vase from the Line tool.

## v152 · 2026-11-12

- **Make a vase from this line**, on the Line tool. The traced line itself, exactly as traced, becomes the vase's
  shape from above, at its own size, straight up, with no texture or movement, and the vase's Shape tool opens saying
  which line it's made from. Before, a vase was pulled from the Shape tool ("Use the last traced line"), so it wasn't
  clear the trace was used, and it took the line's outside edge on a coarse grid, rounded, on the example's bulb with
  waves: a labyrinth came out notched and messy. A long plan (a labyrinth's line) also gets a finer table and more
  points per lap, so its corners and gaps are kept. Tests E62 and A66.

## v151 · 2026-11-12

- **A base is solid under the whole drawing.** A base under a pattern (a labyrinth) came out as a few rows here and
  there, for two reasons. The fill only went into areas the line closes off, and most of the space in a labyrinth
  opens to the outside; the Base card's new **Fill** setting, *Whole outline* (the default), fills out to the
  drawing's convex outline, with rings in corners too small for a row (*Only what the line encloses* keeps the old
  fill). And after the fit, keeping a solid fill's rows a full row spacing apart set off a chain of pushes across the
  packed rows that bent the whole layer into waves; they're now kept 0.8 of a row spacing apart. Test E61; E20's
  closest gap for a solid fill is 0.78 line widths (was 0.85).

## v150 · 2026-11-11

- **Draw your own works from the empty start again.** The "Start with a picture …" message stayed over the drawing
  pad, so the pad couldn't be seen and every stroke landed on the message instead. It now steps aside while a tool
  is in use on the preview. Test A65 draws from the empty app with real pointer input.

## v149 · 2026-11-11

- **Icons for what it's made for**: the For chips have one each (a printer's nozzle over the plate, a pen plotter's
  pen), and Print… / Plot… and the output's own tool use the same one. On an upright iPad the tagline gives way to
  the chips (the version stays).
- **Where an error came from**: "Something went wrong" now ends with the file and line it happened in
  (" · in pipeline.js:212"), or says when it came from a browser extension's script rather than the app, so a
  failure on the iPad can be traced.

## v148 · 2026-11-11

- **The tool palette** replaces the map across the top. The picture fills the window; a rail of tools at the left
  holds the design (Start from, the art and its own tools, Line, Size, Drawing, Math, Material) and each tool opens
  its settings as a panel beside it (tap it again, ×, or Esc to close it: the picture takes the room back).
  **Print…** / **Plot…** at the foot of the rail opens the output's own screen, with its tools on the right (Plate,
  Machine, Layers, Tests, Export) and **Design** to go back. A 3D object's Layers are on its design rail too.
- **Start from** has Open a file… and **Start over** (tap twice: the app opens again as it does at first).
- **Drawing** and **Math** are tools of their own: Play with its speed and the circles, and the series, terms and
  error score, each in its own panel.
- **Nozzles come with the printer.** Each printer in `settings.js` has its own nozzle list (the choc mate 2's needles,
  14G–27G, are now in its entry), what it calls them (the menu's label: Needle, Nozzle …) and the one to start with.
  Picking another printer swaps the menu: the same nozzle if the new printer has it, else its default, else the
  nearest size; a custom width stays. The top-level `needles` list stays as the shared one, for a printer without
  its own (and older settings files).
- **A printer's own G-code**: besides its start and end lines, a printer can have lines at the start of each layer
  and before and after each copy (`layerGcode`, `copyStartGcode`, `copyEndGcode`, with `{layer}`, `{layers}`, `{z}`,
  `{copy}`, `{copies}` and `{needle}` filled in). All optional; the choc mate 2 needs none, and its files are
  unchanged.
- **Adding a printer is one entry**: the commented example at the end of the printer list now has every key,
  explained, with its default; only the id, name and plate are required. The 3D tab's printer table lists its
  nozzles and which extra G-code it has. Tests E60 (the G-code lines) and A64 (the example printer switched on, the
  menu swapping and its lines in the file).

## v147 · 2026-11-10

A sweep for bugs and crowded screens: every example, every step of the map, at phone, iPad and desktop sizes (test
A63 keeps it that way).

- **The map on a phone**: the steps show their names only (Material, Art, Line, Size, Print) and the open step's
  chips sit in a row under them, wrapping if need be. It had squeezed five steps and all their chips into 390 px:
  captions cut off, chips overlapping, small chips shrunk to empty circles.
- **The map on an iPad**: each chip is as wide as its name, and a step's chips spread into the room beside it when
  they need it (the vase's five no longer crowd each other); a step's value that doesn't fit wraps onto a second
  line instead of being cut off ("Dark · 18G · 0…").
- **A vase's chips show their own part**: Shape shows the shape from above, the rim's shape, the turn and the lean;
  Texture, Movement, Rim and Profile likewise, with what each is set to beside the panel's title. (They had all
  shown the whole card.)
- Cards: the vase card no longer widens the page on an iPad (choices of five or more wrap); the Photo box, the
  molecule's name box and Look up, its Examples, and a pattern's own sliders had no margin; the Picture card's
  second ⓘ is now next to Photo; a row's readout wraps rather than pushing past the card; the pen colour shows its
  colour; the pattern's width box shows the whole number; Fit inside a box's W and H no longer cut off.
- Size: the card's readout says "line …" (the line as it prints), so it isn't mistaken for the drawing's box the
  step shows.
- Made for a pen plotter with separate strokes, the map said "nothing yet" for Line, Size and Plot with the
  strokes on the page; they now show "separate strokes", the size and the page.

## v146 · 2026-11-10

More shapes for a vase (Art → Vase: the map's Shape, Texture, Movement and Rim chips). Every new setting is optional:
a vase made before them opens as it was.

- **Shape from above**: a circle, a polygon (3–24 corners), a star or a flower (points or petals, how deep), each
  with its corners rounded off; or **a drawing**: the outside edge of the line last traced from a picture or a
  text (Use the last traced line), its largest shape if there are several. The profile is the reach of its furthest
  point.
- **At the rim**: another shape, the wall blending into it as it rises (a round base to a star at the top, say).
- **Turn the shape**: the whole shape twists from the base to the rim, ribs and movement with it.
- **Lean**: the rim moves sideways, straight, curving more towards the top, or bowing out and back.
- **Textures**: Grid (ribs and rings), Weave (ribs twisting one way and back every few mm), Diamond (two sets of
  ribs twisting opposite ways).
- **Strength up the wall**: a small curve each for the texture and the movement (drag its points, tap to add or
  remove, or start from Even, Fade in, Fade out, Middle, Ends): how much of it there is at each height.
- **Lattice**: every few layers the movement flips to the other side, so a layer touches the one below only where
  they cross: a lattice with holes. The flip layers bridge on purpose; the ready list gives the longest gap and
  warns when it's long for chocolate. Each layer is otherwise checked as before.
- **Rim**: Flare bends the top few mm out; Rolled doubles the wall there (a second bead inside the first, stepping
  in a bead's hold a layer at first so it has the one below under it) for a stronger edge; Scalloped makes the top
  edge wave up and down: over the rim each lap rises and falls round the wall a little more than the one below
  (never more than half a layer more, with up to 1.5 times the chocolate at the crests), so every lap still lands
  on the one below.
- **Footed**, a new starting shape for the profile: a solid foot, the cup widening over it no faster than each
  layer holds. (A hollow foot ring isn't offered: the base would have to bridge its empty middle.)
- Tests: E59 (the engine: each option makes the shape it says, and the checks stay honest), A62 (the controls, a
  traced drawing as the shape, undo, a vase from before them).

## v145 · 2026-11-10

Modules: every feature can be switched off, and worked on by itself (DESIGN.md, Modules; docs/FEATURES.md). Nothing
changes on screen with everything on.

- **Twelve features**, each a folder in `web-app/features/`: the pen plotter, 3D models, the vase, patterns (with
  the path pad), the molecule, a text's pieces, the camera, the cut-out, Grey levels, Optimize and the starting
  points, the test print, the test matrix. What's left is the core: a picture or a text, traced, sized and printed.
- **The switch**: `features` in settings.js, one line each. Off, a feature's scripts aren't loaded and its cards
  and buttons aren't on the page. `?off=vase,plotter` or `?on=vase` in the address tries it without editing the file.
- **How a feature joins in** (`state.js`): it adds itself to the core's lists (examples, the map's steps and chips,
  what the line is made for, the kinds of art, the controls a design keeps) and answers moments the core announces
  (`on` / `ask` / `answer`). The Art step, the map, the ready list, save and undo, the plate and the layers no
  longer call any feature by name.
- **Tests**: A61 switches each feature off in turn and all of them at once (opens, traces, tours the map, exports:
  36 of 36, from 13 of 39 this morning); E58 fails the moment a core script names a feature. The test library got
  `source/tests/lib/scripts.js` (every script of the app, the features' too).
- **docs/FEATURES.md**, written from the code by `source/tools/feature-map.js`: each feature's files, parts of the
  page, what it joins and its tests.
- **A vase's base is the shape of its wall.** With a wave or zigzag along the path the base was still a plain
  circle (the wall without its movement), so a deep wave stood on a base that neither filled it nor matched it. The
  base is now the first wall lap laid flat, movement and all. Loops, which cross themselves, keep the plain base
  (test E57).
- **A spiral base for 3D prints** (Layers → Base → Pattern: Spiral; a sliced model or a vase). The needle goes
  round the rim and in, one row further in each time round, to the middle; steps up; and comes out again on the next
  layer, ending on the rim where the wall's spiral starts. No joins and nothing crossed. It takes two layers at a
  time, so an odd number of base layers goes up by one. A sliced model spirals each layer's own outline; a pair of
  layers that is more than one piece (a model on feet), or pinches in two as it narrows, has no single way in and
  gets rings, and the Layers note says so. (`UNB.spiralFill`; tests E23, E57, A59.)
- **Brightness, contrast and background are with the picture.** The Image prep card (brightness, contrast, remove
  plain background, even out lighting, cut out the object) is on the Art step, under the Picture card, where a photo
  is taken or a file chosen. It was behind the faded Picture prep chip. Grey levels keeps a chip of its own, added
  by its feature.
- **Line width and gap are on the Line step** for a printer too (they were moved into Material). The needle picked
  in Material still sets the width; Material shows "width + gap" with a link to Line.
- A photo cleaned again (the Photo card) no longer takes the input back from a molecule, text or pattern in use.
- Moved while untangling: the clean start (was examples.js) is in art.js; Tap the background is Image prep's
  (controls.js, was levels.js); the plotter's Fit to page and SVG buttons, and the pattern's width, are wired in
  their own scripts. A second `id="cutRow"` on the page (the cut-out's row had the model's id) is gone.

## v144 · 2026-11-09

The step tabs are retired: the map of the steps is the only interface.

- **Taken out**: the step tabs and View ▸ Map of the steps (the switch back to them), the Next bar, More print
  settings, card folding with Collapse all / Expand all, the settings Wheel, the example chips in the Input card and
  the empty preview (the Examples tray has them), and the unused `UNB.PATTERN_SHAPES`. About 400 lines of code and
  50 style rules.
- **The tests moved to the map first** (they ran on the tabs): a test names a control and the test library opens the
  step that holds it, as someone using the app would. That turned up things the map was missing or had broken:
  - once zoomed in, **+, − and Fit stopped working** (the drag-to-pan took their clicks);
  - **a pen plotter had no line width or gap** (they're Material's, and a plotter has no Material step: there they
    show on Line);
  - the **printer's summary** (cartridge, plate, retraction) and the **G-code notice** weren't on any step (now on
    Material and on Print's Export);
  - a **ready-list line** now opens the step that holds the setting, not just its part of the workflow;
  - **on a phone the preview took most of the screen**: the pinned preview is back, and phones and wide screens now
    switch at one width (640 px) instead of two.
- A12 (every control on some step, for a printer and a plotter) and A38 (the layout) rewritten for the map; the
  Wheel's and folding's checks removed with them.

## v143 · 2026-11-09

A tidy-up after the map of the steps, and two bugs it turned up.

- **A vase's Layers and Tests chips sat on Movement** (Layers couldn't be clicked): the chips under the last step were
  pushed further left than they needed. They now lean in only as far as the band's edge. A60 checks no step or chip
  sits on another.
- **The 3D preview kept its old height when the window got smaller**, and crept taller with every redraw (on a big
  vase: a page that stopped answering). It's sized from its pane now, like the page and the plate. A60 checks it.
- **Tidied, nothing to see**: the map's styles say what a row is once (they were three layers of overrides); map.js
  moves parts into the panel one way; the last traces of the Suggestion box; ROADMAP.md sorted, with the map's next
  steps (search, save as recipe, keep or drop on a chocolate switch, whether the step tabs stay).

## v142 · 2026-11-09

- **A solid base, however big** (a vase's or a model's): the base's fill kept the drawing's line spacing (line width
  plus the gap between lines, 1.34 mm with the 18G needle) from its rim line and at every join, so it left a ring of
  nothing just inside the rim and a hole at each join, more of them the bigger the base. It now uses its own row
  spacing there (lines touching, never under a line width): on a 72 mm base the band inside the rim went from 60%
  to 91% covered. Test E57 checks it.

## v141 · 2026-11-09

The map of the steps is the app's interface (merged from the v140 experiment), and the Suggestion box is gone.

- **The map is on for everyone** from the start; View ▸ Map of the steps still turns it off for the old step tabs.
- **No Suggestion box** (it was in the File menu, `web-app/js/notes.js`): comments come in the chat and go straight
  into ROADMAP.md. Notes already typed into it stay in that browser's storage, unread.

## v140 · 2026-11-09

The steps as a map, in place of the step tabs (View ▸ Map of the steps turns it off; `web-app/js/map.js`).

- **A band across the top** with one thick line through the steps the design takes: for a printer Material, Art,
  Line, Size, Print; for a pen plotter Art, Line, Size, Plot; a 3D model or a vase straight from Art to Print. The
  less-used settings are chips above and below their step (Picture prep, Tracing, Plate, Machine, Layers, Tests; a
  vase's Profile, Texture and Movement), faded until you change something there or the ready list has something for
  them. Each node shows its result and a dot for the ready list's warnings.
- **The preview is the biggest thing on the screen**, under the band; the settings are a narrow column beside it.
- **Settings as rows, like a slicer** (Material, Machine, Layers): one row per setting, name on the left, value and
  unit on the right. Material starts with the recipe (the chocolate and needle's values) and says how many settings
  differ from it; a changed setting has a blue dot and ↺ to put it back. Defaults show only when changed. Groups that
  don't apply (walls and support for a drawing) aren't shown. The rows are the app's own controls, moved in while the
  node is open and put back after, so the step tabs still have them.
- **Examples are a module of the map**: the Examples chip above Art opens a tray of every example over the preview.
  It never opens by itself; the settings no longer list examples. The tests still start from an example by address.
- **After a first review**: the empty start no longer says Print · ready (Line and Plot say nothing yet, Print nothing to
  print yet, Size stays blank); for a pen plotter Size shows the drawing's size on the page; line width and gap are set
  in Material only (no second copy in the Line card); Machine's rows no longer include the recipe button or the
  "default: centred" notes; The math opens with the Line step instead of under everything; the drop area shows only
  for loading a 3D model. Every step's cards now read as rows like Material's: one setting per line, name left,
  value right, the card's title as the group's heading.
- **Denser**: with the map on, less space round text and between rows (theme.css `--map-space` and `--map-text`),
  a lower band with smaller chips, shorter rows, and pairs of settings (Angle, Turn every…) as rows like the rest.

## v139 · 2026-11-09

Make a vase, after a look at clay printing apps: a vase from a profile curve you edit, a texture on its wall, and a
movement the needle makes as it goes round.

- **Make a vase** (Art step, 3D model card: *An STL file* or *Make a vase*; `web-app/js/vase.js`, engine
  `17-vase.js`). The **profile** is the radius from the middle to the middle of the bead at each height, drawn as the
  vase's outline: drag a point to shape it, tap beside the curve to add one, Remove point takes the picked one away
  (arrow keys move it too). Start from a Cylinder, Bulb, Tulip or Bowl. **Surface texture** shapes the wall: ribs up
  it (with a twist from bottom to rim) or rings round it. **Movement along the path** is what the needle does going
  round: a wave or a zigzag in and out of the wall, or loops. **Shift each layer** moves the movement on by a share of
  one: 0 stacks it in columns, a little twists it into a spiral, 50% alternates it.
- **The path is the print**: the Print step writes it straight from the settings (`UNB.vaseStack`), one lap per layer
  spiralling up with no seam, with the base filled as for a model. Nothing is sliced or moved in, so the vase prints
  exactly as made. Height on the Print step makes it taller and keeps its widths.
- **Checks**: the card's hint says how far apart the movements are where the vase is narrowest and widest, whether
  loops close, and how far a shift moves each layer. The Print step's ready list measures every lap against the one
  below (out and in, against Overhang per layer) and the tightest turn against the bead's width.
- The cuts, walls, support and turns are an STL's and hide for a vase; a design file keeps the vase's settings and
  makes it again. A **Wavy vase** example chip. Tests E57 and A59.

## v138 · 2026-11-06

Traced text that didn't read: a sheet of "Hello world" and "Happy Birthday" in every font, drawn at the needle's width,
read "Helo world" in most of them, with r's closed into a's and bars across y's.

- **Every letter stroke is a pair of strands** (for a printer): the tracer drew some strokes once, up one l, across the
  top and down the next, and two single strands a pair's width apart read as one l. Now every stroke prints out and
  back; a letter's own loops (o, the bowl of e) go once round. The Chocolate font's letters are already the printed
  line and stay as they were. Fewer connectors too ("Hello world" in Sans: 4 → 2). Test A58.
- **Connectors run along the baseline** (for a printer): straight, they ran between the nearest points of two words,
  often across a letter's top or middle. Now they follow the line the letters stand on, like an underline. Painted
  connector paths take over from it. `rules.textLaneShare` in settings.js sets the band. Test A58.
- **Seven fonts removed** that printed hard to read: Elfin, Nixish, Tech, Allure, Readability, Readability Italic and
  Osmotron. Six are left: Sans, Script, Chocolate, Dune Rise, Pebble and Bad Script (all the Cyrillic and Greek is in
  Chocolate, Pebble and Bad Script). A design saved in a removed font opens in Sans and says so. Test A58.
- Found on the way: the last few mm of every print are the wipe (the chocolate pulled back while the needle finishes
  the line), so a connector at the very end of the line isn't laid. The preview still draws it.

## v137 · 2026-11-04

Bug hunt (4 November): a code review of v130–v136, G-code from all 11 examples and text in all 13 fonts checked
move by move (plate, height, numbers, extrusion, copies), and 70 settings and sliders each changed, saved, opened
again and undone. Fixed:

- **Older designs opened changed**: a setting added after a design was saved stayed as it was on screen, so a
  lettering design from before v131 opened with its letters joined, its i and j dots dropped and its height
  measured, and every design from before v136 kept the last print's name. Such settings now come back as they were
  (lettering switches off, no name). Test A57.
- **Opening a design didn't refresh the Text card**: the font list (fonts that can't write the text), the printer-only
  lettering switches (shown for a pen-plotter design) and a Custom… needle stayed as before. Test A57.
- **Height − and + stuck for some layer heights**: the box showed 2 decimals (0.38 for 0.375 mm), so with 0.125 mm
  layers some presses landed on the same layer. It shows 3 now. Test A55.
- **File names**: accented Greek letters were dropped (Καλημέρα → kalimra, now kalimera), and a typed name lost
  everything after its last dot (Anna 2.0 → anna-2, now anna-2-0). Test A56.
- **G-code header is plain ASCII**: the first line's dash and the name line (Cyrillic spelled in Latin letters,
  anything else dropped), as the printer's screen and older hosts expect. Test A56.
- **j didn't join along the baseline in Sans** (its stem has no point near the baseline): the join now also looks
  where a stroke crosses the band. Test E54.
- **An emoji like ❤️ printed an extra "?"**: the invisible variation selector after it was laid out as a missing
  letter. Variation selectors and zero-width joiners are left out now.
- The corner label's connector count could be one off when a connector ran across the line's start; the Name box's
  tooltip stayed on an old file name after clearing it.

## v136 · 2026-11-04

- **Name the print**: a Name box at the top of the page, on every step. Every file saved or exported is named after
  it: the G-code (`card-for-anna_084_2x-gcode.zip`, with the needle and copies as before), the saved design
  (`card-for-anna.unbroken.json`), the SVG and DXF, and the G-code's first lines say it (`; name: Card for Anna`).
  Left empty, files are named after the text, pattern or picture as before, and the box shows that name in grey. The
  name is saved with the design and undoable.
- **Up to 12 lines of text** (was 5): each can still print as a piece of its own, in place or packed. The limit is
  `rules.maxTextLines` in settings.js.
- **Fix: a Cyrillic or Greek text's files were all called "design"**: names keep to Latin letters, numbers and
  dashes, and those letters were dropped. They're now spelled in Latin letters (Ты и красавица → ty-i-krasavitsa).
  Test A56.

## v135 · 2026-11-03

- **Fix: Height's − and + did nothing** (Print step, Layers): they stepped 0.05 mm, but the height snaps to whole
  layers, so 0.3 + 0.05 snapped straight back to 0.3. They now step one layer (0.3 → 0.6 → 0.9 mm), and − stops at the
  base layers (or one layer). Test A55.
- **The Line step shows a text's lines printing apart**: with Lines of text set to a piece for each line, the
  connectors the joined trace draws from one line to the next aren't printed (the needle lifts between pieces). They
  are now drawn as a dashed lift, not chocolate, left out of the connector count, and the corner label says "lines
  print apart". One piece, lines joined, shows them as connectors again. Test A54.
- **Fix: Needle → Custom… snapped back** to the needle matching the line width, with nothing to say what to do. It
  now stays picked, and the hint says to type the width in Line width (mm) on the Line step.
- Bug sweep (3 November): every − and + button, every menu and every switch on every step, for a picture and a text
  on a printer and a picture on a pen plotter, pressed or changed once and read back: those three were all it found,
  with no page errors.

## v134 · 2026-11-03

- **No more old files after an update**: every file the page and its background engine load now carries the
  version (`fonts.js?v=v134`). GitHub Pages lets a browser keep files for 10 minutes, so right after v133 went out a
  browser could run the new page with the old fonts.js, and every Cyrillic letter printed as "?". A new version is
  now a new address, so a browser always fetches the files that go with the page (web-app/build.js).

## v133 · 2026-11-02

- **Lines of text in place** (Plate card, Lines of text): a new choice, and now the default, "A piece for each line, in
  place": each line still prints as its own piece (no strand of chocolate between lines), but the lines keep the
  layout as typed, one under the other and aligned as the Text card says, so a card or message reads top to bottom.
  "A piece for each line, packed" is the old way (each line wherever it fits, to save room: a set of name labels).
  In place, copies are whole messages. Settings: `textLines` "in-place" (new default), "each" or "one". Test A54.

## v132 · 2026-11-02

- **The Chocolate font writes Cyrillic**: all of Russian (А–Я, а–я, Ёё), Ukrainian (Єє Іі Її Ґґ) and Belarusian Ўў,
  plus the punctuation choc OS's lettering lacked (, : ; ' " « »). choc OS's lettering is Quicksand Bold, each letter
  rescaled on its own (capitals 700 units tall, a small letter's x-height 400) and printed as its outline; Quicksand
  has no Cyrillic, so `source/tools/chocolate-cyrillic.py` draws it in that style. The letters Cyrillic shares with
  Latin are Chocolate's own; И, Я, Л, Э, Є are Quicksand's N, R, V, C mirrored or flipped; the rest are built from
  strokes along centre lines with Quicksand's own round-ended stroke, then rescaled the way choc OS does. "Ты и
  красавица, и Зверева, но станешь ли ты моей девушкой?" prints as outlined letters, 157 × 124 mm at 20 mm letters with
  a 0.84 mm needle (smaller and the trace has to move lines apart). Test E55.

## v131 · 2026-11-02

- **Lettering for a printer** (Text card): four switches, on when making it for a printer; for a pen plotter they're
  hidden and the letters stay as the font draws them (the pen lifts between strokes).
  - **Join letters along the baseline**: a word's letters are linked from the rightmost point of one letter's lowest
    third to the leftmost of the next's, so each word is one piece, like handwriting, instead of the tracer's hops
    wherever they fall. Connectors at 15–20 mm: "Choco love" in Sans 13 → 4, "Шоколад ёж" in Pebble 18 → 7,
    "Happy birthday" in Bad Script 26 → 4.
  - **Close near-misses**: a stroke end that almost touches its own letter (within a stroke's width, and at most 7%
    of the letter height, which is where fonts mean strokes to touch) is drawn on to meet it: one turn less. A
    letter's own openings (э's) stay open.
  - **Leave out i and j dots**: no connector up to the dot and back, and the dot can't run into its stem. ü's, ё's
    and ї's dots make the letter and stay.
  - **Measure the smallest height**: from the letters typed, the size where none of their holes fills in and no dot
    runs into its stem (each stroke drawn as wide as the printed stroke plus its gap); the hint names the letter that
    sets it. It's often stricter than the fixed rule (Sans "Choco love" 20 mm against 17.4 mm with a 0.84 mm needle),
    and the decorative fonts most (Bad Script, Elfin, Nixish's Q). Off: the fixed 8 or 10 stroke widths per font. The
    Chocolate font keeps the fixed rule (its letters are already the printed line).
  - The hint under them says what they did ("7 letter joins along the baseline · 1 dot left out").
- Settings: `joinLetters`, `closeNearMisses`, `leaveOutIJDots`, `measuredHeight` (defaults) and
  `rules.minLetterStrokes` (the measured height's floor, 4 stroke widths). Tests E54, A53.

## v130 · 2026-11-02

- **Two new fonts with Cyrillic and accents**: **Pebble** (rounded; a single-stroke version of Comfortaa, renamed as
  its licence asks) writes Latin with accents, Greek and Cyrillic, Ukrainian letters included; **Bad Script**
  (handwriting) writes accented Latin and Cyrillic. The older fonts have only the basic Latin letters. Bad Script's
  smallest readable letter height is 10 line widths, like the other thin scripts.
- **The font list follows the text**: a font missing a letter you typed (ё, ü, é…) is set apart under "Missing letters
  in this text" and greyed, with the letters it lacks; if the font picked is one of them, a warning says they'd print
  as "?" and how many fonts can write the text. Chinese, Japanese and similar scripts: import them as a picture and
  trace that.
- **Style buttons** above the font list (All, Plain, Rounded, Script, Display) bring that style's fonts to the top;
  the others stay below under "Other styles", so saved designs and presets can still pick any font.
- **center-font.py draws dots**: a dot (i, ё, ü, !) has a single point for a middle line and used to vanish; it's now
  a small loop, as in the Hershey and EMS fonts. Test A52.

## v129 · 2026-10-30

- **Spirograph settings in groups**: Ring, Wheel 1, each further wheel, Figure and Frame, each under a small heading
  with a divider above, so a wheel's settings are easy to find. Only the wheels in use show; inside a group the
  labels are short (Wheel 3's "Hole", not "Wheel 3's hole"). Any pattern can group its settings (a param's group).
  Test A51.

## v128 · 2026-10-30

- **Spirograph: Size at start and Size at end** (5–200% of the figure at rest): the figure grows or shrinks from the
  start of the line to its end. Along a centre path it swells or dwindles as it travels; without one it spirals out
  (or in) round its centre, a flower opening. A size that changes leaves the line open (its ends no longer meet).
  Best with many laps (wheel teeth that share few factors with the ring's, such as 105 and 64): with only a few laps
  the figure moves along the path about as fast as the pen goes round, and its loops smear into a wavy line.
  Test E53.

## v127 · 2026-10-30

- **Support: Slope** (Layers card, 3D models): the model's own ledges become short slopes, so no layer steps out
  more than a bead holds, nor in further than its wall. On a hollow single-wall print a layer that steps in hangs over
  the empty inside: the skull cup's nose did (1.7 mm at 11.7 mm), so a strand printed over nothing. Only the layers
  round a ledge change (the skull's jaw stays as sliced). Tests E50.
- **The overhang check sees inward steps too**: on a hollow single-wall print (no infill, one wall), the ready list
  says when a layer steps in past its wall, and where ("Support: Slope").
- **Base density up to 125%**: past 100% the base's rows overlap (at 125% they're 0.8 of a line width apart), for a
  base that's surely solid. The infill stays at most 100%. Test E51.
- **Fine-tuning as a list**: one setting a row, in the order they matter (layer height, first layer Z, speed, flow,
  E per mm, overhang, lift, position), each with its default beside it; a changed one is marked.
- **Spirograph**:
  - **Wheels**, 1 to 6: each further wheel rides on the one before, with its own size, hole and direction (a design
    with Second wheel ticked opens as 2 wheels).
  - **Centre path**: Draw the path… opens a pad over the preview showing the figure at rest and the frame; drag the
    path the ring's centre should follow, start to end (it can start outside the frame). **Smooth the path** evens out
    the hand. The figure trails along it as an open line.
  - **Frame**: Fit everything, or **Crop to a frame** (width and height, % of the ring): what falls outside is cut
    away, so the drawing can sweep in from off the canvas (best on the pen plotter: cut ends break a single line).
  - Tests E52, A51.

## v126 · 2026-10-30

- **Every bond of a molecule prints as a matching pair of strands.** Traced as one line, a ring's bonds used to be
  walked once round (single) while chains and dead ends went out and back (double), which looked inconsistent. Now
  every bond goes out and back, rings included. A ring's two strands (inside and outside) join with one small turn at
  a corner. The line closes where it starts (a molecule starts as a Closed loop). Engine: `doubleAll` in the walk.
  Test E49.
- **A molecule prints as one piece by default** (Plate card, Molecule): exactly the line the Line step shows,
  connectors and all. Bonds and labels apart is still there.
- A molecule starts twice as wide as before (theobromine about 100 mm): every line is now a pair of strands, and a
  double bond's two pairs need the room.

## v125 · 2026-10-30

- **The sample 3D model is a low-poly skull cup** from Printables, "Low Poly Skull Pencil Cup"
  (https://www.printables.com/model/555563-low-poly-skull-pencil-cup, CC BY-NC 4.0, credited on the 3D model card and
  in the README), used as designed in place of v124's skull drawn in code. It prints 30 mm tall (26 × 39 mm on the
  plate), already open at the top; the bottom 0.6 mm is cut off, where the jaw flares out faster than a bead can follow,
  so it needs no support: 100 layers, about 30 minutes and 2.7 ml at 20 mm/s. The example is called Skull cup;
  `?example=vase` and `?example=skull` open it. Not for commercial use.
- **Stroke ends** (Line card): how the line turns round at a stroke end (the tip of a letter, the end of a bond).
  **Smooth turn**, now the start, is a plain U-turn as wide as the two strands beside it; **Round loop** is the loop
  from before, twice as wide, which put a small bulb on every tip (the nubs on an H); **Small loop** is in between.
  Saved with the design; settings.js `loopRadius` sets the start (0.5). Test E48.

## v124 · 2026-10-30

Print week: tuning a chocolate's settings, and molecules that print whole.

- **Test matrix** (Print step, More print settings): nine copies of the design on one plate, each printed with its own
  speed, flow and layer height, as a Taguchi L9 (three levels of each setting in nine prints; every level of one
  setting meets every level of the others once). A comb of 1 to 9 teeth in front of each copy is its number; copies
  print one after another, 1 first. Score each copy from 1 to 5, and the card shows the mean score at each level and
  puts the best level of each setting into Fine-tuning with **Use the best levels**. The levels start round the
  current settings (speed ±25%, flow ±10%, layer height ±0.05 mm); each copy's first layer starts one of its own
  layer heights up. Small layers print at their copy's speed unless **Slow small layers** is ticked (with it, the
  seconds per layer can slow every copy to the same speed). Levels and scores are saved with the design.
- **Flow (%)** in Fine-tuning: more or less chocolate than the needle and layer height work out (110% for a thin or
  broken line). It's in E per mm, the G-code, the design file and a chocolate's settings (`flow` in settings.js).
- **Test print:** a **First layer Z** test (each strip starts at its own height above the plate, to find the one that
  sticks), and a Flow strip's **Use it** now sets the Flow (it used to say to set it on the printer). Flow strips are
  % of the worked-out amount, round the Flow set.
- **The sample 3D model is a low-poly skull vase** (the Skull vase example; it was a plain vase): a skull standing on
  its jaw, with its top 20% cut off, so it prints as a 25 mm open vase, with eye sockets, the nose, cheekbones and
  the brow stepping in and out from layer to layer, and no overhang that needs support. `?example=vase` opens it.
- **A molecule's labels print by their bonds.** Printed in pieces (bonds and labels apart), every label was laid out
  from its own corner, so they all printed on top of each other at the molecule's corner. On the Plate and 3D layers
  views, One copy now shows the whole molecule (bonds and every label), not the bonds piece alone.
- **Turn a molecule** (Molecule card): the structure turns in 5° steps (or 15° with ↺ ↻) so it reads well; the letters
  stay upright and the bonds keep their length. Saved with the design.
- **An aldehyde's H is drawn** on a bond of its own (vanillin's CHO; formaldehyde gets both), as chemists draw it.
- Tests E46, E47, A48, A49, A50.

## v123 · 2026-10-29

Bug hunt: four reviewers went through the picture, molecule, levels and workflow code; every bug below was reproduced
with a script first and has a test now (E43–E45, A44–A47).

**Printing and export**
- With Trace off on a printer, Export G-code (and the DXF for choc OS) refuses and the ready list says "Trace is off:
  turn it on to print". It used to export the last traced line under the new name.
- Export G-code or Export SVG tapped in the Next bar shows a message when it can't export (on an iPad the message was
  far down the page, so the tap seemed to do nothing).
- When Undo or Open design switches between a printer and a pen plotter, the last step follows (Print or Plot, with
  its own cards and Next bar).
- A pattern, molecule or text plotted as drawn is saved and exported under its own name.

**Pictures, photos and the cut-out**
- Undo and Redo keep the picture's turn and straightening, and a photo's Photo card.
- Each Keep and Remove stroke of Select the object keeps its own brush size (a big dab no longer widened every earlier
  stroke).
- The cut-out stays when the Photo card cleans the same photo again, and when you switch to Text and back; undoing back
  to a cut-out no longer clears Redo; the busy chip stays on until the cut-out is done.
- Switching camera while the camera is starting no longer leaves a camera running after Cancel.
- Clean up as a photo starts from the picture as shown (turned and straightened).
- Page corners dragged past each other are untangled; corners dragged almost together are refused.
- Object cleaning keeps a plain light photo light (it could turn black).

**Levels and fills**
- Levels set on a picture no longer carry over into a molecule or a pattern (their trace was following the old block
  edges, with the card hidden).
- On a printer, a level set to Fill also fills blocks that touch the picture's edge.
- Fill pens follow the picture again: a new picture or a switch to Colours gives each level its own colour, unless a
  pen was picked by hand.
- Tapping a level's mode for a printer no longer turns the pen plotter's Fills into Both.
- Pen plotter fills can be finer than one working pixel.
- Colours with Light lines on dark keeps black as black.
- With every level on Skip, the message says so; in Colours, SVG layers and the controls say "colour N", and empty
  colour rows are hidden.

**Molecules**
- An NH's H goes on a free side of the atom (often below, in a ring), so it no longer sits on a bond and prints twice.
- The Plate card's Molecule setting (Bonds and labels apart / One piece) is saved in design files and can be undone.
- Structure editor: Undo keeps each drawing's SMILES with it; Ctrl/⌘ Shift Z (or Ctrl/⌘ Y) redoes; turning the phone
  fits the structure to the screen again; Clean up on an atom with too many bonds says which.
- After Undo, Redo or opening a design, the Molecule card shows the molecule that came back.
- A molecule without bonds gets a correct plate hint; every element is known (U, Ra, Pu …), and charged atoms such as
  BH₄⁻ get the right hydrogens.

**Elsewhere**
- Phones: the preview bar fits on screen; One copy / Whole plate no longer covers the Layer slider; Bigger no longer
  covers the Fill checkbox; the suggestion box's Close no longer covers its count.
- Switching the Vase 3D model to a pen plotter no longer causes an error; starting on the Vase example can be saved and
  undone.
- A design saved as drawn no longer reopens saying "Nothing yet"; a broken design file is refused without changing the
  open design.
- With Trace off, plotting a picture says to turn Trace on (it mentioned a Traced line choice that no longer exists).

## v122 · 2026-10-29

- **The structure editor fits on an iPad.** In Safari the drawing area grew past its place and covered the editor's
  buttons (Undo, Clean up, Use it…): the canvas's own drawing size pushed its row taller. It now sits in a box of its
  own, between the tools and the buttons, on a laptop, an iPad either way round and a phone. Test A41 checks it.
- **A SMILES is the easy way in.** The Molecule card says so: a SMILES needs no lookup and is never mistaken for
  another molecule, and most molecules' Wikipedia pages give it (in the box on the right, under Identifiers → SMILES).
  Its link searches Wikipedia for the name typed; a name PubChem doesn't know suggests the SMILES too. Test A40.

## v121 · 2026-10-29

- **Filled levels on a printer.** A level (grey or colour) set to **Fill** on a printer has its outline traced and
  its inside printed solid, as part of the one continuous line, like the infill: only that level's blocks fill, the
  other enclosed areas stay open. A printer's rows offer Trace, Fill and Skip (no pen settings: the fill is solid, one
  line spacing apart). The Line step shows the outline; the fill is on the Print step's 3D layers and in the G-code,
  in every layer without an infill of its own. A block too narrow for a row stays open.
- Engine: `UNB.infill` takes an area mask (`areaMask`), `UNB.stageSignal` a `fillMask`. Tests E42, A43.

## v120 · 2026-10-29

- **Colour levels.** The Levels card (was Grey levels; its slider is Blocks) has **Greys / Colours**: with Colours
  the picture becomes 2–6 flat colours, found in Lab (where colours that look different are far apart), so a red
  and a green of the same brightness stay apart. The preview shows the colours, each row has its colour's swatch, and
  a filled block's pen starts with its own colour, so a pen plotter draws it in colour. Trace, Fill, Both and Skip
  work as for greys; a removed background or cut-out counts as paper.
- Engine: `UNB.colourLevels` (01-image.js); `UNB.stagePrep` takes `levels.colour`. Tests E41, A42.

## v119 · 2026-10-29

- **A shorter Print step**: Printer, Plate, Layers and Export, then **More print settings** (Base, Infill,
  Fine-tuning, Test print, the printer profile) folded away under one button, remembered in this browser. A link to
  one of them (the ready list) opens it.
- **No doubled start**: while the app is empty, the Input card shows only what to start from (the preview has the
  examples, Take a picture and the file choice).
- **The play speed is in the View menu**: the toolbar has Trace, Play, Undo / Redo, File and View.
- **A printer's Line step has no Line card**: a printer makes one continuous line, so there's nothing to choose (with
  Trace off it shows, to say so).
- Tests: A38 checks these; A12, A22, A33 and the tests that start empty follow them.

## v118 · 2026-10-29

- **A molecule prints in pieces** (Print step, Plate card: Molecule, Bonds and labels apart, the default): the bonds
  print as one continuous line, then each atom's letters (N, O, NH, OH …) as a small piece of its own, in their places,
  so no connector strand runs from a label to the bonds. The pieces keep their places on the plate (copies are whole
  molecules), and the G-code prints them one after another. One piece prints it all as one line, as before; the Line
  step still shows the one joined line.
- Engine: `UNB.plateLayoutPieces` packs pieces together (`together`); `UNB.molecule` says which strokes are bonds and
  which a label's. Tests E31, A40.
- Fixed: tracing pieces before the line had a size could stop the layers' engine.

## v117 · 2026-10-29

- **The structure editor** (Molecule card, Draw or edit…): draw a structure by hand, or change the one shown, on the
  preview (full screen on a phone). Tap a space to place a carbon; drag from an atom to draw a bond (at 30° steps,
  onto another atom to join them); tap an atom to grow the chain the free way; tap a bond to make it double, triple,
  then single again. **Benzene**, **Ring 6** and **Ring 5**: tap a space, an atom (the ring hangs off it) or a bond
  (fused on it; an aromatic ring's double bonds go where there's room). The element strip (C N O S P F Cl Br I) makes a
  tapped atom that element; + and − add a charge. Hydrogens follow the bonds and charges. **Erase**, **Undo**
  (Ctrl/⌘ Z), **Clear**; **Clean up** lays it out again tidily with RDKit and gives its SMILES. **Use it** makes it the
  Molecule input; Cancel leaves the molecule as it was. The search button is Look up now.
- Engine: `UNB.molGrow`, `UNB.molRing`, `UNB.molCycleBond`, `UNB.molSetAtom`, `UNB.molErase`, `UNB.molHydrogens`,
  `UNB.molHit`, `UNB.molBlock` (16-molecule.js). Tests E40, A41.

## v116 · 2026-10-29

- **Molecule**, a fifth input on the Art step (experimental): a chemical structure drawn as a skeletal formula. Bonds
  as lines (double and triple bonds as parallel lines, a ring's double bonds inside the ring), carbons implied, every
  other atom as its letters with its hydrogens on the side away from its bonds (OH, HO, NH₂, H₂N), charges. Type a
  SMILES (CCO, c1ccccc1) or a name (caffeine): names are looked up on PubChem, and RDKit, the chemistry toolkit, lays
  it out, loaded from a CDN the first time (about 7 MB; both need the internet). Eight examples come laid out already
  and work offline: Theobromine (chocolate's own molecule, also on the start page), Caffeine, Vanillin, Aspirin,
  Dopamine, Serotonin, Capsaicin, Benzene. Like text and patterns it's exact lines: plotted as drawn with Trace off (a
  pen plotter starts that way), or traced into one line for chocolate; its bonds start long enough that a double bond's
  two lines are the line spacing apart. Saved with the design.
- Engine: a new part, `16-molecule.js`: `UNB.molecule` (atoms and bonds → strokes) and `UNB.molFromRDKit`. Tests E39,
  A40. Next: a structure editor (docs/CHEM-PLAN.md).

## v115 · 2026-10-29

Laptop and iPad first.
- **A slim top to the settings.** What it's for (a printer or a pen plotter) and the three steps are two slim rows, and
  the settings Wheel, Collapse all and Expand all are in the View menu: the cards start about 120 px higher on every
  step.
- **Export in the Next bar** on the last step: Export G-code (Print) or Export SVG (Plot), one tap away however far
  down the settings you are. The Export cards keep their options.
- **The trace's tools on the Line step only** (Select area, Erase, Set start, Draw, Crossing areas, Connector paths);
  the Art step's preview has just the toolbar.
- **Notices can be put away**: a × on the Printer card's "New." note, and it stays away.
- **A bigger preview on laptops**: on wide screens the page uses up to 1760 px, the preview takes the room, and it stays
  inside the window's height.
- Tests: A38 checks all of these; A12 and A34 follow the View menu.

## v114 · 2026-10-29

- **Cut out the object** (Image prep, Select the object): drag a box round the thing you want on the preview. What's
  in the box that looks like what's around it (the floor it stands on, the wall behind) is removed and the rest is the
  object; everything else is white paper before Grey levels and the trace. Then paint **Keep** over parts that went
  missing, or **Remove** over what isn't the object (a shadow, a bit of floor). Undo, Start over, and Remove the cut-out
  in the card. The cut-out is kept with undo and design files, and goes when another picture is used. On a phone the
  preview goes big to draw on.
- Engine: a new part, `15-cutout.js`: `UNB.cutout` (GrabCut: colour models of the object and its surroundings, then the
  cheapest cut between them along the picture's edges, a max-flow, four rounds; in its own worker). Tests E38, A39.

## v113 · 2026-10-29

- **Picture prep is on the Art step.** Image prep (brightness, contrast, background, lighting) and Grey levels change the
  picture, so they sit under the Picture card now; the Line step is only how it's traced (The line, Tracing, Line,
  Size, Fit). With Trace off the preview shows the picture as Image prep and Grey levels make it.
- **A Next bar** pinned at the foot of the settings replaces each step's Next card: Next: the line → on Art, ← Art and
  Next: print it / plot it → on Line, ← Line on Print or Plot, with a note on what the next step does. Always in reach
  on an iPad, however far down the settings you are.
- **Fewer small cards.** The Photo settings are part of the Picture card. Once something is in, the examples are one
  row that scrolls sideways. The suggestion box is put away: File → Suggestion box… opens it (Close puts it away).
  On a phone the toolbar's Play drawing reads Play, so the Trace switch, File and View fit.
- Tests: A38; A12, A19, A20, A32 and A36 follow the new places.

## v112 · 2026-10-28

- **The Trace switch**, under the preview on every step: tracing on and off in one place. On, the art becomes the line
  the Line step picks (one continuous line, or separate strokes on a pen plotter). Off, the art is left as it is: a
  pattern or text plots as its exact lines (the Line card's As drawn is gone: it's Trace off now), and a picture shows
  as the picture, so nothing re-traces while you adjust it. The Print step, or plotting a picture, needs the line: with
  Trace off they say so, with a Turn Trace on button. On a plotter a pattern or text still starts with Trace off. A 3D
  model is always sliced (the switch stays on). Designs saved As drawn open with Trace off.
- Tests: A37; A31, A32 and A33 follow the switch.

## v111 · 2026-10-28

- **Page corners fixed on touch screens.** The photo now sits clear of the message and the buttons, so a corner on the
  photo's edge (no page found, Whole photo, an object) is never under them; before, the bottom corners sat under the
  buttons and couldn't be grabbed. Each corner has a fingertip-sized grab area, a press near a corner takes it, and the
  corner keeps its distance from the finger instead of jumping under it. On an iPad or iPhone a finger on the camera no
  longer scrolls the page, which could cancel a drag. The shutter says when the camera is still starting.
- Tests: A36 checks every corner on the photo's edges can be grabbed, and a drag that starts beside a corner.

## v110 · 2026-10-28

- **Take a picture.** A live camera in the preview (full screen on a phone): on an iPad or phone, photograph a drawing,
  a print or anything else. The page it finds is outlined as you hold the camera over it; the shutter keeps the frame,
  and the page's four corners can be dragged (or moved with the arrow keys) if one is off. **Use it** straightens the
  page (its perspective undone) and cleans it into the picture to trace; **Whole photo** skips the straightening. Pick
  **Drawing**, **Printed** or **Object** first. Take a picture is on the empty preview and the Picture card. Without a
  live camera (refused, or an old browser) the device's own camera or photos open instead, and the photo goes to the
  same corners.
- **The Photo card** cleans the photo again: **Drawing** evens out the paper's light (shadows and a lamp's falloff go),
  makes the paper white and the ink black, darkens faint pencil and removes specks; **Printed** does the same more
  gently and keeps the greys (for Grey levels); **Object** finds no page and balances and stretches the colours (tap the
  background in Image prep to remove it); **As taken** only straightens. Sliders: Even out the light, Darken faint
  lines, Remove specks. **Page corners…** reopens the corners. An image you chose can be **Clean up as a photo**.
- Engine: a new part, `14-photo.js`: `UNB.findPage` (the largest light, plain area, its corners made exact along each
  side's edge; a second look with the light divided out when the shade makes the page's far end darker than the
  table), `UNB.warpQuad`, `UNB.pageSize`, `UNB.photoClean`, `UNB.photoPicture` (in its own worker). Tests E37, A36.

## v109 · 2026-10-28

- **A clean start.** The app opens on an empty workspace: nothing traced, and the preview says how to start (drop,
  paste or choose a file). The **examples** are one tap away, as chips there and in the Input card: Leaf, Still life,
  Face, Shapes & text, Smiley, Labyrinth, Spirograph, Wave portrait, Lettering and the Vase. The Picture card's sample
  menu is gone. settings.js can still start on a sample (`defaults.sample`, now `"none"` by default), and so can the
  page's address (`?example=leaf`).
- Tests: A35; the app tests start on the leaf example (`?example=leaf`), as the app used to.

## v108 · 2026-10-28

- **Fills per grey** (Line step, Grey levels, making it for a pen plotter): a grey can be **Fill** (its blocks filled)
  or **Both** (traced and filled) as well as Trace or Skip. Each filled grey has its own style (hatch, cross-hatch,
  rings stepping in, or the Pattern card's pattern cut to the blocks), spacing (mm), angle and pen colour, and plots on
  its own pen, its own layer in the SVG. Darker greys start denser, neighbours at different angles. A grey that's filled
  but not traced still stops its fill at its edges. Fills draw with Separate strokes.
- **− and + on every number box**, finger-sized on touch screens; holding one repeats.
- **The preview stays in view** while the settings scroll: a sticky column on wide screens; on phones a compact preview
  pinned to the top (a third of the screen), with **Bigger** to see it in full with its tools.
- **The Wheel**: the settings turn like a drum. When scrolling stops, the card that reached the top opens and the others
  fold to their headers (with their readouts); cards further away tip back. The card stays where it landed. The Wheel
  switch (next to Collapse all) turns it off and puts the cards back as you left them.
- Engine: `UNB.levelFills`. Tests E36, A34.

## v107 · 2026-10-27

A simpler workflow (decided with Nicolaas, [`docs/WORKFLOW-PLAN.md`](docs/WORKFLOW-PLAN.md)):
- **Making it for: a printer or a pen plotter**, chosen first at the top (it replaces Made for). It decides the last
  step: the steps are now **1 Art → 2 Line → 3 Print** or **3 Plot**, never both.
- **The Line step has the one switch for tracing**: **One continuous line** (the Fourier trace; the only line a printer
  makes), **Separate strokes** (new: the art traced into strokes, the pen lifting between them) or **As drawn** (a
  pattern's or the text's own lines, nothing traced). On a plotter a pattern or text starts as drawn and a picture as
  separate strokes, until you pick. The cards the line doesn't use are hidden (no spacing, size or series for strokes;
  no tracing at all for as drawn).
- **The preview follows the step**: the art or the line on Art and Line, the page on Plot, the plate or the layers on
  Print (its only view switch). The Next card has one button per step (Next: the line → / Next: plot it → or print it
  →), and the 2D tab's Traced line / Art as drawn switch is gone.
- The tabs are steps in the app's text (the Line step, the Plot step, the Print step).
- Engine: `UNB.lineStrokes`, `UNB.stageStrokes`; `UNB.exportLayersSVG` notes how the lines were made. Tests E35, A33;
  the app tests reach Plot and Print through the new `plot` / `print` helpers.

## v106 · 2026-10-27

Usability fixes from a walkthrough of v105:
- **Made for Plotting now covers traced pictures too.** A traced drawing fills the 2D tab's page (inside the margins;
  **Fit the page** on the Size card puts it back after a size set by hand), and its lines are pen 1 + the gap apart
  instead of the needle's spacing.
- **A pattern that crosses itself, for printing, turns Allow overlaps on** (once per style, and the card says so): undoing
  every crossing was slow (47 s for the default Spirograph) and bent the pattern.
- **Grey levels have their own card** on the Trace tab, open; while they're on, the trace style and ink threshold (which
  they replace) are hidden.
- Size marks at the same width share one label ("smallest · medium · high") instead of printing over each other.
- Messages close when another tab opens, or on a click.
- A pattern plotted as drawn exports as e.g. `wave-rows-picture-art.svg`, not under the last traced picture's name.
- Base, Infill, Fit and the suggestion box start folded on a first visit (their headers still show what's set).
- Tests: A32 (page fit and pen spacing, the SVG name, overlaps for a crossing pattern).

## v105 · 2026-10-27

- **Made for: Printing / Plotting** (Art tab, Input). Plotting lifts the printing limits on the patterns (200 wave rows,
  200 spiral turns, order 8 curves, 120 labyrinth cells…), shows the pattern on the 2D page as it will be plotted,
  measures its closest lines against pen 1 instead of the needle, and traces only when you ask.
- **Grey levels** (Trace tab, Image prep): the picture as 2–6 flat greys, each traced (its edges become the line) or
  skipped; **Smooth blocks** removes specks and rounds their corners.
- **Tap the background**: removes the background from the point you tap, through every colour close to it.
- **Turn and straighten** the picture (Art tab, Picture card).
- **A still-life sample** in flat greys, for grey levels and the picture patterns.
- Engine: `UNB.levels`, `UNB.levelEdges`, `UNB.prep`'s `bgAt`, pattern settings' `plotMax`. Tests E34, A32.

## v104 · 2026-10-27

- **Many more pattern settings.** Every style now has its own settings, and the Pattern card builds them from the
  engine's list (a slider, a choice or a switch; some appear only with others). Going back to a style finds its
  settings as you left them.
  - **Spirograph**: the ring can be a circle, oval, stadium or a rounded triangle, square, pentagon or hexagon; ring and
    wheel teeth; the wheel rolls inside or outside; **Hole** is the pen's distance from the wheel's centre (past 100%
    it loops); an optional **second wheel** riding on the first (size, hole, direction); rotate.
  - **Lissajous / harmonograph**: swings across and up-down, phase, drift, damping (spirals in like a harmonograph).
  - **Rose** (new): petals and divider, or a Maurer rose of straight chords.
  - Labyrinth: Straight runs. Moore, Hilbert, Gosper, Double spiral, Whirl: Rounded corners. Waves: Waves across, Calm
    ends. Patterns drawn from a picture: Levels, Wiggle, Invert.
- **Allow overlaps** (Trace tab, Line card): the line may cross itself where the drawing does, and the needle prints
  over each crossing; the spacing is still kept everywhere else. Off by default (every crossing undone, as before).
- **Patterns traced exactly.** A pattern that is one line is followed point for point instead of re-traced from its
  picture, so a spirograph stays one line through its crossings (a trace would have gone round each crossing twice).
- Engine: `UNB.stageVector`, `UNB.overlapAllow`, `UNB.patternDefaults`; each style's `params`. Tests E33 (every setting
  at both ends; crossing styles with and without Allow overlaps), E14, A31.

## v103 · 2026-10-27

- **Patterns drawn from a picture.** Four new styles in the Pattern card, in a group of their own, draw a picture's
  light and dark as one continuous line, so they print in chocolate as well as plot: **Space-filling curve** (a Hilbert
  curve with finer cells where it's darker), **Wave rows** (wiggling harder and tighter in the dark), **Vibrating
  spiral** (portraits) and **Labyrinth** (a maze with smaller cells in the dark). They use the Art tab's picture, or the
  new **face sample** (the Picture row in the card picks either); **Contrast** bends the darkness. They replace the old
  Shading. The darkest parts keep the line spacing, so nothing merges.
- **Sizes in mm for patterns.** The Pattern card's **Width (mm)** sets the print's width and shows how far apart the
  closest lines come, warning when that is under the needle's line spacing; **Fit the needle** picks the width where
  they are exactly the spacing apart. A width set by hand stays when the detail changes.
- Engine: `UNB.pattern` takes the picture's darkness (`o.tone`). Tests E33 (each picture pattern stays one line and
  puts more line in the dark), A31.

## v102 · 2026-10-27

Simpler, after trying v101 (decided with Nicolaas, [`docs/ART-PLAN.md`](docs/ART-PLAN.md)):
- **One input at a time.** The Art tab's layers are gone: its **Input** switch picks a **Picture**, **Text**, a
  **Pattern** or a **3D model**, and each keeps its settings while another is in use. Pen colours per layer, Placement
  and the Art view went with the layers. Plot as drawn stays, for a pattern or the text.
- **Edit line removed.** Hand edits to the line are better made in a drawing app: export the SVG from the 2D tab, edit
  it in Illustrator, Affinity or Inkscape, and drop it back in as the picture.
- **Shading removed** (hatch, cross-hatch and squiggle in the Tracing card). Light and dark will come back as patterns
  that draw a picture's tones as one line (next, v103).
- Tests: A31 rewritten for one input; E32 and A30 (Edit line) removed.

## v101 · 2026-10-27

The Art tab, phase 1 of the plan in [`docs/ART-PLAN.md`](docs/ART-PLAN.md): **Art → Trace → 2D or 3D**.
- **Everything comes in through the Art tab**, now the first tab. The art is a stack of **layers**: pictures (a sample,
  your image, a sketch), the text, any number of **patterns** (the ten geometric styles, moved here from the Trace tab)
  and a 3D model. Each has an eye, a **pen colour**, up / down and remove; tap one for its own card, and **Placement**
  sizes it and moves it within the art. The big view's new **Art** view shows the layers in their pens' colours. A
  dropped image goes into the chosen picture layer, an STL into the model layer.
- **The Trace tab traces the art:** the shown layers drawn as one picture and traced into one line (the text on its own,
  and a pattern on its own, are traced as before, the pattern starting at the width where its gap is the line
  spacing). A shown 3D model is sliced on its own and the other layers wait; Draw this view adds the model's drawing as
  a picture layer. The Trace tab's first card says what it is tracing.
- **Plot as drawn:** the 2D tab can plot the art's lines exactly as made, without tracing (**Art as drawn**): each layer
  with lines on its own pen, a layer each in the SVG for Saxi (`UNB.exportLayersSVG`). Pictures still need the trace,
  and so does every printer: the page says so. **Traced line** works as before.
- Undo and design files keep the layers, pens, places, patterns and pictures; older designs open as one layer.
  Tests A31 (new), A24, A07; the app tests now start on the Trace tab where they need it.

## v100 · 2026-10-26

- **Edit line: fix the traced line by hand.** A new tool under the preview (Tools → Edit line) with three brushes:
  **Push** (grab the line and drag it where it should be; it bends rather than kinks, and a stroke end can be dragged
  longer or shorter), **Smooth** (brush over a wobble or a jagged connector to even it out) and **Straighten** (brush
  along a stretch to make it one straight line). Smooth and Straighten leave stroke ends and junctions where they are,
  so loops and the spacing at junctions keep their shape. The edits go into the traced path before the strands, loops
  and Fourier fit (`UNB.editWalk`, applied in `stageTrace`), so the preview, the 2D pen line, the layers and the G-code
  all follow them; they are kept against the picture like erasing, so they stay put when the threshold or the size
  changes, and they undo, save and open with the design. The edited line shows while you drag. Tests E32, A30.
- **Geometric art: patterns to trace, made in the app.** A new card under Input with ten styles: **Labyrinth** (one
  line round a random maze, in a square, circle, hexagon, diamond, heart or star), **Moore loop**, **Hilbert curve**,
  **Gosper curve**, **Double spiral** (round or polygon, with twist), **Whirl** (twisted polygons), **Waves**,
  **Spirograph**, **Lissajous** and **Truchet tiles**. Make and trace draws the pattern and traces it; the sliders then
  change it as you go, and Shuffle makes another random version. The first seven are one unbroken line with an even
  gap between neighbouring lines, so they trace with nothing doubled and print in chocolate as drawn: Make and trace
  sets the Line card's Closed loop or Open to suit, and starts the print at the width where the pattern's gap is the
  line spacing. Spirograph loops, Lissajous and Truchet tiles suit the pen plotter. Design files keep what a pattern
  was made from. Engine: `source/engine/13-patterns.js` (`UNB.pattern`, `UNB.patternLayout`); app:
  `web-app/js/patterns.js`. Tests E33, A30.

## v99 · 2026-10-19

- **The 4000-term limit is gone.** A line can now use as many terms as its samples allow (up to 16,384; filled areas
  keep their 30,000), so busy photos and fine pencil drawings come as close to their traced path as everything else.
  On the astronaut sample traced as outlines the line used 6677 terms instead of stopping at 4000, and its worst 5%
  came in from 0.12 mm to 0.07 mm off the path. Drawings and lettering need far fewer terms and are unchanged; working
  the terms out is about as fast at any count. The error chart marks 10000 when it reaches that far. 3D models too.

## v98 · 2026-10-18

- **Two new fonts for lettering.** **Chocolate (choc OS lettering)**: Nicolaas's font made from choc OS's text, where
  every letter is already the closed line choc OS prints (rounded outline letters that run into their neighbours),
  so it prints the lettering choc OS makes. **Dune Rise (thin, capitals)**: Fontswan's open-licensed (SIL OFL 1.1)
  thin geometric capitals, made single-stroke by taking the middle line of each stroke, so it loops at the stroke
  ends like the other fonts. Both read from 17.4 mm with the 0.84 mm needle (the usual 8 stroke widths: below about
  16 mm the Chocolate letters' sides come closer than the line spacing). Two tools make more of them from fonts on the
  Mac: `source/tools/line-font.py` (a font whose letters are already lines, like Chocolate) and
  `source/tools/center-font.py` (thin, even strokes, like Dune Rise). E10 and A04 check every font, the new ones too.

## v97 · 2026-10-18

From the Suggestion box (the notes of 18 October, from the Mac app):
- **A piece for each line of text.** A text of several lines (a list of names, say) now prints each line as a piece
  of its own: one continuous line each, with no strand of chocolate joining one line to the next. The Plate card has
  **Lines of text** (A piece for each line, the default / One piece, lines joined; `settings.js` defaults.textLines)
  and **One copy shows** (which piece the One copy views show). Every line is traced again from its own letters
  (`UNB.rasterText` now returns a line map per line), the pieces are packed on the plate together
  (`UNB.plateLayoutPieces`: different sizes, turned the same way, in reading order, rows from the back; Copies becomes
  "Copies of each line"), each gets its own layers, and the G-code prints them one after another like copies. The
  Plate card, the ready list, the cartridge note, the layers readout (metres and minutes for one of each line), the
  plate and Whole plate views and the export all count the pieces. The Trace and 2D tabs keep the text as one
  drawing. Tests E31, A29; challenges `birthday-pieces` and `names` (the two older birthday jobs keep the lines
  joined).
- **The layer slider shows the whole print again after a change.** Left on a few layers (to look inside), a change to
  the print kept the slider there, so the new print showed only those layers. A new print now puts the slider back on
  every layer. A14 checks it.
- **The size marks take turns below and above the slider,** so neighbouring labels (high detail and the plate, say)
  no longer run into each other. A13 checks each row and that no label sits on the slider.
- The 4000-term limit, asked about in the box: measured and written up in ROADMAP.md (Next); not changed.
- Code: the layers of a design are built by `designLayers(D, xf)` for any design (the drawing, or a text's piece);
  `layerLine`, `lineToPlate` and the per-copy paths take the design they're for. Checked: the model and lettering
  challenges come out byte for byte the same as v96 (the drawing challenges need their SVGs, which only the Mac has).

## v96 · 2026-10-18

- **Unbroken is a Mac app.** `desktop/` wraps the same page in Electron: `Unbroken.app` for Apple silicon, in its own
  window, working offline (the fonts are bundled), with Save dialogs for every export that start in the folder used
  last, its own `settings.js` (File ▸ Edit Settings…, kept in ~/Library/Application Support/Unbroken so edits
  survive updates), and the window, notes and folded cards kept between launches. Pages load from `unbroken://app/`
  so the background engines run. `node desktop/build.js` tests and builds the web app, then packages, signs (ad hoc)
  and zips the app; the icon is one continuous line (`desktop/icon.svg`). See desktop/README.md.
- Checked in the app itself (Electron on Linux, before packaging): it opens, traces with the background engines,
  loads the bundled fonts, exports G-code through the save path and remembers the folder, keeps a Suggestion box note
  and uses the user's settings.js after a restart, with no page errors.

## v95 · 2026-10-17

From trying v94 (the first notes from the app on the Mac):
- **The 2D page shows the whole drawing.** It used to fit the paper only, so a drawing bigger than the paper was cut
  off at the view's edge, and − stopped at 100%. The view now frames the paper and the drawing together; a drawing
  bigger than the paper hangs over its edge on a grey surround (with the "too big" note, as before).
- **Every view zooms out to 25%** (the line, the 2D page, the plate and the layers); Fit brings it back to 100%.
- **More paper sizes:** A6, A2, A1, US Legal and an 18 × 24 in drawing pad, grouped (ISO, US, drawing pads), and
  **Printer plate**: the chosen printer's plate as the paper, so a drawing can be laid out at the size the chocolate
  printer would print it. settings.js accepts the new names (`paper: "plate"`, …).
- Tests: A15 checks the page frame for a drawing bigger than the paper and the plate as paper; A23 checks zooming out
  to 25% and back.

## v94 · 2026-10-17

- **The last of the old name is gone** (still in beta, so no old files to keep working). The engine is `UNB` (was
  `FLT`), with `UNB_SETTINGS` in settings.js, `UNB_FONTS` and `UNB_CHROMIUM` for the tests. Design files end
  `.unbroken.json` and say `unbroken-design` inside; files saved before v94 no longer open. The browser's own storage
  uses `unbroken-` keys (folded cards, Suggestion box notes kept without a database), and anything saved under the
  old `flt-` keys moves across the first time the page loads. The project and the folders are called Unbroken too.

## v93 · 2026-10-17

- **Exported files are named after the design.** G-code is `design_needle_copies`: `welcome_084_2x-gcode.zip` holds
  `welcome_084_2x.gcode` (0.84 mm needle, 2 copies; the needle as three digits so there's only one dot in the name).
  The design name comes from the image or STL file name, or the first line of typed text, lower case, up to 20
  letters, numbers and dashes. The choc OS DXF, the pen plotter's SVG, a model's view and a saved design use the same
  name (`welcome-dxf.zip`, `welcome-plot.svg`, `welcome-view.svg`, `welcome.flt.json`), and a test print is
  `test-speed_084`. Every file used to be called `unbroken`. A project number joins the name when designs move into
  a database (ROADMAP.md, Later). A27 checks the G-code's name.
- **Compared with choc OS:** its Welcome sample against the same line through this app's G-code writer
  (`source/printer/choc-mate-2/welcome-comparison.md`). The same start, flow, retraction, wipe and end; the
  differences are the spiral climb (no seam, one extra lap), and slower, higher Z moves between copies.

## v92 · 2026-10-17

The fixes left from the code review (docs/history/REVIEW.md), two roadmap items, and a documentation tidy-up. Checked
before the Mac sync: all 58 tests pass, and the model and lettering challenges run without a break (heart-sparse now
has rows in both lobes). The six drawing challenges need their SVGs in `source/challenges/art/`, which only the Mac
has.
- **Painted areas keep their width after a re-trace at a new resolution.** The crossing-area and connector-path brush
  was scaled by the crop on screen while the run used its own, so a bigger or smaller print could paint them wider or
  narrower than drawn (`pipeline.js` `zoneMask`).
- **Stale layer runs are stopped.** The background engines now hand their worker one call at a time and can cancel
  only the calls asked for (`engine-bridge.js` `cancel(pred)`). A new layers run cancels the previous run's layer jobs
  (a filled layer's line, a model's slicing) when its settings changed, so nudging a big model's height five times no
  longer queues five full slices; the 2D page's pen line, Draw this view and an export waiting on the layers are
  left alone.
- **A saved design finds its own 3D model.** It used to match the model by an id that restarts every session, so it
  could put its turns and height on a different model. It now matches by the model's name, triangle count and size;
  when the loaded model isn't the one, the message says which STL to load.
- **The ready list works from the 3D tab:** a line for a Trace-tab card (traced, line spacing) switches to the Trace tab
  and opens the card.
- **The test print's range follows the chocolate:** From and To for layer height and speed move with the setting
  (a new chocolate, printer or speed) until you type in them; Use it keeps the strips you printed.
- **Travel speed without retraction:** travel between copies uses the printer's travel speed whether or not
  retraction is on (it was F3000 without). Files with no travel speed set are unchanged.
- **Spectrum sort:** each term's size is worked out once instead of on every comparison (16 384 samples: about
  20 → 8 ms; the order is identical).
- **Sparse "Lines" infill reaches small parts** (the heart-sparse challenge: a ring and no rows). The ring now sits one
  line spacing in, as at 100%, whatever the density, and the rows start a line spacing plus half a row spacing inside
  it, so their turnaround ends keep a line spacing from the ring (they came to about 0.85 before). Where a row splits
  round a dip (a heart's two lobes) and the next row runs across both, both sides now get their loop. A 34 mm heart
  at 25%: the emptiest 1% of the inside 3.4 → 2.5 spacings from a line; a 50 mm heart 3.6 → 2.1; solid hearts
  0.77–0.86 → 0.56. 100% fills of shapes that don't split (a disc) are unchanged byte for byte; at 50% some shapes are
  up to 0.2 spacings emptier near the ring (the row ends now keep their distance). Rings fills are unchanged.
- **Z speeds are printer settings:** `zTravelSpeed` (lifting clear before travelling, 60 mm/s) and `zApproachSpeed`
  (lowering onto a copy and the last lift, 10 mm/s) in settings.js, checked like the other printer fields. They
  default to the speeds the G-code always used (F3600 / F600), so files don't change until you change them; choc OS
  uses 120 mm/s for both.
- **Speed is in mm/s** in Fine-tuning, like the chocolate profiles, the test print and the choc OS manual (it was
  mm/min). The G-code still gets mm/min, so files don't change. Design files saved before v92 are converted when
  opened (1200 mm/min → 20 mm/s); A07 checks it.
- **Wording:** Centerline everywhere (the View menu said Centreline); Auto's tooltip gives its tolerance in mm for the
  current trace instead of "0.35 px"; Height steps by 0.05 mm like the layer height; the web-app README says
  Fine-tuning where it said Machine settings.
- **Challenges:** `models.js` makes `art/` when it's missing (a fresh copy has none).
- Docs: AUDIT.md and REVIEW.md moved to docs/history/ (kept as written); ROADMAP.md is the one list of open work; the
  README's "Start here" table, its Layers notes (start/end lines and retraction are done; `printHeight` is gone) and
  its folder layout brought up to date; DESIGN.md's paths.

## v91 · 2026-10-17

Clean-up: no changes to what the app makes. Checked by running all 30 challenges before and after each step: every
G-code and SVG file (35), and the screenshots, came out byte for byte the same (`source/challenges/compare.js`); all 58
tests pass.
- **Long functions split into named steps:** the walk (`buildWalk`: router, parts, graph, loose ends, doubling, tour,
  tags), the preview (`render`: under the line, the line, marks, circles) and the 3D layers view (`drawStack`:
  projection, lit beads, whole plate, one copy).
- **One print-settings signal** (`printSettingsChanged`, state.js): the printer, chocolate, needle and layer height
  announce a change once it's applied, and E per mm, the Fine-tuning notes and the test print follow it. Replaces
  listeners on those controls in four files that depended on running in the right order.
- **One spatial grid** (`cellGrid`, 00-util.js) instead of five hand-built ones; one region grid for overlapping shells
  and support (`regionGrid`, 12-models.js).
- **Formatted to 120 characters** with prettier (`.prettierrc.json`), comments wrapped by
  `source/tools/wrap-comments.js` (checked: the code parses to the same program before and after).
- Docs brought up to date: README (support, overhang, connectors, challenges), DESIGN.md, ROADMAP.md (re-sorted),
  REVIEW.md (status at the top: what's fixed and what's open), AUDIT.md; old challenge runs pruned.

## v90 · 2026-10-17

From the review of the v89 challenge set with Nicolaas:
- **"Jumps" are now "connectors".** The line never stops; a connector is the straight strand it prints to reach a
  part it doesn't touch (a cat's eyes inside its head). The trace readout ("· 9 connectors"), the Loose ends options
  (Connect across when much shorter / whenever shorter) and their help say so. Settings keys are unchanged.
- **Model connectors go through the middle.** Where two separate parts of a layer are about as close all along (a
  standing Y's arms, a handle), the connector used to join them at an edge, and the strands stacked into a ledge on
  the model's face. It now runs straight across between points near the middle of the layer, so the stacked strands
  sit back inside the model and the parts stand out in relief.
- PLAN.md: no bridging (chocolate can't span a gap); the Happy Birthday challenge also runs as an open line.

## v89 · 2026-10-17

Found with a new set of challenges (lettering, a snowflake, a cat, a mandala, a tree, a mug, a standing Y, a bridge):
- **Models of overlapping shells lost their body.** A mug made of a body and a handle that overlaps it: which loop of
  a layer is a hole was decided from each loop's first point, and the body's fell inside the handle, so the body was
  dropped and only the handle printed in those layers. Loops that partly overlap are now merged into one outline
  first (FLT.unionOverlaps). Test E29.
- **Text at its smallest says so.** Typing a width below what the lettering can be with this needle snapped back
  silently, and the letter-height box kept the number typed (13.27) while the letters were 17.4 mm. The box now
  shows the real letter height and the Size card says the print is as small as this lettering goes, and why. Test A04.
- PLAN.md: the technique's limits written down as a rule, and a future idea: split complex models into parts to glue.

## v88 · 2026-10-17

- **Thin wall replaces Straight wall** (Support is Off / Flared skirt / Thin wall). Everything under the model's
  overhangs, dropped to the plate, is thinned down its middle to the thinnest wall one narrow loop prints (line width +
  spacing, 2.2 mm with the 0.84 mm needle), running into the model, and flares out at the overhang slope near the top
  to hold the whole overhang. A standing r keeps its arm, with a thin wall under it (the straight wall made it a
  block); the T gets one under each arm. It uses about the same chocolate as the straight wall did (only outsides
  print, so that wall was a shell too), and every layer stays one loop. On a round model the middle is inside the
  model, so it comes out as the flared skirt. A design saved with Straight wall gets Thin wall. Tests E30, A28.

## v87 · 2026-10-17

- **Skirt + small wall removed** (Support is Off / Flared skirt / Straight wall). On a one-sided overhang the small
  wall is a second island the one continuous line has to join on every layer, a web across the gap, so it used more
  chocolate than the straight wall; on a round model it was the straight wall.

## v86 · 2026-10-17

Support for overhangs on one side (found with a challenge: a lowercase r standing up):
- **Flared skirt is now a brace.** It pulled back evenly from every edge, so a standing r's 5 mm-deep arm thinned
  away from its front and back (which overhang nothing) and dropped to the plate as a block. It now pulls back from
  its far edge only, towards the model: the r gets a gusset from the arm's tip into the stem at the overhang slope,
  the T one under each arm, and nothing reaches the plate. Round models (a mushroom's cap) still get a cone.
- **New: Skirt + small wall.** A small wall (one narrow loop wide) drops straight to the plate under the far edge of
  each overhang, and the skirt arches between it and the model. On a round model it comes out as the straight wall.
  On a one-sided overhang the small wall is a second island in every layer below the arch, so the one continuous line
  joins it to the model with a pair of connector strands on every layer: they stack into a thin web across the gap.
- Challenges: the r standing (none, skirt, skirt + small wall, wall) and lying flat (no overhang), the T and the pawn
  on a skirt + small wall. Tests E30, A28.

## v85 · 2026-10-17

**Support for 3D models.** A part that reaches out further than a bead can step (a mushroom's cap, a pawn's collar,
an arm) has nothing under it. One continuous line can't print a separate support, so the support is the print's own
outside wall, widened from the plate up, and it stays on the piece.
- Layers card (models): **Support** · Off / Flared skirt / Straight wall. Flared skirt: each layer covers the one
  above less the overhang, so the support fans out at that slope and meets the model where it can carry the rest
  (least chocolate); a narrow arm that would shrink away gets a bead-wide fin carried down instead, so no layer ends
  in the air. Straight wall: whatever the model can't reach drops straight down to the plate. Gaps narrower than a
  bead between the support and the model are closed (they'd print the model as a second loop inside).
- Fine-tuning: **Overhang per layer (mm)**, how far a layer may step out past the one below; empty = a third of the
  line width (0.28 mm with the 0.84 mm needle).
- The ready list says how far the model steps out with Support off ("Overhang: a layer steps out 1.28 mm at
  13.2 mm … turn on Support"), and which support is on.
- Engine: `FLT.modelOverhang`, `FLT.modelSupport`; `FLT.modelStack` takes `support` and `overhang` and returns the
  overhang, the support and the connector joins per layer. Tests E30, A28.
- **Challenges** (`source/challenges/`): practical prints taken through the app (load, set up, export, G-code read
  back), run with each version; new jobs aim at what changed. Seven support jobs added (pawn, mushroom, T).

## v84 · 2026-10-16

Found by using the app end to end (three drawings and three models taken through to G-code):
- **Sparse fills no longer leave out an inner ring.** A ring that neither runs beside the others (to be bridged) nor
  comes near the line (to be spliced in) was dropped without a word; it is now linked in with two connector strands
  (a 32 mm heart filled with rings at 25%: 203 → 215 mm of line). Test E29.
- **Layer counts agree.** The last lap that evens a closed line's rim was counted as a layer of its own in the ready
  list and the "slowed" note (101 layers where the readout said 100). Test E28.
- Tests: `lib/gcode.js` reads a one-copy file (it has no "; copy" line).
- Known limit, not changed: Infill "Lines" puts a ring a row spacing in from the wall and starts its rows a row spacing
  inside that, so a narrow part at a low density (a 34 mm heart at 25%) gets the ring and no rows. Use Rings, or a
  higher density, for small models.

## v83 · 2026-10-16

Dead code removed (REVIEW.md), each checked unused first; no behaviour changes:
- CSS for the old Start-from buttons (`.presets`) and the old folding groups (`details.sub`, `.sub-body`).
- The hidden file boxes `#file` and `#modelFile` and their handlers (the drop area's `#anyFile` replaced them).
- `FLT.smallestPrint`, a wrapper only test E07 used (E07 now runs `smallestPrintSteps` to the end itself).
- An impossible branch in `uncross` (an open line has no segment past its last point).
- settings.js `printHeight` (the first layer follows the layer height since v75) and `defaults.position` (the plate
  set the position anyway); an older file that has them is still read without a warning. The built-in `lineMode`.
- A systematic scan of the app's top-level functions and the engine's public ones found nothing else unused (the
  walk's `doubledFrac`, `linePix`, `jumpLen` stay: the benchmark reads them).

## v82 · 2026-10-16

- **Cut off moved to the 3D tab** (the Layers card, under Height, when a model is loaded): cutting decides what is
  printed, so it sits with the height and the layers. The model's preview on the Trace tab still fades the parts cut
  off.

## v81 · 2026-10-16

3D models:
- **Cut off the bottom and the top.** A model whose top isn't flat (a dome or a point ends in a few tiny, wobbly last
  layers) or whose bottom is round can be cut: Cut off · Bottom and Top (mm) under the model on the Trace tab. Only
  the part between is sliced and printed; the preview fades the parts cut off and outlines each cut in blue; the
  3D tab's Height is the part left (typing it scales the model so that part is that tall); the plate footprint is the
  part left; undo and design files keep the cuts; turning the model clears them (`modelStack` cutBottom / cutTop).
- **Outside contour only.** A hollow model (a cup, a vase with a real wall) used to print both surfaces of its wall:
  the outside, then a connector, then the inside. Each layer now prints its outside contour only; the inside of a
  wall and any hole are never traced, and how much of the inside gets chocolate is up to Base and Infill (Walls adds
  lines inside the outside contour). Tests E23 (a tube is one loop on its outside), E29, A17.

## v80 · 2026-10-16

From the Suggestion box ("the preview does not give a lot of shadow contrast, so it is hard to see textures"):
- **Lit beads in the 3D layers view (Solid).** Each bead is shaded by which way its side faces a light from the upper
  left, with a dark groove where beads meet and one light streak along each layer's top; layers are drawn from the
  bottom and, within a layer, from the back, so nearer beads cover farther ones. The layer texture and the model's
  form now read (brightness spread over the beads ~6 → ~35 of 255); one copy and Whole plate alike.
- **The model's own preview** is lit more from the side, faces turned away from the light go darker, and there is a
  soft highlight, so curves and steps show. Test A17.

## v79 · 2026-10-16

- **Gap between lines has its own ⓘ** saying what the spacing means: the line keeps its parts at least line width +
  gap apart, centre to centre (strands, stroke-end loops, the smallest size); only junctions may touch; for chocolate
  the flow is set for a bead exactly the needle's width, so a gap of 0 puts beads side by side, just touching, and a
  little gap leaves room for chocolate that spreads; Base and Infill at 100% work the same way; for a pen the gap is
  only how much white you want. An ⓘ can now sit next to a single box (`data-anchor`). Test A25.

## v78 · 2026-10-16

Engine fixes from the code review (REVIEW.md):
- **No more kink beside junctions on small prints.** Junction distances were recorded only 40 px out while single
  strokes ease over twice the spacing, so past a 20 px spacing (small prints, wide needles) the line jumped up to
  4 px next to a junction. Now recorded 160 px out (the walk says how far: `walk.jr`), and the ease never goes past it:
  a 30 px spacing changes by at most 0.5 px between neighbours.
- **The error readout measures the fit.** It compared the drawn line with the drawing's centre line, which doubled
  strokes sit half a spacing off on purpose, so it mostly reported that offset (the leaf: 0.47 mm). It now compares
  with the path the series was fitted to (`stageSignal` returns it as `path`): the leaf reads 0.04 mm. Stray and
  missing follow; the error box has a tooltip saying what it measures.
- **Connector lanes are faster:** each loose end's route search stops once it has the nearest 8 loose ends, and a
  matched jump's route stops at its far end (and only the cells a search reached are reset). A comb with 128 loose
  ends: 1.4 → 0.4 s at 400 px, 5.0 → 1.2 s at 800 px, the same line.
- **"At the limit":** when even the most terms can't bring 95% of the line within the tolerance, the Fit card says
  so (with how far off, in a tooltip) instead of quietly settling for the limit. Test E29.

## v77 · 2026-10-16

Print-safety fixes from the code review (REVIEW.md):
- **A 3D model's height no longer follows you back to a drawing.** Visiting a model and switching back to Image left
  the model's height (e.g. 40 mm) in the Height box, and the next chocolate or layer-height change turned the
  drawing into a 133-layer tower. The height now comes from the drawing's own layers.
- **Fine-tuning boxes are checked before they reach the G-code.** An empty or out-of-range First-layer Z, Lift,
  Speed or Layer height is replaced by the profile's value (never Z 0 into the plate, never a lift of 0 across
  finished copies), the boxes have limits, and the ready list says which box was replaced. The same values feed the
  layers readout, the model slicing and the test print.
- **settings.js:** a chocolate's costPer100g, cocoaPercent, workingTempC, layerHeight and notes are checked (a
  quoted number used to break the chocolate menu at start-up); printer maxPrintSpeed and cartridge too;
  cartridgeVolume and printHeight no longer warn when missing (printHeight isn't used any more).
- Small: density readouts are rounded (no more "55.00000000000001%"); E per mm follows a printer change at once;
  the needle hint says Fine-tuning. Test A26.
- **Tests wait for the app, not the clock** (no app change). Every browser context gets a probe (lib/app.js
  `SETTLE`) that counts the app's pending debounces and asks its background engines whether a job is running;
  `A.idle` waits until that has been quiet three checks in a row and fails after 120 s instead of carrying on. Stacked
  waits and ~25 fixed sleeps went. The runner closes every page a test opened even when it throws, fails a test that
  made no checks, and `check()` no longer passes NaN or an unknown operator. Full run 699 s → 408 s (A14 150 s → 18 s).
  Out-of-date test descriptions fixed (A12, A17, A25, E09).
- **Test A27 reads the G-code the app downloads, move by move** (lib/gcode.js): printer start lines and purge line
  first; two copies, each with its layers in order, one unretract and one wipe, no travel inside; E per mm over every
  full layer within 1% of the app's value (first and last wall laps easing in and out); feeds between the printer's
  slowest and the set speed, each layer at least the seconds per layer; first layer at First-layer Z, top at the
  height; every travel at least the lift above what's printed; a final lift before the end lines; all on the plate.
  Checked against two planted bugs (5% too much chocolate, travel 0.5 mm above the print): both caught.

## v76 · 2026-10-16

- **New name: Unbroken** · one continuous line (was the Fourier Line Tracer). The page title and header, the files
  it exports (unbroken-gcode.zip, unbroken-plot.svg, unbroken-dxf.zip, unbroken-test-….zip) and the comment at the top
  of each file. Saved designs (.flt.json), notes and settings in the browser carry on as before. The folders get the
  new name with the move to GitHub.

## v75 · 2026-10-16

The simplification round decided item by item (PLAN.md):
- **Height leads.** On the 3D tab you type the height; the layers follow (shown as "8 layers: 2 base + 6 above ·
  0.30 mm each"). Changing the base layers, the layer height, the chocolate or the printer keeps the height.
- **Fine-tuning** (was Machine, folded): layer height, speed, first-layer Z and lift start from the chocolate and
  printer profiles and can be changed per print; a changed value shows the profile's, and Back to the profile values
  resets them. First-layer Z follows the layer height. Position and E per mm stay here.
- **No Start from presets** on the Trace tab: the sliders are the controls (settings.js startFrom still works).
- **Explanations behind ⓘ:** next to the control's name (or the card's title), on hover or click; readouts and
  warnings stay on the page. The spacing and size readouts are shorter.
- **Leave small areas open** on both Base and Infill, each its own (settings.js baseMinArea, infillMinArea; an older
  file's infillMinArea sets both).
- **Cartridge warning:** chocolate per copy and per plate against one full cartridge (settings.js cartridgeVolume,
  50 ml for the choc mate 2), saying which copy it runs out in.
- **Test print** (3D tab, folded): numbered strips with one setting stepped across them (layer height, speed, gap or
  flow), the layers going round every strip; Use it puts the best strip's value into the setting (`FLT.testStrips`).
- **Layer slider** in the 3D layers view: the print up to a layer, that layer highlighted and named (base or above,
  lines and angle, density).
- **Ready to print** checklist above Export G-code: traced, line spacing, on the plate, height, layer times,
  cartridge; each line opens its card; with a red line, Export G-code asks for a second click. Test A25.

## v74 · 2026-10-15

- **One level of folding.** Cards fold; nothing folds inside a card any more. The "More…" groups are gone: their
  controls sit in their card (Tracing, Line), Image prep and Shading are their own cards (start folded), the 2D Fills
  and Export are cards, the Suggestion box shows its notes, and the 3D tab is Printer, Printer profile, Plate, Layers,
  Base, Infill, Machine (folded) and Export.
- **Base and Infill replace the Filled base switch.** Base layers start at 0; raise the number to add them. Each has
  a density (100% = rows a line width apart, touching; 0% = no fill), a pattern (Lines or Rings), an angle, and
  "Turn 90° every … layers", so a few layers can run the same way and then cross them for strength (`FLT.fillPlan`).
  Infill fills the layers above the base (default 0%, hollow); for 3D models it replaces Hollow / Solid. Old saved
  designs and settings files are read into the new boxes. Tests A12, A14, A16, A17, A19, E20, E23.

## v73 · 2026-10-15

- **Height = layers × layer height.** One 0.3 mm layer now reads 0.3 mm (it read 0.8 mm: the first layer's Z was
  counted as chocolate). The first layer prints at Z = one layer height, as choc OS does (settings.js `printHeight`
  0.3, was 0.8); typing a height sets the layers to match.
- **Filled layers read 0 without a filled base,** and at least 1 with one (the boxes are now "Filled layers" and
  "Layers above"); the total is the two added up.

## v72 · 2026-10-15

- **One drop area for every input file** at the top of the Input card: click it to choose a file, or drop one there
  or anywhere on the page. Images are traced, STL models sliced and saved designs (.flt.json) opened, whichever source
  was showing (an STL dropped on the page used to be refused as "not an image"). The separate Load image… and Load
  STL… buttons are gone; the samples stay. Test A24.

## v71 · 2026-10-15

From the Suggestion box:
- **The 3D tab in four cards that fold:** Printer (printer, chocolate, needle, profile), Plate (plate limit, copies,
  centre), Layers (filled base, height, seconds per layer, layer counts) and Export (machine settings, DXF, G-code).
- **Solid (as printed)** in the 3D layers view, on by default: every line drawn as the chocolate bead it prints, the
  needle's width and one layer tall, at true height, lit from above, layer on layer. Untick it for the thin lines with
  the height stretched.
- **A 3D model no longer leaves the last picture's drawing on the 2D page;** the page says to use Draw this view.

## v70 · 2026-10-15

From the Suggestion box:
- **The gap between lines no longer changes the print's size.** A new picture starts on the medium-detail mark once;
  after that, changing the gap or the line width moves the Size card's marks but leaves the size where it is. Only
  when lines that far apart no longer fit does the size grow, to the new smallest, with a note saying so. A new selection is a new drawing, so it starts on the mark again.
- **Fills on the 2D tab fold into a "Fills" group** (it remembers whether it was open; its heading shows how many
  shapes are filled).

## v69 · 2026-10-15

- **See every path:** on the Whole plate, the 3D layers view now shows the print exactly as the G-code makes it: the
  purge line, every copy's walls and filled base, the travel between copies (dashed, needle up) and the wipe at the end
  of each copy. Play drawing follows the same order. The Plate view shows the same from above: the base's fill lines
  under each copy, the travel and the purge line.
- Switches at the bottom of the Plate and 3D layers views turn Walls, Fill, Travel and Purge & wipes on and off
  (Travel and Purge & wipes on the Whole plate only).
- The G-code marks each layer ("; layer 3 of 12 (wall)") and the printer's start and end lines; `FLT.readGcode`
  reads a file back into moves by kind (test E28).

## v68 · 2026-10-15

- **Zoom in every view** (Line, 2D page, Plate, 3D layers): the − / + / Fit buttons at the top right, pinch or
  Ctrl / ⌘ + scroll to zoom where you point, scroll, Space + drag or the middle button to move around. Each view keeps
  its own zoom; the image tools and clicking shapes on the 2D page still land where you point.
- **One copy / Whole plate** on the Plate and 3D layers views: one copy shows just the design, framed to fill the view,
  so you can work on it; the whole plate shows every copy where it prints. In 3D, playing the whole plate prints the
  copies one after another, as the G-code does.
- Test A23.

## v67 · 2026-10-15

Your notes on the app (15 October), and choc OS's files with three needles.

- **The big view has tabs:** Line, 2D page, Plate and 3D layers. The 2D page (click shapes to fill) and the layers
  moved out of the side panel; each settings tab brings its own view. **Play drawing plays the view that's showing:**
  the circles drawing the line, the pen drawing the page and then the fills, or the needle stacking the layers.
  **Drag the 3D layers to turn them** (double-click to go back).
- **The Trace tab in cards:** Input (image, text or model) · Tracing (images only: style, threshold, smoothing, prep,
  shading) · Line (line width + gap, closed or open, loose ends, round corners) · Size · Fit (terms, Optimize).
- **Size:** its own card, with Fit inside a box. Not capped at the plate any more (the slider goes to 1 m);
  "Keep the size within the build plate" on the 3D tab caps it per printer. For text the size leads: the width and
  height boxes set the letter height, and the other way round.
- **Needle on the 3D tab:** it sets the Trace tab's line width (0.84 mm, the 18G, to start); a typed width that no
  needle has shows Custom. The Line spacing / Needle switch is gone: spacing = line width + gap.
- **Open lines in 3D:** each layer flat; at the end the needle steps straight up one layer and traces the line back.
- **Seconds per layer** (at least, 20 to start, 3D tab): quicker layers are slowed in the G-code so the chocolate
  sets, never below the printer's slowest speed (settings.js `minPrintSpeed`).
- **The printer's cartridge** (the choc mate 2's 50 cc syringe, 26.5 mm inside) is shown with the printer and edited
  only in settings.js. choc OS's files for the 0.84, 1.19 and 1.60 mm needles confirm E per mm grows with the needle
  as the tracer works it out (test E28).
- **2D exports the SVG for Saxi only** (Saxi sets the pen speeds). The flat DXF moved to the 3D tab as "DXF for choc
  OS" (one closed curve), a fallback while the tracer's own G-code is proven.
- Tests: A21 (Size card), A22 (the big view); A03, A12, A15, A16, E21, E28 updated.

## v66 · 2026-10-15

G-code made the way choc OS (the choc mate 2's own slicer) makes it, from its sample file.

- The start: the needle size for the printer (`@set global.JobNozzleDiameter`, `@call MatchNozzleSize`) and choc
  OS's purge line along the back edge.
- Retraction and wipe: the plunger pulls back 0.3 mm before travelling; each copy starts with a push forward and the
  printer's own pause, and ends with a wipe (the last 0.2 s of the line prints while pulling back).
- E per mm now follows the needle (needle × layer height ÷ cartridge cross-section), shown read-only under Machine
  settings. The typed E per mm and the chocolates' extrusionPerMM are gone: the old 0.05 was about 100 times what
  choc OS uses. Fine-tune the flow on the printer.
- New settings.js printer fields: retraction, retractSpeed, wipeTime, firstUnretractExtra, unretractPause,
  travelSpeed, cartridgeDiameter; start and end G-code filled in from choc OS.
- Test E28 checks all of this against choc OS's own file.

## v65 · 2026-10-15

Second audit round and good-practice steps (see AUDIT.md, "Round 2").

- Bugs found by two independent reviews fixed, with regression tests E26 (engine edge cases) and A20 (races):
  a one-pixel drawing no longer crashes or hangs; straight lines get a real box; closed walks are offset the same at
  their seam; open slices of a model with a hole stay one chain; line ends join across grid boundaries; padded STL
  files open; smooth plotter SVGs and Smallest shape are fast on small drawings and many shapes; a cancelled worker
  can't break the next run; an old term-count sweep can't overwrite a new trace; text typed just before switching to
  Image no longer comes back; Optimize stops when the picture or a tracing setting changes; tool clicks during a
  re-trace land in the right place; line spacing updates a model's layers; a blank image clears the 2D page; notes in
  two open tabs are both kept; undo to a model keeps your image.
- The version shows next to the title; this changelog.
- Image prep runs in the background engine (shorter pauses on big images and photos).
- A fast test run for everyday changes; a test that each piece of shared state is set only by its owner (E27).

## v64 · 2026-10-15

- One interface: the Simple / Advanced switch removed; details stay folded into "More…" groups.
- The desktop-app track dropped for now (plan kept in ROADMAP.md).

## v63 · 2026-10-15

- Never-used features removed: PDF, EPS, HPGL and plain SVG exports, 3D DXF, chocolate product records, the
  working-resolution menu, the Planned list (all in ROADMAP.md under Maybe later).
- The Suggestion box at the bottom of every tab. ROADMAP.md and DESIGN.md.

## v62 · 2026-10-15

- Code audit: the engine split into thirteen parts, duplicated code merged, about 30 bugs fixed, "can be slow" notes
  on the page (AUDIT.md).

## v1 – v61 · 2026-10-13 to 2026-10-15

Earlier versions: see the results log at the end of source/tests/README.md.
