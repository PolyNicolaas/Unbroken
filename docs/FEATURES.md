# The features

Written by `source/tools/feature-map.js` from the code (run it again after adding or changing a feature; don't edit
this file by hand). How modules work, and how to add one, is in DESIGN.md, Modules.

Each feature is a folder in `web-app/features/`, a line in `web-app/settings.js` (`features`), and the parts of
`web-app/index.html` marked `data-feature="name"`. To try the app without one, add `?off=name` to the address; to
work on one, its folder, its marked parts of the page and its tests are everything it is.

| Feature | What it is | Scripts | Lines | Parts of the page | Tests |
|---|---|---|---|---|---|
| **plotter** | made for a pen plotter: the Plot step, pens, fills, SVG | `plot.js` | 1081 | 6 | E22, A15, A16, A32 |
| **model** | a 3D model (STL) sliced into layers | `model.js`, `sample-skull.js` | 870 | 9 | E23, E30, E50, A17, A28 |
| **vase** | Make a vase (needs model) | `vase.js` | 1117 | 2 | E57, E59, E62, A59, A62, A66, A93 |
| **relief** | a picture, text or pattern standing out from a wall (needs vase) | `relief.js` | 638 | 14 | E65, E66, E67, A72, A77 |
| **morph** | a vase whose shape changes into another up the wall: a letter, a drawing (needs vase) | `morph.js` | 1181 | 14 | E68, E70, E71, A85, A87 |
| **dims** | 2D · 2.5D · 3D in the header in place of "For": what it is decides the tools shown | `dims.js` | 445 | 0 | A83 |
| **patterns** | the pattern styles (labyrinth, spirograph, wave portrait …) | `pathpad.js`, `patterns.js` | 620 | 4 | E33, A31 |
| **molecule** | a molecule drawn from its name | `molecule.js`, `moleditor.js` | 981 | 5 | E39, E40, E44, A40, A45, A50 |
| **badge** | a name and a number on a shape, fitted to the needle | `badge.js` | 349 | 3 | A10 |
| **pieces** | a text printed as a piece per line | `pieces.js` | 464 | 1 | E31, A29, A70 |
| **camera** | a photo of a drawing, straightened | `camera.js` | 513 | 5 | E37, E43, A36, A44 |
| **cutout** | cut the subject out of a picture | `cutout.js` | 312 | 2 | E38, E43, A39 |
| **levels** | Grey levels | `levels.js` | 279 | 2 | E34, E36, E41, E45, A32, A42, A43, A46 |
| **optimize** | Optimize and the starting points | `optimize.js` | 294 | 2 | A08 |
| **testprint** | the test print | `testprint.js` | 168 | 1 | A25, A48 |
| **matrix** | the test matrix | `matrix.js` | 277 | 1 | E46, A49 |
| **ties** | ties: more connectors across the gaps between parts, for a large print | `ties.js` | 274 | 1 | E63, A71 |
| **spike** | a filled spike under a piece, to stand it up in a cupcake | `spike.js` | 253 | 1 | E75, A10 |
| **live** | the Live switch: off, changes wait for ▶ Update | `live.js` | 53 | 2 | A91 |
| **boxes** | which box (settings.js boxes) a print fits; a note when it fits none | `boxes.js` | 76 | 0 | A61 |
| **printpicture** | pictures of the print, from a few angles and like a photo, in every G-code export's zip | `photo.js`, `printpicture.js` | 750 | 0 | A10 |
| **help** | the manual in the app: the ? button (docs/manual/, built by source/tools/manual.js) | `help.js` | 286 | 1 | E73 |

## How each one joins the app

### plotter

made for a pen plotter: the Plot step, pens, fills, SVG

- steps and chips of the map: plot, fills, pexport
- made for: plot
- controls saved with a design: 13
- moments it answers: save, restore, designUI, redraw, lineReady, fitWidth, drawnAsIs, buildFile, lineMode, pageBox
- moments it announces: sized

### model

a 3D model (STL) sliced into layers

