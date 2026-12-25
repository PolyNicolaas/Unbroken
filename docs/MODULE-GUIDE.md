# Adding a drawing module

A drawing module makes a picture of its own (a badge, a molecule, a labyrinth). The app's existing size, layers,
copies, checks and G-code do the rest. The module to copy is **Badge**: `web-app/features/badge/badge.js` (the card)
and `source/engine/22-badge.js` (the drawing). DESIGN.md explains features in general; this page is the short way.
(Agreed with Nicolaas, 24 December 2026.)

## The rules

- **The drawing knows nothing of the needle.** It's thin lines and closed shapes in mm. One generic step,
  `UNB.fitDesign`, fits it to the needle and joins it into one line. The same drawing then works for any needle, and
  later for clay.
- **It pushes standard tracing settings and locks none** (`trace()`). Back to standard puts back tracing settings only.
- **Its own choices are on its own card** (a badge's shape and joins), not with the tracing settings.
- **The core never names it.** What it is comes from what it hands to `addArtKind`.

## Which way does it make its line?

| The drawing | Do this | Like |
|---|---|---|
| Thin lines and shapes that have to become one printable line | Hand the plain design to `UNB.fitDesign`, and draw it again at every size and needle | Badge |
| Already one exact line, or lines that can be stretched to a size | Hand over the paths | Patterns, Molecule |

## The parts

1. **The drawing**, in the engine: `source/engine/NN-name.js`, a function from the choices to a plain design,
   `{ shapes, parts }` (the form is at the top of `21-fit.js`). No page code. List the file in `core.js` (its parts
   and the comment on top) and in `index.html`.
2. **The feature**: `web-app/features/<name>/<name>.js`. In `index.html`: its button in the Input switch, its card and
   its `feature(…)` tag. In `settings.js`: its on / off line. In `css/app.css`: its name in the rule under "the input in
   use shows its own card".
3. **What it hands the app**:

   | With | What |
   |---|---|
   | `addArtKind(key, …)` | `label`, `icon`, `radio`, `name()`, `note()`, `trace()` (its standard tracing settings), `original()` (what it was made from, for the export's zip), `apply()` (draws it: `useSource("picture", linesPicture(D), name)`, then `startSize(W, W / H)`) |
   | the same, when it's drawn again at each size | `sized(W)` (a width was set: draw it at that width), `smallest()` (the smallest that reads with this needle) |
   | the same, for a pen plotter | `drawnOK: true`, `vectors(pen)`: its lines as drawn |
   | `addMapNode("art", { cards: ["h-…"] })` | its card in the Art tool |
   | `on("artSave")`, `on("artRestore")` | its choices, saved with the design |
   | `onPrintSettings(…)` | another needle or gap: draw again, only when the line's width or gap changed |
   | `addExample(…)` | its example |
   | `addReadyCheck(…)`, `on("readyDesign")` | what can go wrong, with a code |
   | `addAgentSetting(key, apply, { check, early: "needle" })`, `on("agentStatusMore")` | an agent's way in, and what it reads back |

4. **Tests**: one for the drawing (every size and choice: one line, no crossings, like E74) and one through the app
   (like A101); a line in A61's record (it switches off clean). A100 covers the tracing settings by itself.
5. **Documents**: a section in `docs/manual/inputs.md`, its key in `docs/manual/manual.json`, its settings in
   `web-app/AGENT.md`, a starting point in `settings.js` (`starts`) if an agent will be asked for it, its test words in
   `source/tools/feature-map.js`. Then `node source/tools/feature-map.js`, `node source/tests/run.js --doc` and
   `node source/tools/manual.js`.

## Worth knowing

- **Parts let into a shape and parts standing on it are the same to the shared step**: `cut: true` or `false`.
- **Legs**: `legs` says which ways a part's join may go. Give them; without them it goes the shortest way.
- **It says what went wrong** (`notes`): `parts-touch`, `loop-closes` and `too-close` print but read badly; `no-join` and
  `not-one-line` leave something out, so make those a red line.
- **`UNB.fitSmallest` tries many sizes**: call it in the background (`PIPE.call`) and keep the answer.
- **Look at real words and odd ones** (Wi-Fi, José, 100, one letter), not only the first example. Each of those found a
  fault that FRED / 80 didn't.
- **Try it unfinished**: `false` in `settings.js`, then open the app with `?on=<name>`.
