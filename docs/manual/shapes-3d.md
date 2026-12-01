# 3D shapes

**2.5D** is a line built up in layers: the same line on every layer. **3D** is a full shape whose line changes as it
rises. Tap **3D** at the top of the rail; it asks how:

- **From this line**: a **Vase** or a **Morph** from the line you have, or a **Relief** from the picture, text or
  pattern.
- **New**: a new **Vase**, a new **Morph**, or an **STL file…**

Every 3D print is still one continuous line, spiralling up with no seam. Tapping 2.5D comes back to the line's
source as it was. The **Kind** card (the Vase, Morph or STL tool) switches between them and shows the shape's size.

## Vase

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

## Morph

A shape at the bottom that changes into another at the top as the wall rises.

- **Bottom** and **Top**: each a **drawing** (draw on the canvas: a closed stroke is a shape, an open one a line
  made a wall's width) or **letters** (fonts such as Chocolate and Desert; Mirror; Solid letters).
- **Size**: the canvas (its size is the piece's size) and the height. About 20 mm tall is enough for one letter; the
  app says when it's too short.
- **Change**: where the change starts and ends, how the two ends pair up (corner to corner, evenly), the **turn** of
  the top (**Auto turn** finds the smallest that prints), twist and lean. The panel says whether it prints.

## Relief

A picture, text or pattern standing out from a wall printed upright, layer by layer (made from the 3D menu's
Relief). The Texture tool has the relief's rows: how the greys become height (**Smooth**, **Steps** or **Shapes**),
a text's or pattern's line width, the **inset** (the face as it will print: tap a part to press it in, again for
flat, again to raise it; what the printer can't make shows in orange), **Swap out and in**, which way it goes from
the wall, and where it sits (front, back, a face, or round). Transparent parts of the picture are the bare wall.
The Solid view's **Raking** light (View ▾) shows a relief best.

## STL file

A 3D model sliced into layers, each fitted with a Fourier series. Turn it (tip forward, tip sideways, turn), set its
height in Layers, add walls, support and infill. Big models load and slice slowly. **Draw this view** makes a line
drawing of the model from the preview's angle, to trace or to plot; **Export SVG** saves that drawing.

Example: the **Skull cup**.
