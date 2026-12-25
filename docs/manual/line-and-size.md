# The line and its size

## Line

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
- **Optimize tracing** ([Tracing a picture](tracing.md)).
- **Complexity (terms)**: how many terms of the Fourier series draw the line. More follows the picture more closely;
  **Auto** picks the count where the error stops improving. The term count is picked again only when the print is
  traced at a finer resolution (past about 100 mm along the long side), so it can stay put after a resize.
- The **error**, **stray** and **missing** numbers, in mm.

## Size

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

## Drawing

**Play the drawing**: each circle turns at its own speed and the tip of the last one draws the line. Slow, Normal or
Fast; **Show the circles** on or off. On the print screen, Play stacks the layers instead.

## Math

The series behind the line: x(t) and y(t) are each a sum of circles (a term is one axis at one frequency), ordered
by size so the slider keeps the strongest first. **Your series** shows the actual numbers in mm, the table of terms,
and the **error score**: ½ (stray + missing).
