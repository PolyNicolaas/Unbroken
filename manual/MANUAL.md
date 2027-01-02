# The Unbroken manual · v228

Built by `source/tools/manual.js` from `docs/manual/` (don't edit this file). The same manual is in the app (the **?** button).

## Contents

- [Start here](#start)
- [The screen](#screen)
- [Inputs](#inputs)
- [Tracing a picture](#tracing)
- [The line and its size](#line-and-size)
- [Material and machine](#material)
- [Printing](#printing)
- [3D shapes](#shapes-3d)
- [Pen plotting](#plotting)
- [Files and settings](#files)
- [Rules and guidelines](#rules)
- [Driving Unbroken as an agent](#agent-calls)
- [How an agent works with a person](#agent-playbook)
- [The agent system](#agent-system)
- [Reference](#reference)
- [What's new](#whats-new)
- [Keeping this manual](#about)

<a id="start"></a>

## Start here

Unbroken turns a picture, some text, a pattern or a shape into **one continuous line**, and writes the file that
draws it: G-code for a chocolate printer (the choc mate 2), or an SVG for a pen plotter. A chocolate printer can't
stop the flow or lift the needle mid-print, so everything it makes has to be a single line that never breaks. That
is what the app is for.

### The first five minutes

1. **Pick something to start from.** Tap **Examples** at the top of the tool rail (left) and pick the Leaf, or
   **Input** and choose Picture, Text, Pattern, Molecule or Badge. You can also drop a picture anywhere on the page, paste
   one, or paste a link to one.
2. **Say what it's for**, at the top of the rail: **2D** (a pen plotter), **2.5D** (a line built up in layers on a
   printer: most chocolate prints) or **3D** (a full shape: a vase, a morph, a relief or an STL file).
3. **Look at the line.** The big view shows the traced line over the picture. The label in its corner reads the
   terms, the error and the connectors (see [The line and its size](#line-and-size)).
4. **Set the size** with the **Size** tool. Bigger keeps more detail; the app suggests sizes.
5. **Print…** at the foot of the rail opens the print screen: the checks, the plate, the layers and **Export
   G-code**. (For a pen plotter it's **Plot…** and **Export SVG for Saxi**.)

Nothing is sent to the printer from the app: you export the file, check it, and print it yourself.

### What each page of this manual covers

| Page | For |
|---|---|
| [The screen](#screen) | The rail, panels, the big view, the bottom bar and its menus |
| [Inputs](#inputs) | Picture, Text, Pattern, Molecule, Badge, the camera and the examples |
| [Tracing a picture](#tracing) | Tracing, Grey levels, Image prep and the hand tools |
| [The line and its size](#line-and-size) | Line, Size, Drawing and Math |
| [Material and machine](#material) | Chocolate, needle, flow and the printer |
| [Printing](#printing) | The print screen: checks, plate, layers, ties, spike, tests, export |
| [3D shapes](#shapes-3d) | Vase, morph, relief and STL files |
| [Pen plotting](#plotting) | 2D: the page, pens, fills and the SVG |
| [Files and settings](#files) | Saving designs, names, Live, settings.js and theme.css |
| [Driving Unbroken as an agent](#agent-calls) | The calls a script or an AI agent uses |
| [How an agent works with a person](#agent-playbook) | The playbook from the agent trials |
| [The agent system](#agent-system) | How the agent service is built, step by step |
| [Reference](#reference) | Generated lists: settings by name, examples, features, tools |
| [What's new](#whats-new) | The latest versions, from CHANGELOG.md |
| [Keeping this manual](#about) | How the manual is made and kept up to date |

The **?** button at the top right opens this manual inside the app, at the page for the tool you have open.

**For AI agents:** start at `llms.txt` beside the app (or `window.unbroken.guide()` in the page): it points to the
agent playbook (how to work with a person) and the calls, as plain markdown files.

<a id="screen"></a>

## The screen

Made for an iPad or a computer. The picture fills the window; everything else sits round its edges.

### The top bar

- **Unbroken** and the version (it reads "dev" when the page runs from the source folder).
- **Name**: the print's name. Every file you save or export is named after it. Left empty, it's named after the
  text, pattern or picture (shown in grey).
- **?**: this manual.

### The tool rail (left)

At the top, what you're making: **2D** (Plotter), **2.5D** (Layers) or **3D** (Shape). The tools under it follow
that choice and the kind of art.

| Tool | What it opens |
|---|---|
| **Examples** | A small menu of examples (2D · 2.5D, 3D), and Open… and Start over |
| **Input** | Picture, Text, Pattern, Molecule or Badge: where the line comes from |
| **Picture / Text / Pattern / Molecule / Badge** | The settings of the input in use (the tool's name and icon follow it) |
| **Grey levels**, **Tracing** | For a picture (Tracing also for a molecule, a pattern or a badge): how it's read and traced ([Tracing a picture](#tracing)) |
| **Line**, **Size** | The line and how big it is ([The line and its size](#line-and-size)) |
| **Drawing**, **Math** | Play the circles drawing the line; the series behind it |
| **Layers** | How tall, a base, infill ([Printing](#printing)) |
| **Material** | Printer, chocolate, needle and flow ([Material and machine](#material)) |
| **Print…** / **Plot…** | The output's own screen |

A 3D shape has its own tools instead of Line and Size: a vase's Profile, Shape, Texture, Movement and Rim; a
morph's Bottom, Top, Size and Change ([3D shapes](#shapes-3d)).

- A tool opens its settings as a **panel** beside the rail. Tap the tool again, the panel's ×, or Esc to close it;
  the picture takes the room back. One panel at a time.
- A **dot** on a tool means a warning from the ready list is about one of its settings. Print… carries the dot too.
- Each tool shows its result under its name (Line: "one line · 332 terms", Size: "37.9 × 33.6 × 0.3 mm").

### The output's screen

**Print…** (or **Plot…**) opens the output's own screen. Its rail holds **Design** (back to the design, to the
tool you had open), **Print** (the checks and Export), **Plate**, **Machine**, **Layers**, **Tests**, **Ties**, **Spike** and
**Material**; for a pen plotter **Plot** and **Export** (and **Fills**). The big view shows **Top view** and **3D
layers**.

### The big view

- Zoom with − / + / Fit at the top right, pinch, or Ctrl / ⌘ + scroll; pan by scrolling, Space + drag or the
  middle button. Each view keeps its own zoom.
- **One copy** / **Whole plate** (Plate and 3D layers): the design alone, or every copy where it prints. The whole
  plate in 3D is drawn from the exported G-code itself, so the purge line, travel and wipes show.
- **Solid (as printed)** draws each line as a bead of chocolate at the needle's width; **From above** looks
  straight down; **Walls**, **Fill**, **Travel** and **Purge & wipes** switch parts on and off.
- The dashed box marked **as printed** is the print's size, square to the plate.

### The bottom bar

| Control | Does |
|---|---|
| **Trace** | On: the art becomes the line. Off: the art as it is, nothing traced (a pattern or text plots as its exact lines) |
| **Live** | On: each change is worked out as you make it. Off: changes wait for **▶ Update** (for big or slow designs) |
| **Play drawing** | Watch it being drawn: the circles drawing the line, the pen drawing the page, or the layers stacking up |
| Undo / Redo | Ctrl/⌘ Z and Shift Ctrl/⌘ Z, up to 100 steps |
| **File ▾** | Save design, Open design…, Start over ([Files and settings](#files)) |
| **View ▾** | What the preview shows (below) |

**Tools** (under the bar, for a picture): **Select** an area of the line to change · **Erase** parts of the
picture · **Start**: where the line starts · **Draw** on the picture · **Crossings**: paint where the line may cross
itself · **Paths**: paint where connectors should run.

#### The View menu

Play speed · what's behind the line (the source image, the detected lines or nothing) · how the line is drawn
(Centerline, Width (faded), As printed) · the Solid view's **Light** (Auto, Front, Raking: raking shows a relief
best) and where it comes from · Circles · **Connectors** highlighted · **Moved lines** (orange where the spacing
pushed the line away from the drawing: make the print bigger) · **Size box** · **Problems** (crossings and spacing
breaks) · **Plate mini-map** · **All settings** (also shows the settings that don't apply now, greyed, each saying
when it applies).

<a id="inputs"></a>

## Inputs

**Input** on the rail picks where the line comes from, one at a time: **Picture**, **Text**, **Pattern**,
**Molecule** or **Badge**. Each keeps its own settings while another is in use. A 3D shape comes in through the **3D**
button instead ([3D shapes](#shapes-3d)).

### Picture

- **Camera**: take a picture of a drawing, a print or anything else; the page is found and straightened.
- **Image…**: choose a file, or drop one anywhere on the page, or paste it.
- **Draw**: sketch your own on the preview with a mouse, finger or stylus.
- **Open link**: paste a link to a picture (`https://…/picture.png` or an SVG). The site has to let other pages load
  its pictures; most image hosts and Wikimedia do, and the label says so when one doesn't. An SVG with only a
  viewBox (most logos) comes in at 1600 px on its long side.
- **Photo · Clean up as a photo**: finds the page in a photo, straightens it and cleans the paper to white.
- **Straighten**: turn a few degrees, or a quarter turn left or right; As loaded puts it back.
- **Image prep** (folded at the foot of the panel): see [Tracing a picture](#tracing).

Line drawings trace best: dark strokes on a light ground. Photos and soft greys work better through Grey levels or a
picture pattern.

### Text

Type up to 12 lines. Pick a **font** (filter them: All, Plain, Rounded, Script, Display): Sans, Script (joined),
Chocolate (choc OS lettering), Pebble, Bad Script, Desert (display capitals) and others. Set **letter spacing** (the
font's default, even gaps, or the font's own joins), the letter and word gaps, line spacing and alignment.

**Lettering for a printer** (on for a printer, off for a plotter):
- **Join letters along the baseline**, so the line runs low between letters, out of sight.
- **Close near-misses**: strokes that almost touch are joined.
- **Measure the smallest height**: the readable letter size for this needle (the Size panel says which letter sets
  it).
- **Leave out i and j dots**.

A text for a printer is built straight from the font's strokes: each stroke a ribbon the line runs round, the
letters joined where they come closest, round letters opened at the top. Text of several lines can print as a piece
per line ([Printing](#printing), Plate).

### Pattern

Generated art: a labyrinth, a spirograph, wave rows, a vibrating spiral and others, each with its own settings
(sizes in mm, switches, a path you can draw for some). A **picture pattern** draws a picture with the pattern
(the Wave portrait example). Patterns that cross themselves need **Allow overlaps** (Line) to print.

### Molecule

Type a name or a SMILES and it's drawn as its structure (from PubChem, laid out by RDKit, loaded the first time
it's needed). **Draw or edit…** opens a structure editor on the preview. The Plate can print it as one piece or with
its bonds and labels apart. Example: Theobromine, chocolate's own.

### Badge

A name, a number, or both, on a shape, drawn in capitals as one closed line that never crosses itself. The app fits it
to the needle and draws it again when the needle or the size changes, so the line stays the right width.

- **Shape**: **Box**, the words inside; **Oval**, the words round the outside with the name on top.
- **Joins**, how the letters hold on: **Hidden**, one short join a letter; **Touching**, the letters sit against the
  edge; **Strong**, a thick border all the way round, with more chocolate.
- **Font**: Sans, or Rounded, which also has accents, Greek and Cyrillic.
- **Letter height**: the size. The width on the Size tool works too, and the letters follow.
- **Smallest that fits**: the smallest letters that read well with this needle. Under that, the card and the ready list
  say what goes wrong (letters run together, an inside closes up). The number comes from the screen: print one first.

For a pen plotter it can go to the page as drawn, its letters as single strokes.

### Examples

**Examples** on the rail: Leaf, Still life, Face, Shapes & text, Smiley, Labyrinth, Spirograph, Wave portrait,
Lettering, Theobromine and Badge (2D · 2.5D); Skull cup, Wavy vase and A into B (3D). Under **Yours**: **Open…** (a
picture, an STL or a saved design) and **Start over**. An example can also be opened from the address:
`index.html?example=leaf` (the full list is in the [Reference](#reference)).

<a id="tracing"></a>

## Tracing a picture

How a picture becomes the line. These tools show only while the input is a picture.

### Tracing

| Setting | Does |
|---|---|
| **Trace style** | **Centerline**: one line down the middle of each stroke (drawn out and back as two strands, a line spacing apart). **Outline**: a line along the edges, round each shape |
| **Ink threshold** (−60 … 60) | Higher takes in lighter parts. **Auto** picks one |
| **Smoothing** | Evens out wobble in the picture (in mm at the print's size) |
| **Ignore specks under** | Leaves out dots and bits shorter than this |
| **Drop far-away parts** | Leaves out small parts far from the rest (a share of the picture) |
| **Light lines on dark** | For white lines on a dark ground |

Centerline on bold letters can look like an outline: each stroke is drawn as two strands one line spacing apart
(0.84 mm with the 0.84 mm needle and no gap), so on strokes 2–3 mm wide they sit near the edges. That is expected.

**Optimize tracing** (in the Line panel's Fit card) tries tracing settings for you and keeps your size, needle and
painted areas. It can take a minute. Run it at the final size: its smoothing is in mm, so it no longer fits once the
size changes.

### Grey levels

Off, the picture's lines are traced. **2 to 6 blocks**: the picture becomes that many flat greys and the edges
between them are traced; each grey can be traced, filled or both, or skipped. **Tap the background** marks the
background grey. Good for photos and still lifes.

### Image prep

Folded at the foot of the Picture panel.
- **Select the object**: drag a box round the object; what looks like its surroundings (the floor, the wall behind)
  is removed and becomes white paper. Then paint **Keep** over parts that went missing, or **Remove** over what isn't
  the object. **Remove the cut-out** undoes it.
- **Brightness**, **Contrast**, **Remove plain background**, **Even out lighting**, and **Reset**.

### The hand tools

On the bar under the preview: **Select** traces only an area of the picture (drag a box; the preview shows the whole
picture while you choose) · **Erase** parts of the picture · **Start** sets where the line starts · **Draw** on the
picture · **Crossings** paints where the line may cross itself · **Paths** paints where connectors should run.
Painted areas and erasing are saved with the design.

### Reading the result

- **error** (mm) is the line against the strokes that were traced: half of *stray* (how far the line strays from
  the drawing) plus *missing* (how far the drawing is from the line). It can't see a part the trace left out.
- **connectors**: straight strands the line prints to reach a part it doesn't touch (it never stops). View ▾ →
  Connectors highlights them.
- The print screen's ready list has a **coverage** line when the line misses much of the picture's dark parts.

<a id="line-and-size"></a>

## The line and its size

### Line

**On a pen plotter** the line can be **One continuous line** (traced; plots without lifting) or **Separate strokes**
(traced; the pen lifts between them). With Trace off, the art plots **as drawn**. A printer always makes one line.

**Spacing.** A chocolate line has width: the **line width** comes from the needle (0.84 mm for the 18G), and the
**gap between lines** adds room on top of that, to keep the next line off the chocolate already laid (0 to start:
lines a needle width apart, 0.84 mm centre to centre; raise it if neighbouring lines run together). The panel's header shows the closest
gap in the line now.

| Setting | Does |
|---|---|
| **Path** | **Closed loop** (ends where it starts) or **Open** (separate start and end) |
| **Loose ends** | At a stroke's end: loop back along the stroke, or connect across to the next part when that's much shorter, or whenever it's shorter |
| **Stroke ends** | The turn at a stroke's end: a smooth turn, a small loop or a round loop |
| **Round corners** | Rounds sharp corners to a radius (off to start). Large radii melt small letters together |
| **Export simplification** | How far the exported path may stray to drop points (0.05 mm) |
| **Crossings** | Keep them (the pure Fourier curve), remove where the line doubles back, or remove all |
| **Allow overlaps** | Lets the line cross itself: needed for patterns like the spirograph |

**Back to standard** (at the top of the Line and Tracing panels): puts the tracing settings back and says how many
are changed; a ↺ beside a setting puts back that one. The needle, size, copies and material stay as they are. A
molecule, a pattern or a badge starts with standard settings of its own, and keeps its changes to itself: the picture's
settings are as you left them when you go back to it.

**Fit** (the same panel):
- **Optimize tracing** ([Tracing a picture](#tracing)).
- **Complexity (terms)**: how many terms of the Fourier series draw the line. More follows the picture more closely;
  **Auto** picks the count where the error stops improving. The term count is picked again only when the print is
  traced at a finer resolution (past about 100 mm along the long side), so it can stay put after a resize.
- The **error**, **stray** and **missing** numbers, in mm.

### Size

One size everywhere: the print's outside **as printed**, square to the plate.

- The **width slider** runs from the **smallest** that keeps every line a line spacing apart, with a mark for the **plate**.
  A new picture starts inside 40 × 40 mm (nine to the 5 × 5 in box; at the smallest when that's bigger), and the ready list says "Size picked for you" until you type a size. Bigger
  keeps more detail; where the line had to move off the drawing it's shaded orange (**View**, Moved lines).
- **Width** × **Depth** × **Height** (mm) on a printer; Width × Height on a plotter's page. Height is how tall the
  print stands; it's the same box as Layers' Height, and either one moves the other.
- **Letter size** (text): the letters' size, linked to the width. The panel says the smallest readable size for
  these letters with this needle and which letter sets it.
- **Fit inside a box**: type a width and depth, then Fit.

Lettering needs room: with the 0.84 mm needle, letters under about 10 mm tall, or strokes under about 2.5 mm wide,
wobble or blob. The app's picked size is often too small for a logo with text.

### Drawing

**Play the drawing**: each circle turns at its own speed and the tip of the last one draws the line. Slow, Normal or
Fast; **Show the circles** on or off. On the print screen, Play stacks the layers instead.

### Math

The series behind the line: x(t) and y(t) are each a sum of circles (a term is one axis at one frequency), ordered
by size so the slider keeps the strongest first. **Your series** shows the actual numbers in mm, the table of terms,
and the **error score**: ½ (stray + missing).

<a id="material"></a>

## Material and machine

### Material

The **recipe** is the printer, the chocolate and the needle together; the panel's head names it, says whether this
print has changed any of it, and **Back to the recipe** puts every setting back.

- **Printer** (the choc mate 2 to start) and its summary: the cartridge, the plate, retraction, the shortest time per
  layer. These come from `settings.js` ([Files and settings](#files)).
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

### Machine

On the print screen. **First layer Z**, **Lift** (between copies), and **Position X / Y** (where the print sits on the
plate; centred otherwise). Below, the **printer profile** as set in `settings.js`: print area, layer thickness,
speeds, minimum layer time, retraction and wipe, cartridge, needles and the start / end G-code.

A new printer is added in `settings.js` by copying the commented `my-printer` example; each printer brings its own
nozzles and its own G-code lines.

<a id="printing"></a>

## Printing

**Print…** at the foot of the rail opens the print screen. Its big view shows the **Top view** and the **3D layers**.

### Print: the ready list and Export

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

### Plate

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

### Layers

- **Height and time**: the number of **Layers**, the **Height** (mm, the same as the Size panel's), and **Seconds
  per layer (at least)**: a small layer is slowed so the chocolate sets (20 s on the choc mate 2). The readout says
  how much chocolate it takes from the 50 ml cartridge.
- **Walls and support** (a 3D model): walls, and support built into the line from the base.
- **Base**: layers under the walls; Lines, Rings or Spiral; the whole outline or only what the line encloses;
  density, angle, turning 90° every few layers, and leaving small areas open.
- **Infill** (a 3D model): density, pattern, angle.

### Ties

For a large print with no base. The trace holds a drawing's separate parts together with as few connectors as it
can, and a tall wall held on by one strand flexes and snaps. **Tie the parts together** adds struts of two strands
across the open gaps, the full height of the walls, still part of the one line.

- **Stands up (cake topper): row to row first**: for a piece printed flat and stood on edge; the ties that carry the
  weight down (row to row, legs to letters) come first.
- **Inside a letter too**, **Longest tie**, **Ties at least … apart**.
- The card draws every tie: tap one to take it away, a faded one to bring it back, or a gap to add one. **Reset
  ties**.

### Spike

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

### Tests

- **Test print**: one G-code of numbered strips, one setting stepped from strip to strip: layer thickness, speed,
  gap between lines, flow or first layer Z. Print it, then enter the **best strip** and **Use it**.
- **Test matrix**: nine copies of this design on one plate, each with its own speed, flow and layer thickness (a
  Taguchi L9). Score each copy 1–5 after printing, and **Use the best levels** puts the best of each setting into
  Material.

<a id="shapes-3d"></a>

## 3D shapes

**2.5D** is a line built up in layers: the same line on every layer. **3D** is a full shape whose line changes as it
rises. Tap **3D** at the top of the rail; it asks how:

- **From this line**: a **Vase** or a **Morph** from the line you have, or a **Relief** from the picture, text or
  pattern.
- **New**: a new **Vase**, a new **Morph**, or an **STL file…**

Every 3D print is still one continuous line, spiralling up with no seam. Tapping 2.5D comes back to the line's
source as it was. The **Kind** card (the Vase, Morph or STL tool) switches between them and shows the shape's size.

### Vase

A profile turned round, written lap by lap (nothing is sliced).

| Tool | Sets |
|---|---|
| **Profile** | The curve from the plate to the rim (drag points, tap to add one, Remove point). Start from a Cylinder, Bulb, Tulip, Footed or Bowl; the **Height** |
| **Shape** | The shape from above: circle, polygon, star, flower, flat, or a drawing traced earlier; a twist from bottom to rim; a lean |
| **Texture** | The wall's surface: ribs, rings, grid, weave, diamond, or a relief |
| **Movement** | What the needle does as it goes round: a wave, a zigzag or loops; their size and count; shift each layer (straight columns to spirals); a lattice; the strength up the wall |
| **Rim** | Plain, flared, rolled (a doubled wall at the top) or scalloped |

The hint under the profile says how wide the vase is and, with a base (Layers), how much it holds in mL (inside the
wall, above the base), for reference. Without a base it's open at the bottom.

Every lap has to sit on the one below, so a big shift or lean needs a small size: the hints and the ready list check
it. A small vase's layers can be too quick to set; the Layers panel says how to fix that (bigger, more copies, a
base).

### Morph

A shape at the bottom that changes into another at the top as the wall rises.

- **Bottom** and **Top**: each a **drawing** (draw on the canvas: a closed stroke is a shape, an open one a line
  made a wall's width) or **letters** (fonts such as Chocolate and Desert; Mirror; Solid letters).
- **Size**: the canvas (its size is the piece's size) and the height. About 20 mm tall is enough for one letter; the
  app says when it's too short.
- **Change**: where the change starts and ends, how the two ends pair up (corner to corner, evenly), the **turn** of
  the top (**Auto turn** finds the smallest that prints), twist and lean. The panel says whether it prints.

### Relief

A picture, text or pattern standing out from a wall printed upright, layer by layer (made from the 3D menu's
Relief). The Texture tool has the relief's rows: how the greys become height (**Smooth**, **Steps** or **Shapes**),
a text's or pattern's line width, the **inset** (the face as it will print: tap a part to press it in, again for
flat, again to raise it; what the printer can't make shows in orange), **Swap out and in**, which way it goes from
the wall, and where it sits (front, back, a face, or round). Transparent parts of the picture are the bare wall.
The Solid view's **Raking** light (View ▾) shows a relief best.

### STL file

A 3D model sliced into layers, each fitted with a Fourier series. Turn it (tip forward, tip sideways, turn), set its
height in Layers, add walls, support and infill. Big models load and slice slowly. **Draw this view** makes a line
drawing of the model from the preview's angle, to trace or to plot; **Export SVG** saves that drawing.

Example: the **Skull cup**.

<a id="plotting"></a>

## Pen plotting

Tap **2D** at the top of the rail. A pen has no width limit, so the printer's line spacing doesn't restrict the
drawing. The line can be one continuous line, separate strokes (the pen lifts), or with Trace off the art **as
drawn** (a pattern's or a text's exact lines).

**Plot…** at the rail's foot opens the plot screen:

- **Plot (the page)**: the paper (A6 to A1, Letter, Legal, Tabloid, inch sizes, the printer plate, or custom),
  **orientation**, **margin**, and each **pen's width and colour**. The drawing is fitted inside the margins.
- **Fills**: pens that fill shapes: tap or drag across shapes on the page to fill them, with hatching or contours
  that can follow the picture's tone.
- **Export**: **Export SVG for Saxi** (one layer per pen; Saxi sets the pen speeds), with **Smooth curves** on or off.

Play drawing on the page shows the pen drawing it, then its fills.

<a id="files"></a>

## Files and settings

### Designs

- **File ▾ → Save design** downloads one `.unbroken.json` file: the image or text, every setting, the selection,
  erasing, the start point and painted areas, the plate, layers and paper, and the fill pens. View options aren't
  saved.
- **File ▾ → Open design…**, or drop the file on the page, restores it exactly.
- **File ▾ → Start over** (tap twice) clears the design and every setting, as the app first opens. Save first.
- Undo and redo step through the same design state, up to 100 steps.
- A design also keeps **what made it**: the picture file exactly as it came in (a logo's own SVG, a photo's own
  JPEG), and **the steps**: each change made on screen, and an agent's calls.

### Every export keeps what made it

Every export (G-code, DXF for choc OS, the plotter's SVG, a model's view) is **one zip** with:

1. **the file** to print or plot;
2. **a picture of the print** (G-code only): `…-preview.png`, one sheet with the print from above, at an angle and from
   the front, the plate with its copies, and its size; and `…-photo.jpg`, the print rendered like a photo. The photo
   needs a graphics card; without one the sheet is drawn more simply. Both are drawn from the G-code's own path, so they
   show the line as planned, not how the chocolate settles;
3. **the design** (`.unbroken.json`): every setting, the original and the steps. Open it (File ▾ → Open design…) to
   change something and export again, instead of starting over;
4. **the original**: the picture file as it came in (`original-…`), or the text or molecule (`original.txt`);
5. **the steps** (`…-steps.md`): what was done, in plain words, an agent's calls as code, and the ready list at export.

Steps older than the undo history (100) aren't kept; the design still holds every setting.

### Names

The **Name** box at the top names every file: G-code, the saved design, SVG, DXF. The G-code's name also has the
needle and the copies (`jakarta-140mm_084_1x`).

### Live

**Live** (bottom bar), on: every change is worked out as you make it. Off: changes wait, and **▶ Update** shows how
many; one press works them out together. For big or slow designs. Kept on this device, not in the design.

### The address

| Add | To |
|---|---|
| `?example=leaf` | Open an example (the list is in the [Reference](#reference)) |
| `?src=https://…/logo.svg` | Open a picture from a link |
| `?off=vase,plotter` | Try the app with features switched off |
| `?on=name` | Try a feature that ships switched off |
| `?help=printing` | Open this manual at a page |

### settings.js

`web-app/settings.js` is meant to be edited by hand: **chocolates**, **needles**, **printers** (each with its
nozzles, speeds, cartridge and its own G-code), **boxes** (the boxes pieces are packed in), **paper**, every control's starting value (**defaults**), the
starting-point **presets**, the text and undo **rules**, deeper **engine** numbers, and which **features** are on.
Each value has a comment with its unit and allowed values. If the file has a mistake the app still opens, on its
built-in values, and says what's wrong; run the tests after editing (`npm test` in `source/tests`): test E14 names any
wrong entry.

### theme.css

`web-app/css/theme.css` holds the look: every colour (light and dark mode), the fonts, and three dials: `--corner`,
`--text` and `--space`. Test E15 checks it.

### Running and publishing

Open `web-app/index.html` in a browser; nothing is uploaded. Served over http (for example `python3 -m http.server` in
the repo's folder) it traces in the background and stays responsive. `node web-app/build.js` runs every test and only
then builds `web-app/dist/`, the copy published on GitHub Pages.

<a id="rules"></a>

## Rules and guidelines

The one place for the rules of how Unbroken's work is made for people: by an agent, or by us at the app. Every other
page (the agent playbook, the agent calls, the agent system) points here instead of keeping its own copy. When a rule
changes, change it here, with the date and who decided it, and nowhere else.

**Rules** are always followed. **Guidelines** are how we work best; break one only with a reason, and say it.
**Words** says what we mean by a few words people use.

### Rules

1. **Never send anything to a printer.** Export the file; a person checks it and prints it. (17 October 2026) An
   agent never exports past a red line in the ready list: it fixes it, or tells the person why it can't be fixed.
   The red lines and notes, with their codes and usual fixes, are listed in the manual's Reference (The ready list's
   checks). (20 December 2026)
2. **Pieces should fit one of our boxes.** Today that's the 5 × 5 in box: pieces up to 125 × 125 mm fit it. Larger
   pieces need extra handling, so they're a conversation with the owners of Melt and Molds. A soft limit: bigger is
   allowed, but say so when you show it. The boxes are a list in `web-app/settings.js` (`boxes`, the room inside
   each); add a size there and the app checks it too. The ready list notes a piece that fits no box, and
   `status().box` names the smallest box it fits. (The owners, 20 December 2026) A piece of 40 × 40 mm or
   less fits nine to a layer, so a new picture starts at that size. (Nicolaas, 24 December 2026)
3. **Words and molecules use their own generators.** When someone wants words (a name, a message, a date), type them
   into the Text source (`set({ input: "text", text })`) rather than tracing a picture of the lettering: its
   single-line fonts give better results. A molecule goes through the Molecule source (`set({ molecule: "caffeine" })`),
   not a picture of the structure. Trace a picture only when the lettering or drawing is itself the design, such as
   a logo's own type. (The owners, 20 December 2026) **A badge** (Words) goes through the Badge input
   (`set({ badge: { name, number } })`), not the Text source or a picture of it. (Nicolaas, 24 December 2026)
4. **Each line of text is its own piece.** A text of several lines prints a piece per line, kept where it was typed
   (`settings.js` defaults `textLines: "in-place"`, the app's start); don't join the lines into one. (The owners,
   20 December 2026) A badge is one piece, whatever its lines. (Nicolaas, 24 December 2026)
5. **Say what hasn't been checked.** Nothing an agent makes has been printed yet, and the size rules in the playbook
   come from screen previews. Say so when you deliver. (1 December 2026)

### Guidelines

1. **Options before questions.** People don't know what they want until they see it. Ask only what a picture can't
   show (printer or plotter, a rough size, how many, what it's for), then make options. (23 November 2026)
2. **Show what will be printed, not the line work.** People judge the chocolate. (Nicolaas, 1 December 2026)
3. **Compare like with like.** Every option on one sheet, at the same scale, with its numbers.
4. **Keep every option.** `save()` each one, so you can go back to it with `load()` when the person picks.
5. **Recommend one.** End every set of options with the one you'd pick and why: the one that fits a box, unless
   the person asked for something bigger.

6. **The app's own tools first, your own drawing second.** Text, Molecule, Patterns, Badge and any other module know how to
   make a line that prints. Draw a picture yourself only for what none of them makes, and draw it for the needle: the
   playbook, "Making your own picture". (Nicolaas, 24 December 2026)
7. **A person's logo is theirs to give.** Ask for the file rather than drawing it from memory, and don't draw someone
   else's logo or character.
8. **Suggest a spike when a piece has to stand in something soft**, and only then. The table under When to use a spike
   says when, and which settings. (Suggested 1 January 2027, from screen previews; change it once some are printed)

### When to use a spike

The Spike (from v227) is a filled chocolate point under a piece, printed flat with it, to stand it up in a cupcake.
These are suggestions from screen previews: no spike has been printed yet.

| Someone wants | Spike? | Do this |
|---|---|---|
| A name, a number or a small picture standing in a cupcake | **Yes** | `start("cupcake-topper")`: sharpened, 30 mm, 6 mm tall |
| A set of cupcake toppers, one name each | **Yes** | One name first as a test print, then the set: a spike takes plate room (16 of a 61 mm name fit, 28 without) |
| A two-line message on one cupcake | **Yes** | By rule 4 each line is its own piece with its own spike. To stand as one, the lines have to be joined (`textLines: "one"`): show that as an option and say it's the exception |
| A badge (a name and a number) on a cupcake | **Yes** | The Badge input, 6–8 mm tall, with the spike |
| A piece standing in a slice of cake, a brownie or another soft dessert | **Maybe** | Same as a cupcake; ask how deep it is, and keep the spike shorter than that |
| A big cake topper (about 120 mm, 25 mm tall) | **No** | It stands on the cake by itself (Words) |
| A piece that lies flat: in a box, on a bar, on a plate | **No** | The spike only adds something to break |
| Something hard, frozen or crusted (a chocolate bar, a cookie, ice cream from the freezer) | **No** | It would snap; lay the piece on top |
| A cup, a vase, a relief or an STL | **No** | The Spike isn't there for 3D shapes |

Which spike:

- **Sharpened** to start; show **Straight** beside it when strength matters more than an easy way in (it keeps its full
  thickness to the tip, for about 0.4 ml more).
- **Leave the width at 6 mm.** 4 lines (3.4 mm) for a small, light piece. Two lines is the thinnest it goes, and the
  one most likely to snap: only when someone asks for it.
- **Height up the wall 100%** for pieces 6–8 mm tall. Less when the print is taller than about 10 mm (30% of a 25 mm
  print is already 7.5 mm thick), or when the piece should stand out in front of its spike.
- **Filled** always, unless someone asks for hollow.
- **Wider at the top** on, for the strongest hold. Off (`flare: false`) when someone wants it cleaner or narrower: one
  width straight off the nearest flat of the piece. Set the width to about the flat's own (4 lines under the foot of an
  N). Leave `rootMM` at 0: fill inside an open letter shows, and Nicolaas didn't like it. Raise it only when
  someone asks for a stronger joint, and say it shows.
- **Length 30 mm** for a standard cupcake. Shorter for a mini one: no longer than the cake is deep.

### Recommendations

What the trials found works. Start here, and show something else as another option, not instead. Every number here
comes from screen previews until it's been printed. An agent applies a row's settings with `start(id)`; the size is
its own call (the boxes). The table is kept in `web-app/settings.js` (`starts`): change it there, not here.

<!-- starts: written from settings.js starts by source/tools/manual.js; change them there -->
| For | Start with | Why |
|---|---|---|
| **A logo** | Outline, about 110 mm wide (inside the box), 3 mm thick, after `optimize()` at that size · `start("logo")` | Centerline garbled the letters of three logos out of three; the app's own picked size (34–79 mm) is too small for lettering |
| **Lettering in a picture** | Letters at least **10 mm** tall, strokes at least **2.5 mm** (0.84 mm needle) | Smaller wobbled or blobbed; drop a tagline that small, or retype it as text |
| **Words** | The Text source, **Sans** and **Script (joined)** first, fitted inside the box, 2 mm thick · `start("words")` | They read best; Script's smallest readable size can be over the box: show it as the bigger option |
| **A molecule** | **Centerline**, on the **16G** · `start("molecule")` | Outline goes round every bond and label: twice the chocolate, and the labels turn into zigzags |
| **A badge: a name and a number on a shape** | The Badge input, letters **11 mm** tall on the 0.84 mm needle, 8 mm tall, **Touching**; show the box and the oval, and **Strong** beside it · `start("badge")` | It joins every letter by itself and says when they're too small; Strong adds about 4 mm each way and half as much chocolate again (no print has compared the three yet) |
| **A picture you draw yourself** | Solid black on white, one connected shape, thin strokes **one needle wide** (0.88 mm on the 0.84 mm needle), drawn in mm at the size it prints; Outline, about 44–60 mm wide, 8 mm tall (the playbook, Making your own picture) · `start("drawing")` | The line follows the edge of the black: 0.5 mm strokes pinched, 1.3 mm and wider came out hollow, and floating parts and holes are joined wherever is shortest |
| **A cake topper** | Outline, **about 120 mm** on its longest side (`fitInside: [120, 120]`), **25 mm** tall, no base, no ties, on the **14G or 16G** · `start("cake-topper")` | Fits the box; a single bead looks thin at that height on the 0.84 mm needle |
| **A cupcake topper: a small piece on a spike** | The piece about 40–60 mm wide, **6 mm** tall, with the **Spike**: 30 mm long, sharpened, filled solid · `start("cupcake-topper")` | The spike starts as thick as the print is tall, and thicker is stronger; no spike has been printed yet, so try one before making a set |
| **A molecule cake topper** | The topper in **centerline** on the **16G**, about 120 mm; 15 mm tall when one copy needs more than a cartridge · `start("molecule-topper")` | About 37 ml and 87 min for caffeine at 25 mm; outline needed 72 ml, more than a cartridge |
| **A cup** | At least about **32 mm** across at its narrowest; a solid base (4 layers) for a cup that holds something · `start("cup")` | Narrower laps can't take their 20 s to set, even at the slowest speed |
<!-- /starts -->

For every piece:

- **Chocolate**: one copy under the **50 ml** cartridge (`status().layers.chocolateML`); a lower topper (15 mm) when
  it isn't. A red line in the ready list otherwise.
- **Copies**: as many as the person asked; when they need more than one plate, say how many plates (the ready list's
  `copies-dont-fit` note).

### Words

- **Cake topper**: a centerpiece. The outline built up tall in layers, printed upright and set on the cake as it
  comes off the plate. Not solid, no ties. About 25 mm tall, on a larger needle (14G or 16G), and sized to fit the
  box: about 120 mm on its longest side (a soft size: a bigger one is a conversation with the owners, rule 2).
  (Nicolaas, 3 December 2026; the box, 20 December 2026)
- **Cupcake topper**: a small piece on a chocolate spike (Spike), printed flat and stood up in a cupcake. Not the cake
  topper above. (Nicolaas, 1 January 2027)
- **Badge**: words and numbers held together by a shape and printed as one line, such as a name standing on a box with
  a number inside. The Badge input makes them. (Nicolaas, 24 December 2026)
- **A box**: one of Melt and Molds' boxes, listed in `settings.js` (`boxes`). Today one: 5 × 5 in and 2 in deep; a
  piece up to 125 × 125 mm fits it (rule 2).

### Changing a rule

Edit this page: the rule, then the date and who decided it in brackets. Numbers the app checks live in
`web-app/settings.js`, not in the code (the boxes are its `boxes` list): change them there, and say so in
CHANGELOG.md. `node source/tools/manual.js` copies this
page beside the app (`manual/RULES.md`), where `llms.txt` and `window.unbroken.guide()` point agents first.

<a id="agent-calls"></a>

## Driving Unbroken as an agent

How an agent (Claude in Chrome, a Playwright script, a test) works the web app the way a person does, and reads what
it did as data instead of screenshots. Written after the first agent trial (`docs/AGENT-TRIAL.md`); the calls since
v159.

The ids and calls here are kept stable: a change to any of them is a breaking change, listed in CHANGELOG.md.

### Start

| To | Do |
|---|---|
| Open a picture from a link | `index.html?src=https://…/logo.svg`, or type the link in the Picture card's link box (`#picUrl`, then `#picUrlGo`), or paste the link anywhere on the page. The site must let other pages load its pictures (Wikimedia and most image hosts do); if not, the chip says so. |
| Open a file | `#picFile` (pictures) or `#anyFile` (a picture, an STL or a saved design) |
| Start on an example | `?example=leaf` (also `still`, `face`, `shapes`, `smiley`, `lettering`) |
| Turn a feature off | `?off=vase,plotter` |

SVGs with only a viewBox (most logos) come in at 1600 px on their long side, in the viewBox's shape.

### Know when it's done

- `document.body.dataset.state`: `loading`, `empty` (nothing to trace yet), `working` or `ready`. Ready means every
  job (trace, size search, layers, Optimize tracing, the coverage check) has finished and the app has been quiet for
  half a second.
- `await window.unbroken.whenReady(ms)` resolves with `status()` once it's ready (or empty).
- The corner label (`#chip`) is a live region: terms · error · connectors.

### The calls (window.unbroken, since v159)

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
| `await start(kind, more)` | A kind of piece's starting point (`settings.js` `starts`, the Recommendations in [RULES.md](#rules)): `"logo"`, `"words"`, `"molecule"`, `"badge"`, `"cake-topper"`, `"cupcake-topper"` (a piece on a spike), `"molecule-topper"`, `"cup"` …, its settings applied (a cup's vase made first), then `more` as `set()` takes it. Not the size: aim for what `start.start` says. Answers `status()` with `adjusted` and `start: { id, name, start, why }`; an unknown kind is refused, naming the ones there are. |
| `await replay(design, changes)` | The design made again with a change: the design (from `save()`, or the `.unbroken.json` in an export's zip) back on screen, then the change set as `set()` takes it: `replay(design, { needle: "1.19" })`. Starts from the design's own settings, so only the change differs. Answers `status()` with `adjusted`. |
| `await view(v)` | What the big view shows: `"line"`, `"plate"`, `"layers"`, `"page"`. |
| `status()` | What's on screen (below). |
| `guide()` | Where to read how to use the app: `{ start, rules, playbook, calls, manual, note }`, links beside the page. An agent pointed at the app starts at `llms.txt` (the same links); the page's head and the console say so too. |
| `await whenReady(ms)` | Waits for ready (or empty), answers `status()`. |

### Read what's on screen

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

### 3D shapes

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

### The controls behind the calls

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

### How to work with a person

The rules first: [`docs/RULES.md`](#rules), the one place for the rules and guidelines. Then the full playbook, with what the trials taught (sizes for lettering, when to split into pieces, what made things
worse): [`docs/AGENT-PLAYBOOK.md`](#agent-playbook).

Make options first, then refine (decided 23 November 2026): people rarely know what they want before they see it.
Ask up front only what a preview can't show: printer or plotter, and a rough size or box. Then show a few distinct
options side by side with their numbers (whole picture at the app's size; larger after Optimize tracing; split into
parts; simplified), let the person pick, and turn their words into the refinements above, showing each new version
next to the last.

Never send a file to a printer: export only, for the person to check (decided 17 October 2026).

<a id="agent-playbook"></a>

## How an agent works with a person

How an agent takes someone's request ("a cake topper of this logo", "a small cup that holds 25 mL") to a file that
prints, using Unbroken through `window.unbroken` without the screen. The calls are in `web-app/AGENT.md`; this page
says how to use them with a person. Written from the trials: the Polimeks and +Jakarta logos (23–24 November), the
Gateway City Big Band topper and the 25 mL cups (1 December), the N centerpiece topper (3 December), a logo, a text
and a molecule topper (20 December), and FRED / 80, sixty small badges (22 December). The trials are in `AGENT-TRIAL.md` and `AGENT-TRIAL-2.md`.

### The rules

**Read [Rules and guidelines](#rules) first.** It's the one place for them: never send anything to a printer,
pieces should fit one of our boxes, words and molecules through their own generators, a piece for each line of
text, options before questions, show what will be printed, and the recommended starting points for each kind of
piece. This page says how to follow them; where the two disagree,
RULES.md wins.

### The loop

#### 1 · Ask two things, and what it's for

- **Printer or pen plotter.** Assume the printer (the choc mate 2, 0.84 mm needle) when the person talks about
  chocolate.
- **A rough size**, if they have one, and **how many**.
- **What it's for**, when that changes how it's made: a cake topper is a centerpiece that sits upright on the cake
  as printed (below); a cupcake topper is a small piece on a spike; a set goes in a box; a cup holds something.

Don't ask about style, thickness, ties, texture or tracing settings: show them as options.

#### 2 · Pick the kind of piece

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

#### 3 · Read the picture before tracing (flat prints)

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

#### Making your own picture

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

#### 4 · Make 3–4 options that differ in kind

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

#### 5 · Show them side by side, as printed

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

#### 6 · Refine in plain words

- Turn the person's words into settings: "bigger" (`widthMM`, `vaseWidthMM`), "thicker" (`printHeightMM`), "more
  twist" (`vaseTwist`), "a flared rim" (`vaseRim`), "clean up the letters" (`optimize()` at the size), "fewer lines
  between the letters" (`looseEnds`, or pieces), "make 12" (`copies`). AGENT.md has every name.
- Show the new version next to the last one, the same way as step 5. A few variants a round at most.
- When nothing works, say so and why ("the strokes are 2.5 mm, too narrow for two strands"), and the next thing to
  try (bigger, another style, a finer needle, retyping the text).

#### 7 · Judge it honestly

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

#### 8 · Deliver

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

### Four worked requests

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

### Fixes to the app

#### Done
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

#### Next, biggest first
0. From trial 2 (`AGENT-TRIAL-2.md`): words in a line apart (the joining strand reads as an underscore). The runner
   (an MCP server) waits until the app is hosted on our own hardware (docs/manual/agent-system.md).
1. **A pause for quick layers**: an option in the G-code to wait until a layer has had its 20 s, so small cups and
   feet can print.
2. **A starting size for lettering**: start a picture with text where its strokes are wide enough (the ready list's
   `small-lettering` measure, v217), not at 40 mm.
3. **Check the lettering numbers against prints**: the trial logo at 110 mm (the recommended size) is under them
   (9.8 mm parts, 1.5 mm strokes in Outline) yet read well on screen.
4. **A relief's settings by name**: its rows and the inset's taps, so an agent can make one without the screen.

#### Smaller
6. **Optimize and size**: when the size changes after optimizing, say the smoothing was picked for the old size and
   offer to run it again.
7. **Round corners**: warn when the radius is large next to the letters (1.8 mm wrecked 10 mm letters).
8. **Text**: the Sans font has no İ (Polimeks' dotted I came out as a "?").
9. **status() on the Design step**: "Layers still being worked out" reads as a warning there; report the layers
   pending separately.

### Open questions

- Every size rule here comes from screen previews. A test print of lettering at 8, 10, 13 and 16 mm letter height
  (the test-print matrix), now with no gap, would set them.
- How well does a 25 mm single-bead wall stand on the 14G and the 16G: do the long diagonals lean? Could the larger
  needles take thicker layers (faster prints)?
- How strong is an 8 mm piece stood on its legs, and how deep do the legs need to go?
- Is a finer needle available for the choc mate 2? It would change every size rule above.

<a id="agent-system"></a>

## The agent system

How an AI agent uses Unbroken to take someone's picture to a file that prints, without the app's screen, and how
that grows into a storefront. Planned 30 November 2026. **Status: a plan.** The app's side (the calls in
[Driving Unbroken as an agent](#agent-calls)) is built and tested; the parts below are not built yet. The
storefront comes later. This page is the plan to build from, and it changes as each part is built.

**Decided 20 December 2026:** the app stays on GitHub Pages for now. The runner (Step 1) and everything after it wait
until the app is hosted on our own hardware; then the runner drives the published site. Where an agent's files go
is still to decide. Until then an agent uses the app through `window.unbroken` in a browser, as in the trials.

### The parts

```
 person ── chat ──▶  the agent (Claude)               instructions: the playbook
                         │  tool calls                 reference: this manual (MANUAL.md)
                         ▼
                     the runner (an MCP server)        one session = one page, one folder
                         │  window.unbroken.*
                         ▼
                     Unbroken (the web app, headless)  the same code a person uses
                         │
                         ▼
                     files: options sheets, designs, G-code ──▶ review queue ──▶ Nicolaas prints
```

1. **Unbroken**: the app as it is. `window.unbroken` drives it the way a person does and answers with plain data
   (since v159). Nothing here is a second copy of the app.
2. **The runner**: a small program that opens Unbroken in a headless browser and offers its calls as **tools** to
   an agent, through MCP (the Model Context Protocol: the standard way to give Claude and other agents tools).
3. **The agent**: Claude, with the runner's tools, the playbook ([How an agent works with a
   person](#agent-playbook)) as its instructions, and this manual as its reference.
4. **Later, the storefront**: a website where a customer chats with the agent, picks an option and orders it. Every
   file still waits for Nicolaas to check and print it.

"Without the GUI" means the agent never clicks or reads the screen: it calls tools and gets data and pictures back.
Underneath, the runner still runs the real page in a browser no one sees.

### Why a headless browser first

The engine already runs in Node, but the app's logic around it (the pipeline, the layers, the export) still reads
its settings straight from the page's controls (DESIGN.md, "Logic reads the page directly"). A browser-free core
would mean doing that step first and keeping a second path in step with the page. Running the page itself instead:

- the agent gets exactly what a person gets, every feature included, the day it ships;
- nothing can drift between the screen and the agent;
- the test suite already drives the app this way (Playwright and headless Chromium), so the know-how and the pieces
  exist.

The cost is a browser per session (a few hundred MB of memory and a second or two to start). That's fine for one
person and for a small shop. The browser-free core is the last step, when volume makes it worth it.

### Step 1 · The runner

A new folder, `agent/`, in the repo:

| File | Does |
|---|---|
| `agent/runner.js` | Starts Chromium (Playwright), serves `web-app/` (or opens the published site), one page per session; waits on `whenReady()` after every call; keeps the session's files in a folder |
| `agent/mcp-server.js` | The MCP server: the tools below, over stdio (local) or HTTP (hosted) |
| `agent/tools.js` | Each tool's name, description and input, **built from the manual's Reference** so a renamed setting can't leave the agent behind |
| `agent/README.md` | How to run it and attach it to Claude |

**The tools**, each a thin wrapper round one call:

| Tool | Uses | Gives back |
|---|---|---|
| `open_picture` | `open(url)`, or the file chooser for an upload | `status()` |
| `open_example` | `?example=` | `status()` |
| `make` | `make(what)`: a vase, a morph, a relief, back to 2D or 2.5D | `status()` |
| `parts` | `parts({ widthMM })` | the picture's bands and groups, sizes and stroke widths in mm |
| `select` | `select(box)` | `status()` |
| `set` | `set({ … })`, every name in the [Reference](#reference) | `status()`, or the name it refused |
| `optimize` | `optimize({ keep })` | what changed |
| `snapshot` | `snapshot({ pxPerMM })` | a picture the agent can look at, at a known scale |
| `save_option` / `load_option` | `save()` / `load(design)` | the option's name and numbers |
| `compare` | several options' snapshots at one scale, laid out on one sheet | the sheet as a picture, with each option's size, terms, error, connectors and warnings |
| `export` | `export(kind, { download: false })` | the file, saved to the session folder and the queue |
| `status` | `status()` | what's on screen |
| `read_manual` | `web-app/manual/MANUAL.md` | a page of this manual |

**Rules the runner keeps**, whatever the agent asks (the rules for what's made are in [Rules and guidelines](#rules),
the one place for them):
- no tool sends anything to a printer (decided 17 October 2026); export only, into the review queue;
- a time limit on every call, and a cap on calls and options per session;
- pictures only from `https://` links or an upload, and a size limit;
- each session its own page and folder; nothing carries over between customers.

**Done when** a script, with no screen, takes the trial logos (Polimeks, +Jakarta, the Gateway City Big Band logo) and a few
examples to options sheets and G-code, and the files match what the same settings give by hand.

### Step 2 · The agent, for Nicolaas

No hosting yet: attach the runner to Claude (Claude Code, or the Claude desktop app) as a local MCP server, and give
it the playbook. Ask it in plain words: "40 mm wide, 12 copies, cake topper". Then:

- run it on real orders and keep each run as a challenge (`source/challenges/`), so a new version of the app can be
  checked against the last;
- print what it makes, and put what the prints teach into the playbook (the size rules for lettering are still from
  screen previews);
- when it reliably gets there, write the agent's instructions as one prompt file in `agent/`, built from the
  playbook, for the hosted agent to use.

### Step 3 · Hosted

A small server that can run Chromium (a container on Fly.io, Render, Railway or a VPS; not GitHub Pages, which only
serves files):

- the runner over HTTP, and the agent loop itself (the Claude API with tool use, or the Claude Agent SDK), behind a
  simple web API: start a session, send a message, get the reply with its pictures, list the files;
- storage for each session's pictures, options, designs and G-code (the plan for accounts and data is in
  `docs/DATA-PLAN.md`);
- a **review queue**: every exported file waits for Nicolaas's check;
- limits: on tokens and tool calls per session (the agent's cost), on sessions at once (the browsers' memory).

### Step 4 · The storefront (later)

A website: upload a picture or describe the piece, chat with the agent, see the options side by side, refine in
plain words, pick one, choose the chocolate and the number, pay (Stripe Checkout, for example), and follow the
order. Orders land in the review queue; Nicolaas checks, prints and ships. To decide before it opens: prices; how
many rounds of changes are included; a box the customer ticks saying they may use the picture (logos are often
someone else's); ingredients and allergen information; shipping chocolate in warm weather.

### Last · The browser-free core

When the browser costs too much: DESIGN.md's step 4 (read the controls once into a plain options object) lets the
pipeline, layers and export run from plain data in Node. Then a command line (`unbroken trace logo.svg --width 90
--gcode`) and the runner can swap the browser for it behind the same tools: the agent doesn't notice.

### What the app needs for this

From the playbook's list, biggest first:
1. ~~**Variations side by side**~~: done in v207: `unbroken.save()` and `unbroken.load(design)` (the design file as
   data), so the runner can keep options and switch between them; the comparison sheet is then the runner's.
2. **Small parts against the needle**: the picture's smallest letter height and stroke width at the chosen size, in
   the ready list and `status()` ("tagline 4 mm tall: too small for the 0.84 mm needle").
3. **A starting size for lettering**: start a picture with text where its strokes are wide enough.
4. ~~**3D through the calls**~~: done in v207 for vases and morphs: `make("vase")` and the vase's and morph's settings
   by name, `status().shape`, and a 3D `snapshot()`. Still to do: a relief's own settings (its rows and the inset).

Each comes with its test, like every other call (A69 checks the calls).

### How the agent stays in step with the app

- **One manual.** The agent reads the same manual as the Help panel: `web-app/manual/MANUAL.md`, published with the
  site at `manual/MANUAL.md`.
- **The build checks it.** Test E73 fails when a setting `set()` knows, a call, a tool, a feature or an example
  isn't in the manual, or when the manual's built files are older than its sources.
- **The calls are a contract.** The ids and calls in [Driving Unbroken as an agent](#agent-calls) are kept stable;
  a change is a breaking change, listed in CHANGELOG.md. The runner reads `status().version` and says when it's
  running against a version it hasn't been checked with.

### Decisions to make

- Where to host, and the budget per design (the model, and how many rounds).
- Whether the agent may export without a red line cleared (today it may only with `anyway`).
- What a customer sees of the numbers (terms, error) or only the pictures and plain words.

<a id="reference"></a>

## Reference

Written from the code by `source/tools/manual.js` (don't edit by hand): these lists are always what the app has.

### Settings by name: `unbroken.set()`

Applied in this order, each settled before the next. How each is used: [Driving Unbroken as an agent](#agent-calls).

| Name | Control | Note |
|---|---|---|
| `madeFor` | `#artForPlot` `#artForPrint` |  |
| `input` | – | (the one in use already: left alone, so a starting point that names it doesn't load it again) |
| `text` | `#textIn` |  |
| `font` | `#font` |  |
| `needle` | `#needle` |  |
| `chocolate` | `#chocolate` |  |
| `tracing` | – | every tracing setting back to the input's standard (trace.js), before any set with it |
| `style` | `#modeOutline` `#modeCenter` |  |
| `threshold` | `#sens` | −60 … 60: higher takes in lighter parts |
| `smoothing` | `#blur` | the Smoothing slider, 0 … 30 |
| `ignoreSpecks` | `#minLen` | 0 … 200 |
| `fillNarrowGaps` | `#fillNarrow` | an outline for a printer: narrow gaps filled |
| `dropFarAway` | `#far` | 0 … 40 (% of the picture) |
| `looseEnds` | `#loose` |  |
| `cornersMM` | `#corner` |  |
| `crossings` | `#uncross` |  |
| `allowOverlaps` | `#overlaps` |  |
| `lineGapMM` | `#lineGapMM` |  |
| `widthMM` | – | (the drawing's width, as it always was; the Width box shows the size as printed since v171) |
| `pieces` | `#picPieces` |  |
| `splitMM` | `#picSplit` | pieces: split at gaps of (mm) |
| `heightMM` | – |  |
| `letterHeightMM` | `#capH` |  |
| `fitInside` | `#fitW` `#fitH` `#fitBtn` |  |
| `terms` | `#auto` `#terms` |  |
| `copies` | `#copies` |  |
| `fillPlate` | `#fillPlate` | as many copies as fit the plate |
| `printHeightMM` | `#printHeightMM` |  |
| `baseLayers` | `#baseLayers` | 0: none |
| `baseDensity` | `#baseDensity` | %, 0 … 125 |
| `basePattern` | `#basePattern` | "lines" or "rings" |
| `baseCover` | `#baseCover` | "outline" or "inside" |
| `baseTurn` | `#baseTurn` | turn 90° every … layers |
| `ties` | `#ties` | ties: struts across the gaps between parts, for a large print (Layers: Ties) |
| `tieMaxMM` | `#tieMax` | the longest tie, 2 … 20 |
| `tieEveryMM` | `#tieEvery` | at least … apart |
| `tiesInsideLetters` | `#tieInside` | across a letter's own notch or opening too |
| `tiesStandUp` | `#tieStand` | a piece that stands up: ties row to row first |
| `badge` | `#needle` |  (badge) |
| `molecule` | – | a name, an example or a SMILES; before the size (molecule) |
| `morphLetters` | – |  (morph) |
| `morphFont` | – |  (morph) |
| `morphSolid` | `#moSolid` | solid letters (filled) or open (morph) |
| `morphFrom` | `#moFrom` | where the change starts, % of the height: 0 … 80 (morph) |
| `morphTo` | `#moTo` | where it ends, %: 20 … 100 (morph) |
| `morphMatch` | `#moEven` `#moCorners` | how the ends pair up: corners or evenly (morph) |
| `morphAutoTurn` | `#moAuto` | find the smallest turn of the top that prints (morph) |
| `morphTurn` | `#moTurn` | the top's turn, degrees −180 … 180 (with morphAutoTurn off) (morph) |
| `textLines` | – | a text's lines: "in-place", "each" or "one" (pieces) |
| `spike` | – | a spike to stand the piece in a cupcake: true, false or { kind, longMM, wideMM, heightPercent, solid, shiftMM, flare, rootMM } (spike) |
| `vaseShape` | – | the profile to start from: cylinder, bulb, tulip, footed, bowl (vase) |
| `vaseProfile` | – | [[t, radius mm], …]: t 0 (the plate) … 1 (the rim) (vase) |
| `vaseHeightMM` | `#vaseH` | 2 … 500 (vase) |
| `vasePlan` | – | from above: circle, polygon, star, flower, flat, drawing (vase) |
| `vaseSides` | `#vpSides` | sides, points or petals: 2 … 24 (vase) |
| `vaseDepth` | `#vpDepth` | a star's or flower's depth, % 0 … 90 (vase) |
| `vaseRound` | `#vpRound` | corners rounded, % 0 … 100 (vase) |
| `vaseFrontToBackMM` | `#vpThick` | a flat vase (a plaque): 10 … 40 (vase) |
| `vaseTop` | – | the shape at the rim: same, circle, polygon, star, flower (vase) |
| `vaseTopSides` | `#vrSides` | 2 … 24 (vase) |
| `vaseTopDepth` | `#vrDepth` | % 0 … 90 (vase) |
| `vaseTopRound` | `#vrRound` | % 0 … 100 (vase) |
| `vaseTwist` | `#vaseTwist` | degrees the shape turns, bottom to rim: −360 … 360 (vase) |
| `vaseLeanMM` | `#vlSize` | how far the rim moves sideways: 0 … 20 (vase) |
| `vaseLeanDir` | `#vlDir` | which way, degrees 0 … 355 (vase) |
| `vaseLeanCurve` | – | straight, curve (more towards the rim), bow (vase) |
| `vaseTexture` | – | none, ribs, rings, grid, weave, diamond (vase) |
| `vaseTextureCount` | `#vtCount` | ribs round: 2 … 60 (vase) |
| `vaseTextureTwist` | `#vtTwist` | the ribs' turn, bottom to rim: −360 … 360 (a weave needs one) (vase) |
| `vaseTextureSpacingMM` | `#vtSpacing` | rings apart: 1 … 20 (vase) |
| `vaseTextureDepthMM` | `#vtDepth` | 0.2 … 6 (vase) |
| `vaseTextureDir` | `#vtDirIn` `#vtDirBoth` `#vtDirOut` | out, in, both (vase) |
| `vaseMove` | – | the needle's movement: none, wave, zigzag, loops (vase) |
| `vaseMoveSizeMM` | `#vmSize` | 0.1 … 4 (vase) |
| `vaseMoveCount` | `#vmCount` | how many round: 2 … 120 (vase) |
| `vaseMoveShift` | `#vmShift` | shift each layer, % of one: −50 … 50 (columns to spirals) (vase) |
| `vaseMoveLattice` | `#vmFlip` | a lattice: layers each way, 0 (off) … 10 (vase) |
| `vaseRim` | – | plain, flare, rolled, scallop (vase) |
| `vaseRimSizeMM` | `#vrimSize` | a flare's reach, a scallop's rise: 0.5 … 10 (vase) |
| `vaseRimHeightMM` | `#vrimHeight` | how far down the rim goes: 1 … 30 (vase) |
| `vaseRimCount` | `#vrimCount` | scallops round: 3 … 24 (vase) |
| `vaseWidthMM` | – | the width as printed (after the shape, texture and rim): the profile scaled to it (vase) |
| `name` | `#designName` |  |

### Calls: `window.unbroken`

`guide` · `status` · `whenReady` · `open` · `set` · `select` · `parts` · `optimize` · `export` · `save` · `load` · `compare` · `start` · `replay` · `snapshot` · `view` · `make`

### Examples

Open one from the Examples tool, or with `?example=` and its key.

| Key | Example | What it is | Kind |
|---|---|---|---|
| `leaf` | Leaf | a line drawing | 2D · 2.5D |
| `still` | Still life | flat greys: try Grey levels | 2D · 2.5D |
| `face` | Face | soft greys: try a picture pattern | 2D · 2.5D |
| `shapes` | Shapes & text | outlines and letters | 2D · 2.5D |
| `smiley` | Smiley | a simple drawing | 2D · 2.5D |
| `labyrinth` | Labyrinth | a pattern, one closed line | 2D · 2.5D |
| `spirograph` | Spirograph | a pattern that crosses itself | 2D · 2.5D |
| `portrait` | Wave portrait | the face in wave rows | 2D · 2.5D |
| `lettering` | Lettering | text in a single-stroke font | 2D · 2.5D |
| `badge` | Badge | a name and a number on a shape | 2D · 2.5D |
| `theobromine` | Theobromine | a molecule: chocolate's own | 2D · 2.5D |
| `skull` | Skull cup | a 3D model | 3D |
| `wavyvase` | Wavy vase | a vase made here: profile, texture, movement | 3D |
| `letters` | A into B | a morph: one letter into another | 3D |

### Features

Each can be switched off in `settings.js` (`features`) or tried off with `?off=` and its name.

| Feature | On | What it is |
|---|---|---|
| `plotter` | yes | made for a pen plotter: the Plot step, pens, fills, SVG |
| `model` | yes | a 3D model (STL) sliced into layers |
| `vase` | yes | Make a vase (needs model) |
| `relief` | yes | a picture, text or pattern standing out from a wall (needs vase) |
| `morph` | yes | a vase whose shape changes into another up the wall: a letter, a drawing (needs vase) |
| `dims` | yes | 2D · 2.5D · 3D in the header in place of "For": what it is decides the tools shown |
| `patterns` | yes | the pattern styles (labyrinth, spirograph, wave portrait …) |
| `molecule` | yes | a molecule drawn from its name |
| `badge` | yes | a name and a number on a shape, fitted to the needle |
| `pieces` | yes | a text printed as a piece per line |
| `camera` | yes | a photo of a drawing, straightened |
| `cutout` | yes | cut the subject out of a picture |
| `levels` | yes | Grey levels |
| `optimize` | yes | Optimize and the starting points |
| `testprint` | yes | the test print |
| `matrix` | yes | the test matrix |
| `ties` | yes | ties: more connectors across the gaps between parts, for a large print |
| `spike` | yes | a filled spike under a piece, to stand it up in a cupcake |
| `live` | yes | the Live switch: off, changes wait for ▶ Update |
| `boxes` | yes | which box (settings.js boxes) a print fits; a note when it fits none |
| `printpicture` | yes | pictures of the print, from a few angles and like a photo, in every G-code export's zip |
| `help` | yes | the manual in the app: the ? button (docs/manual/, built by source/tools/manual.js) |
| `textline` | yes | (not in settings.js: on) |

### The ready list's checks

Each line of the ready list has a code; `status().ready` gives it with the line's words and numbers. A **red** line stops a G-code export (an agent never exports past one: [Rules and guidelines](#rules)); a note doesn't.

| Code | Level | What it means | Usual fix |
|---|---|---|---|
| `trace-off` | **red** | Trace is off, so there's no line to print. | Turn Trace on. |
| `nothing-traced` | **red** | Nothing has been traced yet. | Open a picture, type a text, or pick an example. |
| `traced` | ok | The line is traced: its terms and its error. |  |
| `size-picked` | ok | The app picked the size (inside 40 × 40 mm, settings.js defaults.size, or the smallest that fits when that's bigger). | Type a size: for lettering the app's pick is usually too small. |
| `far-parts` | note | Small parts far from the rest of the picture were left out. | Lower Drop far-away parts (Tracing) to keep them. |
| `coverage` | note | The line misses part of the picture's dark parts: thin or light parts may be missing. | Optimize tracing (Line, Fit), a higher threshold, or a bigger size. |
| `drift` | note | Part of the line is pushed off the drawing to keep the lines a needle apart. | Make it bigger. |
| `lines-close` | note | Lines come closer than the needle wants: they may run together. | Make it bigger, or a finer needle. |
| `line-crosses` | note | The line crosses itself: two strands land on each other there. | Crossings: remove all (Line), or Allow overlaps if it's meant to. |
| `small-lettering` | note | Part of the picture is smaller than the needle prints well: under 12 needle widths tall, or (in Outline) strokes under 3 (10 mm and 2.5 mm on the 0.84 mm needle). | Bigger, a finer needle, Outline, or drop or retype the small text. |
| `lines-apart` | ok | Every line is kept a needle apart. |  |
| `plate` | ok | Every copy (or piece) fits the plate. |  |
| `copies-dont-fit` | note | Not every copy fits one plate: they need more than one plate. | Print the plate more than once, or fewer copies. |
| `pieces-dont-fit` | note | Not every piece fits one plate: they need more than one plate. | Print the plate more than once, or fewer copies. |
| `too-big-for-plate` | **red** | One copy is too big for the plate, or sits off it. | Make it smaller, or Center on plate. |
| `machine-range` | note | A Fine-tuning box is out of range; the app uses the nearest allowed value. | Change the box (Machine). |
| `layers-pending` | note | The layers are still being worked out. | Wait: whenReady() does. |
| `too-tall` | **red** | Taller than the printer can reach. | Fewer layers, or a lower height. |
| `layer-time` | note | Some layers are too short to take their seconds to set, even at the slowest speed. | A wider piece, a base, or a test print first. |
| `layer-time-ok` | ok | Every layer takes long enough to set. |  |
| `cartridge` | ok | Everything on the plate fits one cartridge. |  |
| `cartridges` | note | The copies need more than one cartridge. | Fewer copies, or refill between them. |
| `cartridge-one-copy` | **red** | One copy needs more chocolate than a cartridge holds. | Smaller, fewer layers, or centerline in place of outline. |
| `badge-small` | note | The badge is too small for the needle: letters run together, an inside closes up, or lines come too close. | Smallest that fits on the Badge card, or bigger letters; or a finer needle. |
| `badge-apart` | **red** | Part of the badge can't be joined to the rest, so it would be missing from the print. | Bigger letters, another shape, or take out the character it names. |
| `box` | note | The print fits none of the boxes in settings.js: a bigger piece needs extra handling. | Smaller, to fit a box, or agree it with the owners (docs/RULES.md). |
| `support` | ok | Support is built into the line for the layers that need it. |  |
| `overhang` | note | A layer of the model stands out further than the one below can hold. | Turn on Support. |
| `overhang-ok` | ok | No layer stands out past what a bead can hold. |  |
| `overhang-in` | note | A layer steps in over the empty inside of a hollow model. | Support: Slope. |
| `morph` | ok or note or **red** | The morph check's verdict: whether the change from the bottom to the top prints. | What Change says: taller, a bigger letter, or another turn. |
| `morph-close` | note | Two parts of a morph's lap come closer than the line spacing. | Taller, or a bigger letter. |
| `spike` | ok | The spike is joined into the print's line. |  |
| `spike-no-join` | **red** | The spike can't be joined to the piece where it is. | Move it left or right, or change its width. |
| `spike-thin` | note | The spike is under 3 mm thick or wide, so it may snap going in. | Wider, further up the wall (Spike), or a taller print. |
| `vase-steps-out` | note | A lap of the wall stands out further than the one below can hold. | A gentler profile there, a smaller movement or less shift. |
| `vase-steps-in` | note | A lap of the wall steps in over the empty inside. | A gentler profile there, a smaller movement or less shift. |
| `vase-laps-ok` | ok | Every lap sits on the one below. |  |
| `lattice` | ok or note | A lattice's layers bridge gaps between crossings; long ones may sag. | More movements round shorten them. |
| `tight-turns` | note | Turns tighter than the bead can follow: the chocolate rounds them off. | Fewer or smaller movements. |

### Tools on the rail

| Tool | Id | From | Explained in |
|---|---|---|---|
| **Material** | `material` | core | [Material and machine](#material) |
| **Examples** | `examples` | core | [Start here](#start) |
| **Input** | `input` | core | [Start here](#start) |
| **Art** | `art` | core | [Inputs](#inputs) |
| **Tracing** | `tracing` | core | [Tracing a picture](#tracing) |
| **Line** | `line` | core | [The line and its size](#line-and-size) |
| **Size** | `size` | core | [The line and its size](#line-and-size) |
| **Drawing** | `watch` | core | [The line and its size](#line-and-size) |
| **Math** | `math` | core | [The line and its size](#line-and-size) |
| **Print** | `print` | core | [Printing](#printing) |
| **Plate** | `plate` | core | [Printing](#printing) |
| **Machine** | `machine` | core | [Material and machine](#material) |
| **Layers** | `layers` | core | [Printing](#printing) |
| **Grey levels** | `levels` | levels | [Tracing a picture](#tracing) |
| **Tests** | `tests` | matrix | [Printing](#printing) |
| **Bottom** | `mbottom` | morph | [3D shapes](#shapes-3d) |
| **Top** | `mtop` | morph | [3D shapes](#shapes-3d) |
| **Size** | `msize` | morph | [3D shapes](#shapes-3d) |
| **Change** | `mchange` | morph | [3D shapes](#shapes-3d) |
| **Plot** | `plot` | plotter | [Pen plotting](#plotting) |
| **Fills** | `fills` | plotter | [Pen plotting](#plotting) |
| **Export** | `pexport` | plotter | [Pen plotting](#plotting) |
| **Spike** | `spike` | spike | [Printing](#printing) |
| **Ties** | `ties` | ties | [Printing](#printing) |
| **Profile** | `vprofile` | vase | [3D shapes](#shapes-3d) |
| **Shape** | `vshape` | vase | [3D shapes](#shapes-3d) |
| **Texture** | `vtexture` | vase | [3D shapes](#shapes-3d) |
| **Movement** | `vmove` | vase | [3D shapes](#shapes-3d) |
| **Rim** | `vrim` | vase | [3D shapes](#shapes-3d) |

<a id="whats-new"></a>

## What's new

The newest versions, from CHANGELOG.md (written by `source/tools/manual.js`).

### v228 · 2027-01-02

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

### v227 · 2027-01-01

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

### v226 · 2026-12-30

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

### v225 · 2026-12-24

- **Only the smallest size is looked for** (Nicolaas: "it is really only important to find the smallest size"): the
  searches for medium and high detail are gone, with their marks. The Size panel says bigger keeps more detail.
- **A new picture opens inside 40 × 40 mm, as printed** (Nicolaas: "that way you can fit 9 pieces on a layer in the
  box"), or at the smallest that fits when that's bigger; it was medium detail. Patterns, molecules, text and badges
  start at their own sizes, as before.
- The width slider's first half is the smallest to four times it, where most prints are.
- For an agent: `status().size.pickedByApp.mark` is now "inside 40 × 40 mm" or "the smallest that fits".
- settings.js: `defaults.size` takes a box in mm ([40, 40]), "smallest" or a width ("medium" and "high" in an older file: the box);
  `engine.sizeDetail` is now `sizeTolerance` and `movedTolerance`.

### v224 · 2026-12-24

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

### v223 · 2026-12-24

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

### v222 · 2026-12-21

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

### v221 · 2026-12-20

- **The agent trials as standing challenges** (item 7): `source/challenges/agent/trials.js` makes the three requests
  of trial 2 through the calls (`start()`, `set()`, `compare()`), writes a report with each option sheet, and compares
  with `agent/baseline.json`, flagging only a real difference (size or chocolate off by more than 5%, a note added or
  gone, a red line, a failed export). Run on request; `--save` keeps a new baseline. The bakery logo is in
  `agent/sweet-haven-logo.svg` (made up for the trials).

<a id="about"></a>

## Keeping this manual

The manual is written in markdown in `docs/manual/`, and built into the app. Three readers use the same text: a
person in the app's Help panel (the **?** at the top right), anyone reading it on GitHub, and an agent
(`web-app/manual/MANUAL.md`).

### How it's made

- `docs/manual/manual.json` lists the pages in order: each page's id, its file and the rail tools it explains (the
  Help panel opens at the page for the tool you have open). Two pages come from elsewhere and aren't copied:
  [Driving Unbroken as an agent](#agent-calls) is `web-app/AGENT.md`, and [How an agent works with a
  person](#agent-playbook) is `docs/AGENT-PLAYBOOK.md`.
- Two pages are written by the build from the code, never by hand: the [Reference](#reference) (the settings
  `set()` knows, the calls, the examples, the features and the rail tools) and [What's new](#whats-new) (the latest
  entries of CHANGELOG.md).
- `node source/tools/manual.js` builds `web-app/manual/manual.js` (what the Help panel reads),
  `web-app/manual/MANUAL.md` (the whole manual in one file), copies of the playbook and the calls
  (`web-app/manual/AGENT-PLAYBOOK.md`, `AGENT.md`), and `web-app/llms.txt`, where an agent pointed at the app starts. `node web-app/build.js` builds it too, before the tests.

### How it stays current

Test **E73** fails, and so the build stops, when:
- a setting `unbroken.set()` knows, or a `window.unbroken` call, isn't in `web-app/AGENT.md`;
- a tool on the rail (the core's or a feature's) isn't claimed by a page in `manual.json`;
- a feature in `settings.js` isn't claimed by a page;
- a link between pages points to a page that doesn't exist;
- the built files are older than the pages, the code they're generated from, or CHANGELOG.md (run
  `node source/tools/manual.js`).

A test can't tell whether the words are still true. So with every change: add the CHANGELOG entry (What's new
picks it up), and change the page that explains what changed, in the same commit. A new tool, setting, feature or
example fails E73 until it has its place in the manual.

### How it's written

Plain words, short sentences, the names on the screen in **bold**, settings in mm. Say what a setting does and when
to change it, not how it's built. Leave decisions and their history to PLAN.md and CHANGELOG.md.
