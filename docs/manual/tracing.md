# Tracing a picture

How a picture becomes the line. These tools show only while the input is a picture.

## Tracing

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

## Grey levels

Off, the picture's lines are traced. **2 to 6 blocks**: the picture becomes that many flat greys and the edges
between them are traced; each grey can be traced, filled or both, or skipped. **Tap the background** marks the
background grey. Good for photos and still lifes.

## Image prep

Folded at the foot of the Picture panel.
- **Select the object**: drag a box round the object; what looks like its surroundings (the floor, the wall behind)
  is removed and becomes white paper. Then paint **Keep** over parts that went missing, or **Remove** over what isn't
  the object. **Remove the cut-out** undoes it.
- **Brightness**, **Contrast**, **Remove plain background**, **Even out lighting**, and **Reset**.

## The hand tools

On the bar under the preview: **Select** traces only an area of the picture (drag a box; the preview shows the whole
picture while you choose) · **Erase** parts of the picture · **Start** sets where the line starts · **Draw** on the
picture · **Crossings** paints where the line may cross itself · **Paths** paints where connectors should run.
Painted areas and erasing are saved with the design.

## Reading the result

- **error** (mm) is the line against the strokes that were traced: half of *stray* (how far the line strays from
  the drawing) plus *missing* (how far the drawing is from the line). It can't see a part the trace left out.
- **connectors**: straight strands the line prints to reach a part it doesn't touch (it never stops). View ▾ →
  Connectors highlights them.
- The print screen's ready list has a **coverage** line when the line misses much of the picture's dark parts.
