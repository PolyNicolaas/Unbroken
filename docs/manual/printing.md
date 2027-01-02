# Printing

**Print…** at the foot of the rail opens the print screen. Its big view shows the **Top view** and the **3D layers**.

## Print: the ready list and Export

The **ready list** checks the print before you export, a line each, green, amber or red: traced (terms and error);
the size (and whether the app picked it); lines kept apart for the needle; copies on the plate; every layer taking
long enough to set; how much of a cartridge it uses; far-away parts left out; how much of the picture the line
misses; the line pushed off the drawing. A line names the tool that fixes it, and that tool carries a dot.

- **Export G-code**: one file for every copy on the plate, in a zip with pictures of the print, the design,
  the original and the steps
  ([Files and settings](#files)), named after the print (the name, the needle and the
  copies: `leaf_084_1x`), zipped. A red line in the ready list asks before exporting.
- **Boxes**: the ready list notes a print that fits none of the boxes in `settings.js` (Melt and Molds' 5 × 5 in box
  to start: 125 × 125 mm inside, 50 mm deep). It's a note, not a red line: a bigger piece still exports, but it needs
  extra handling ([Rules and guidelines](#rules)). Add a box to the list in `settings.js` and the app checks that one
  too, naming the smallest box a print fits.
- **DXF for choc OS**: the line for choc OS's own slicer, as a fallback.

Unbroken never sends a file to the printer. Check the file in the 3D layers view (Whole plate draws it from the
G-code itself), then print it yourself.

## Plate

- **Keep the size within the build plate**, the plate's size, and whether it fits.
- **Copies**, the **spacing** between them, and **Rotation** (Auto, to fit, or straight only). More copies than a
  plate takes are shared evenly over the plates they need (12 copies, 10 a plate: two plates of 6): the file holds
  one plate, and the card and the ready list say how many times to print it. **Fill the plate** prints as many
  copies as fit. Copies print one at a
  time: each is finished before the next.
- **Pieces**: a text's lines as a piece for each line (in place, or packed) or one piece with the lines joined; a
  molecule in one piece or with its bonds and labels apart; a picture as **one line** or **pieces, a file each**,
  split at gaps wider than **Split at gaps of**. Every piece of a picture keeps the picture's own scale.
- **Center on plate**.

## Layers

- **Height and time**: the number of **Layers**, the **Height** (mm, the same as the Size panel's), and **Seconds
  per layer (at least)**: a small layer is slowed so the chocolate sets (20 s on the choc mate 2). The readout says
  how much chocolate it takes from the 50 ml cartridge.
- **Walls and support** (a 3D model): walls, and support built into the line from the base.
- **Base**: layers under the walls; Lines, Rings or Spiral; the whole outline or only what the line encloses;
  density, angle, turning 90° every few layers, and leaving small areas open.
- **Infill** (a 3D model): density, pattern, angle.

## Ties

For a large print with no base. The trace holds a drawing's separate parts together with as few connectors as it
can, and a tall wall held on by one strand flexes and snaps. **Tie the parts together** adds struts of two strands
across the open gaps, the full height of the walls, still part of the one line.

- **Stands up (cake topper): row to row first**: for a piece printed flat and stood on edge; the ties that carry the
  weight down (row to row, legs to letters) come first.
- **Inside a letter too**, **Longest tie**, **Ties at least … apart**.
- The card draws every tie: tap one to take it away, a faded one to bring it back, or a gap to add one. **Reset
  ties**.

## Spike

Stands a piece up in a cupcake: a chocolate spike under the middle of it, printed flat with the piece as part of the
one line. Turn on **Add a spike (cupcake topper)**; the picture shows it under the drawing, and the plate and the box
check count it.

- **Straight**: the same pointed shape on every layer, its walls straight up, like most prints. **Sharpened** (how it
  starts): each layer's point begins a little further back, so the walls slope to a point from above and from both
  sides. Nothing overhangs either way.
- **Length** (30 mm to start): from the lowest point of the piece to the tip. **Width** goes up in
  pairs of lines, from two lines side by side (1.7 mm with the 0.84 mm needle), so the fill leaves no gap. **Height up the wall** (10–100%, 100% to start): how
  much of the print's height the spike takes, from the plate up. All of it is the strongest; less uses less chocolate
  and leaves the piece standing out in front of the spike. Under 3 mm thick or wide
  the ready list says it may snap. **Left or right** moves it.
- **Filled solid** (on): rings a line width apart, touching, all the way in. Off, only the outline prints.
- **Wider at the top**: on, the top widens and reaches up between the letters, to hold on to more of the piece. Off, the
  spike is one width all the way and comes straight off the nearest flat underneath (the foot of an N): cleaner. Make it
  about as wide as the flat.
  The piece's own walls run on down into the spike, and its fill stops at the flat, so nothing shows inside the piece.
- **Rooted inside the piece** (with Wider at the top off; none to start): the fill reaches this far up inside the piece,
  for a stronger joint. It shows inside an open letter. It needs an outline with room inside; a single stroke gets none.
- A text of several lines gets a spike on each line, and the lines are packed on the plate. For one spike under them
  all, pick **One piece, lines joined** in the Plate panel.
- **When to use it**: a name, a number, a badge or a small picture that stands in a cupcake or another soft cake. Not
  for a big cake topper (it stands on the cake by itself), a piece that lies flat in a box or on a bar, or anything
  hard or frozen, where it would snap.
- **Which one**: Sharpened at 6 mm wide and 100% up the wall to start. Straight when strength matters more than going
  in easily. Less height for a print over about 10 mm tall. Shorter than 30 mm for a mini cupcake.
- It takes plate room: 16 names 61 mm wide fit a plate with spikes, 28 without. It adds about 1–2 minutes and 1 ml each.
- A thin outline (a heart, a ring) is weak just above its spike: add a base of a few solid layers, or a thicker needle.
- Not for 3D shapes, a pen plotter, or a molecule printed in pieces. No spike has been printed yet: try one first.

## Tests

- **Test print**: one G-code of numbered strips, one setting stepped from strip to strip: layer thickness, speed,
  gap between lines, flow or first layer Z. Print it, then enter the **best strip** and **Use it**.
- **Test matrix**: nine copies of this design on one plate, each with its own speed, flow and layer thickness (a
  Taguchi L9). Score each copy 1–5 after printing, and **Use the best levels** puts the best of each setting into
  Material.
