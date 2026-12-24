# The shared step · trial (24 December 2026)

`fitDesign(design, { w, join })` turns a plain design (closed shapes, and parts drawn as thin lines, in mm) into one
closed line that fits a needle `w` mm wide. Not part of the app yet, and nothing here has been printed.

```
node letters.js                                     every letter and digit, let into a tile and standing on a bar
node sheet.js joins | names | needles | small       jobs-….json
python3 draw.py jobs-joins.json out.png 4 11        as printed (columns, pixels per mm)
python3 check.py jobs-*.json                        one closed line, no crossings (shapely)
```

- A part **let into** a shape and one **standing on** it are the same problem mirrored, so one routine does both.
- The step knows no letters: a part may say which ways its join may go (`legs`), which side it leaves from (`from`),
  and where its closed loops open (`open`; one for each, top down: an 8 opens at its free end and on its side, as an
  opening at its waist reads as an a).
- **join**, Hidden to Strong: 0 one short join a part · 0.33 the parts sit against the edge · 0.67 a band along the
  edge behind the parts · 1 the band all the way round. A band is out and back from a part's own join, one line's
  width from everything it passes, so it touches without joining. Under 0.33 it slides; above, it steps.
- Extra stubs beside each join, and dashes between letters, were tried first: a comb, and 80 read as 8-0.
- **notes** say what's wrong: `parts-touch`, `loop-closes`, `too-close`, `no-join`, `not-one-line`.
  `fitDesign.smallest` finds the smallest scale with none.
- About 2 s a design at 0.12 mm: to be made quicker before it goes in the app.
