# Material and machine

## Material

The **recipe** is the printer, the chocolate and the needle together; the panel's head names it, says whether this
print has changed any of it, and **Back to the recipe** puts every setting back.

- **Printer** (the choc mate 2 to start) and its summary: the cartridge, the plate, retraction, the shortest time per
  layer. These come from `settings.js` ([Files and settings](files.md)).
- **Chocolate**: dark, milk or white. Each sets the preview colour, its print speed and its preferred needle, and
  shows its notes (cocoa, working temperature, what to watch).
- **Needle** (inside diameter): 14G (1.54 mm) to 27G (0.20 mm), or Custom… The needle sets the line width.
- **Line**: the width + gap (changed on Line).
- **Flow**: **Layer thickness**, **Speed** (mm/s), **Flow** (%), **E per mm** (worked out from the needle, the
  layer and the 50 cc syringe), and **Overhang per layer** (how far a layer may stand out over the one below: a
  relief's and a vase's slopes use it).

The most common print failures are a thin or broken line and a first layer that doesn't stick: change Flow, and the
layer thickness or the first layer Z (Machine). The **Tests** on the print screen find the right values for a
chocolate.

## Machine

On the print screen. **First layer Z**, **Lift** (between copies), and **Position X / Y** (where the print sits on the
plate; centred otherwise). Below, the **printer profile** as set in `settings.js`: print area, layer thickness,
speeds, minimum layer time, retraction and wipe, cartridge, needles and the start / end G-code.

A new printer is added in `settings.js` by copying the commented `my-printer` example; each printer brings its own
nozzles and its own G-code lines.
