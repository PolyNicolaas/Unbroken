# Inputs

**Input** on the rail picks where the line comes from, one at a time: **Picture**, **Text**, **Pattern**,
**Molecule** or **Badge**. Each keeps its own settings while another is in use. A 3D shape comes in through the **3D**
button instead ([3D shapes](shapes-3d.md)).

## Picture

- **Camera**: take a picture of a drawing, a print or anything else; the page is found and straightened.
- **Image…**: choose a file, or drop one anywhere on the page, or paste it.
- **Draw**: sketch your own on the preview with a mouse, finger or stylus.
- **Open link**: paste a link to a picture (`https://…/picture.png` or an SVG). The site has to let other pages load
  its pictures; most image hosts and Wikimedia do, and the label says so when one doesn't. An SVG with only a
  viewBox (most logos) comes in at 1600 px on its long side.
- **Photo · Clean up as a photo**: finds the page in a photo, straightens it and cleans the paper to white.
- **Straighten**: turn a few degrees, or a quarter turn left or right; As loaded puts it back.
- **Image prep** (folded at the foot of the panel): see [Tracing a picture](tracing.md).

Line drawings trace best: dark strokes on a light ground. Photos and soft greys work better through Grey levels or a
picture pattern.

## Text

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
per line ([Printing](printing.md), Plate).

## Pattern

Generated art: a labyrinth, a spirograph, wave rows, a vibrating spiral and others, each with its own settings
(sizes in mm, switches, a path you can draw for some). A **picture pattern** draws a picture with the pattern
(the Wave portrait example). Patterns that cross themselves need **Allow overlaps** (Line) to print.

## Molecule

Type a name or a SMILES and it's drawn as its structure (from PubChem, laid out by RDKit, loaded the first time
it's needed). **Draw or edit…** opens a structure editor on the preview. The Plate can print it as one piece or with
its bonds and labels apart. Example: Theobromine, chocolate's own.

## Badge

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

## Examples

**Examples** on the rail: Leaf, Still life, Face, Shapes & text, Smiley, Labyrinth, Spirograph, Wave portrait,
Lettering, Theobromine and Badge (2D · 2.5D); Skull cup, Wavy vase and A into B (3D). Under **Yours**: **Open…** (a
picture, an STL or a saved design) and **Start over**. An example can also be opened from the address:
`index.html?example=leaf` (the full list is in the [Reference](reference.md)).
