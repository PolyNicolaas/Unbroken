# Agent trial 2 · 20 December 2026 (v211)

Three requests run through `window.unbroken` the way an agent would, following docs/RULES.md and the playbook. No
person in the loop: what an agent would have shown, and what got in its way. Nothing was printed.

## 1 · "Our bakery logo in chocolate, about a dozen for the counter"

A made-up logo (Sweet Haven: a cupcake mark over the words, 400 × 300 SVG).

| Option | As printed | Box | Layers · time · chocolate (one) | Trace | Ready list |
|---|---|---|---|---|---|
| Outline, 110 mm | 110.6 × 63.5 × 3 mm | fits | 10 · 8 min · 2.5 ml | 817 terms, 0.019 mm, 33 connectors | red: only 10 of 12 copies fit |
| Centerline, 110 mm | 111.5 × 64 × 3 mm | fits | 10 · 8 min · 2.5 ml | 1103 terms, 34 connectors | red: only 9 of 12 fit |
| Outline, 140 mm | 140.6 × 80.5 × 3 mm | over the box | 10 · 11 min · 3.3 ml | 32 connectors | red: 6 of 12 fit; the box note |
| Pieces (mark, SWEET, HAVEN), 110 mm | 110.6 × 63.5 × 3 mm | fits | 10 · 11 min | | all green, exported |

- **Outline at 110 mm is the one to recommend**: every letter reads; it fits the box. Centerline mangles SWEET's E's
  and W (as with the Gateway logo).
- The app picked **33.7 mm** for a new picture: far too small for lettering (playbook step 3 says so).
- **Twelve copies don't fit one plate** at 110 mm (10 do): a red line, so the export stops. An agent should say so and
  offer 10 a plate, or two plates. Pieces pack tighter, so 12 sets fit.
- The 3D snapshots come out **turned the way the plate packs them** (the 140 mm option diagonal), so the options look
  different on the sheet for no reason.

## 2 · "Write 'Happy 40th Maria' for her cake"

Typed into the Text source (rule 3), two lines, fitted inside 115 × 115 mm, 2 mm thick.

| Font | As printed | Box | Note |
|---|---|---|---|
| Chocolate | 115 × 55 mm | fits | hollow letters; 25% of the line pushed off the drawing to keep the spacing |
| Sans | 115 × 47 mm | fits | all green; 2 connectors |
| Script (joined) | **166 × 60 mm** | over the box | its smallest readable letters are bigger than the box allows |
| Sans, 4 mm letters asked | 100 × 41 mm | fits | `adjusted`: letters raised to 14.5 mm |

- **Sans or Script read best.** Script is the prettiest and doesn't fit the box at its readable size: a good case
  for the owners (rule 2).
- Each line prints as one piece, and **the words in a line are joined along the baseline**: between "Happy" and
  "40th" the strand reads as an underscore.
- Found and fixed in this round: `fitInside` didn't say when the print couldn't come down to the box (Script at 166
  mm). `set()` now lists it under `adjusted`.

## 3 · "A caffeine molecule cake topper"

`set({ molecule: "caffeine" })` (rule 3), then the playbook's topper: outline, 25 mm tall, a larger needle, inside
120 mm.

| Option | As printed | Chocolate | Time | Result |
|---|---|---|---|---|
| Outline, 14G, 25 mm | 116 × 120 × 25 mm | **72 ml** | 130 min | red: more than a cartridge; labels traced into scribbles (4946 terms, error 0.65 mm) |
| Outline, 16G, 25 mm | 118 × 120 × 25 mm | 55 ml | 127 min | red: more than a cartridge |
| **Centerline, 16G, 25 mm** | 118.5 × 120 × 25 mm | **37 ml** | 87 min | all green: clean bonds, readable N and O, 1103 terms, error 0.02 mm |
| Centerline, 16G, 15 mm | 118.5 × 120 × 15 mm | 22.5 ml | 53 min | all green |

- **A molecule topper is centerline, not outline.** A molecule's bonds are thin lines: centerline prints each bond as
  one wall (two strands), outline goes round every bond and atom label, doubling the chocolate and turning the
  letters into zigzags. The playbook now says so.
- A name looked up on PubChem (vanillin) works from the page.

## What the app should do next (from this trial)

1. **The 3D snapshot of one copy unturned**, so every option on a sheet faces the same way.
2. **Copies over more than one plate**, or the ready list saying how many plates the copies need, instead of only
   "only 10 of 12 fit".
3. **Words in a line apart**: an option to start each word as its own piece, or to run the joining strand under the
   letters where it doesn't read as an underscore.
4. **A starting size for lettering** (the playbook's fix 3): 33.7 mm for this logo.
