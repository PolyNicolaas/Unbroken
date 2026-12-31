# Files and settings

## Designs

- **File ▾ → Save design** downloads one `.unbroken.json` file: the image or text, every setting, the selection,
  erasing, the start point and painted areas, the plate, layers and paper, and the fill pens. View options aren't
  saved.
- **File ▾ → Open design…**, or drop the file on the page, restores it exactly.
- **File ▾ → Start over** (tap twice) clears the design and every setting, as the app first opens. Save first.
- Undo and redo step through the same design state, up to 100 steps.
- A design also keeps **what made it**: the picture file exactly as it came in (a logo's own SVG, a photo's own
  JPEG), and **the steps**: each change made on screen, and an agent's calls.

## Every export keeps what made it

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

## Names

The **Name** box at the top names every file: G-code, the saved design, SVG, DXF. The G-code's name also has the
needle and the copies (`jakarta-140mm_084_1x`).

## Live

**Live** (bottom bar), on: every change is worked out as you make it. Off: changes wait, and **▶ Update** shows how
many; one press works them out together. For big or slow designs. Kept on this device, not in the design.

## The address

| Add | To |
|---|---|
| `?example=leaf` | Open an example (the list is in the [Reference](reference.md)) |
| `?src=https://…/logo.svg` | Open a picture from a link |
| `?off=vase,plotter` | Try the app with features switched off |
| `?on=name` | Try a feature that ships switched off |
| `?help=printing` | Open this manual at a page |

## settings.js

`web-app/settings.js` is meant to be edited by hand: **chocolates**, **needles**, **printers** (each with its
nozzles, speeds, cartridge and its own G-code), **boxes** (the boxes pieces are packed in), **paper**, every control's starting value (**defaults**), the
starting-point **presets**, the text and undo **rules**, deeper **engine** numbers, and which **features** are on.
Each value has a comment with its unit and allowed values. If the file has a mistake the app still opens, on its
built-in values, and says what's wrong; run the tests after editing (`npm test` in `source/tests`): test E14 names any
wrong entry.

## theme.css

`web-app/css/theme.css` holds the look: every colour (light and dark mode), the fonts, and three dials: `--corner`,
`--text` and `--space`. Test E15 checks it.

## Running and publishing

Open `web-app/index.html` in a browser; nothing is uploaded. Served over http (for example `python3 -m http.server` in
the repo's folder) it traces in the background and stays responsive. `node web-app/build.js` runs every test and only
then builds `web-app/dist/`, the copy published on GitHub Pages.