- examples: skull
- steps and chips of the map: art
- kinds of art: model
- moments it answers: ready, buildFile, save, modelRestore, modelEnter, modelFile, modelDraw, modelPlate, modelLayers, modelPrintedMM, modelHeight, artUI
- moments it announces: modelSized, redraw, vaseName, preset, modelSave, modelRestoring

### vase

Make a vase (needs model) Needs: model.

- examples: wavyvase
- steps and chips of the map: vprofile, vshape, vtexture, vmove, vrim
- moments it answers: ready, modelSave, modelRestoring, modelSized, agentStatus
- moments it announces: vaseSending, vaseShown, vaseLabelled, vaseReshape, agentShape

### relief

a picture, text or pattern standing out from a wall (needs vase) Needs: vase, model.

- moments it answers: artKind, vaseSending, vaseReshape, artUI, sourceChanged, vaseShown, vaseLabelled, lightDefault
- moments it announces: vaseSending

### morph

a vase whose shape changes into another up the wall: a letter, a drawing (needs vase) Needs: vase, model.

- steps and chips of the map: mbottom, mtop, msize, mchange
- moments it answers: engines, artKind, vaseName, vaseSending, vaseShown, vaseLabelled, ready, agentShape

### dims

2D · 2.5D · 3D in the header in place of "For": what it is decides the tools shown

- examples: letters
- moments it answers: artUI, dimNow

### patterns

the pattern styles (labyrinth, spirograph, wave portrait …)

- examples: labyrinth, spirograph, portrait
- steps and chips of the map: art
- kinds of art: pattern
- moments it answers: sized, artUI, artSave, artRestore, fillPattern
- moments it announces: pageBox

### molecule

a molecule drawn from its name

- examples: theobromine
- steps and chips of the map: art
- kinds of art: molecule
- controls saved with a design: 1
- moments it answers: artSave, artRestore
- moments it announces: plateUI

### badge

a name and a number on a shape, fitted to the needle

- examples: badge
- steps and chips of the map: art
- kinds of art: badge
- moments it answers: artUI, sized, artSave, artRestore, readyDesign, agentStatusMore

### pieces

a text printed as a piece per line

- moments it answers: piecesOn, piecesApart, piecePlate, pieceLayers, lineLifts, plateUI, piecePlateText, pieceShown, agentStatusMore
- moments it announces: piecesPacked, textWalk, printLineKey

### camera

a photo of a drawing, straightened

- moments it answers: artUI, engines

### cutout

cut the subject out of a picture

- moments it answers: engines, pictureCut, workingKey, workingPicture, toolRender, toolDown:cut, toolMove:cut, toolUp:cut, handEditsReset, keepCut, save, restoredSource

### levels

Grey levels

- steps and chips of the map: levels
- moments it answers: prepUI, levelSettings, levelFlags, noLinesAdvice, fillMask, levelFills, levelWord

### optimize

Optimize and the starting points

- moments it answers: sourceChanged, optimize, inkReference, preset

### testprint

the test print

- steps and chips of the map: tests

### matrix

the test matrix

- steps and chips of the map: tests
- controls saved with a design: 11
- moments it answers: designUI, layersReady
- moments it announces: piecesOn, modelLayers

### ties

ties: more connectors across the gaps between parts, for a large print

- steps and chips of the map: ties
- controls saved with a design: 6
- moments it answers: wallLine, layersKey, layersReady, designUI

### spike

a filled spike under a piece, to stand it up in a cupcake

- steps and chips of the map: spike
- moments it answers: printLine, printLineKey, layersKey, piecesPacked, layerLine, lineRoom, lineUnder, designUI, layersReady, readyDesign, agentStatusMore
- moments it announces: piecesOn, plateUI

### live

the Live switch: off, changes wait for ▶ Update

- moments it answers: hold, launch, runNow

### boxes

which box (settings.js boxes) a print fits; a note when it fits none

- moments it answers: boxFit, readyDesign

### printpicture

pictures of the print, from a few angles and like a photo, in every G-code export's zip

- moments it answers: exportFiles
- moments it announces: lightDefault

### help

the manual in the app: the ? button (docs/manual/, built by source/tools/manual.js)


