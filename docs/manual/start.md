# Start here

Unbroken turns a picture, some text, a pattern or a shape into **one continuous line**, and writes the file that
draws it: G-code for a chocolate printer (the choc mate 2), or an SVG for a pen plotter. A chocolate printer can't
stop the flow or lift the needle mid-print, so everything it makes has to be a single line that never breaks. That
is what the app is for.

## The first five minutes

1. **Pick something to start from.** Tap **Examples** at the top of the tool rail (left) and pick the Leaf, or
   **Input** and choose Picture, Text, Pattern, Molecule or Badge. You can also drop a picture anywhere on the page, paste
   one, or paste a link to one.
2. **Say what it's for**, at the top of the rail: **2D** (a pen plotter), **2.5D** (a line built up in layers on a
   printer: most chocolate prints) or **3D** (a full shape: a vase, a morph, a relief or an STL file).
3. **Look at the line.** The big view shows the traced line over the picture. The label in its corner reads the
   terms, the error and the connectors (see [The line and its size](line-and-size.md)).
4. **Set the size** with the **Size** tool. Bigger keeps more detail; the app suggests sizes.
5. **Print…** at the foot of the rail opens the print screen: the checks, the plate, the layers and **Export
   G-code**. (For a pen plotter it's **Plot…** and **Export SVG for Saxi**.)

Nothing is sent to the printer from the app: you export the file, check it, and print it yourself.

## What each page of this manual covers

| Page | For |
|---|---|
| [The screen](screen.md) | The rail, panels, the big view, the bottom bar and its menus |
| [Inputs](inputs.md) | Picture, Text, Pattern, Molecule, Badge, the camera and the examples |
| [Tracing a picture](tracing.md) | Tracing, Grey levels, Image prep and the hand tools |
| [The line and its size](line-and-size.md) | Line, Size, Drawing and Math |
| [Material and machine](material.md) | Chocolate, needle, flow and the printer |
| [Printing](printing.md) | The print screen: checks, plate, layers, ties, spike, tests, export |
| [3D shapes](shapes-3d.md) | Vase, morph, relief and STL files |
| [Pen plotting](plotting.md) | 2D: the page, pens, fills and the SVG |
| [Files and settings](files.md) | Saving designs, names, Live, settings.js and theme.css |
| [Driving Unbroken as an agent](agent-calls.md) | The calls a script or an AI agent uses |
| [How an agent works with a person](agent-playbook.md) | The playbook from the agent trials |
| [The agent system](agent-system.md) | How the agent service is built, step by step |
| [Reference](reference.md) | Generated lists: settings by name, examples, features, tools |
| [What's new](whats-new.md) | The latest versions, from CHANGELOG.md |
| [Keeping this manual](about.md) | How the manual is made and kept up to date |

The **?** button at the top right opens this manual inside the app, at the page for the tool you have open.

**For AI agents:** start at `llms.txt` beside the app (or `window.unbroken.guide()` in the page): it points to the
agent playbook (how to work with a person) and the calls, as plain markdown files.
