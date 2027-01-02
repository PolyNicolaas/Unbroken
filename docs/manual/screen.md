# The screen

Made for an iPad or a computer. The picture fills the window; everything else sits round its edges.

## The top bar

- **Unbroken** and the version (it reads "dev" when the page runs from the source folder).
- **Name**: the print's name. Every file you save or export is named after it. Left empty, it's named after the
  text, pattern or picture (shown in grey).
- **?**: this manual.

## The tool rail (left)

At the top, what you're making: **2D** (Plotter), **2.5D** (Layers) or **3D** (Shape). The tools under it follow
that choice and the kind of art.

| Tool | What it opens |
|---|---|
| **Examples** | A small menu of examples (2D · 2.5D, 3D), and Open… and Start over |
| **Input** | Picture, Text, Pattern, Molecule or Badge: where the line comes from |
| **Picture / Text / Pattern / Molecule / Badge** | The settings of the input in use (the tool's name and icon follow it) |
| **Grey levels**, **Tracing** | For a picture (Tracing also for a molecule, a pattern or a badge): how it's read and traced ([Tracing a picture](tracing.md)) |
| **Line**, **Size** | The line and how big it is ([The line and its size](line-and-size.md)) |
| **Drawing**, **Math** | Play the circles drawing the line; the series behind it |
| **Layers** | How tall, a base, infill ([Printing](printing.md)) |
| **Material** | Printer, chocolate, needle and flow ([Material and machine](material.md)) |
| **Print…** / **Plot…** | The output's own screen |

A 3D shape has its own tools instead of Line and Size: a vase's Profile, Shape, Texture, Movement and Rim; a
morph's Bottom, Top, Size and Change ([3D shapes](shapes-3d.md)).

- A tool opens its settings as a **panel** beside the rail. Tap the tool again, the panel's ×, or Esc to close it;
  the picture takes the room back. One panel at a time.
- A **dot** on a tool means a warning from the ready list is about one of its settings. Print… carries the dot too.
- Each tool shows its result under its name (Line: "one line · 332 terms", Size: "37.9 × 33.6 × 0.3 mm").

## The output's screen

**Print…** (or **Plot…**) opens the output's own screen. Its rail holds **Design** (back to the design, to the
tool you had open), **Print** (the checks and Export), **Plate**, **Machine**, **Layers**, **Tests**, **Ties**, **Spike** and
**Material**; for a pen plotter **Plot** and **Export** (and **Fills**). The big view shows **Top view** and **3D
layers**.

## The big view

- Zoom with − / + / Fit at the top right, pinch, or Ctrl / ⌘ + scroll; pan by scrolling, Space + drag or the
  middle button. Each view keeps its own zoom.
- **One copy** / **Whole plate** (Plate and 3D layers): the design alone, or every copy where it prints. The whole
  plate in 3D is drawn from the exported G-code itself, so the purge line, travel and wipes show.
- **Solid (as printed)** draws each line as a bead of chocolate at the needle's width; **From above** looks
  straight down; **Walls**, **Fill**, **Travel** and **Purge & wipes** switch parts on and off.
- The dashed box marked **as printed** is the print's size, square to the plate.

## The bottom bar

| Control | Does |
|---|---|
| **Trace** | On: the art becomes the line. Off: the art as it is, nothing traced (a pattern or text plots as its exact lines) |
| **Live** | On: each change is worked out as you make it. Off: changes wait for **▶ Update** (for big or slow designs) |
| **Play drawing** | Watch it being drawn: the circles drawing the line, the pen drawing the page, or the layers stacking up |
| Undo / Redo | Ctrl/⌘ Z and Shift Ctrl/⌘ Z, up to 100 steps |
| **File ▾** | Save design, Open design…, Start over ([Files and settings](files.md)) |
| **View ▾** | What the preview shows (below) |

**Tools** (under the bar, for a picture): **Select** an area of the line to change · **Erase** parts of the
picture · **Start**: where the line starts · **Draw** on the picture · **Crossings**: paint where the line may cross
itself · **Paths**: paint where connectors should run.

### The View menu

Play speed · what's behind the line (the source image, the detected lines or nothing) · how the line is drawn
(Centerline, Width (faded), As printed) · the Solid view's **Light** (Auto, Front, Raking: raking shows a relief
best) and where it comes from · Circles · **Connectors** highlighted · **Moved lines** (orange where the spacing
pushed the line away from the drawing: make the print bigger) · **Size box** · **Problems** (crossings and spacing
breaks) · **Plate mini-map** · **All settings** (also shows the settings that don't apply now, greyed, each saying
when it applies).
