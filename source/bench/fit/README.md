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
- **join**, three levels: 0 Hidden, one short join a part · 1 Touching, the parts sit against the edge · 2 Strong, a band
  all the way round for them to stand on. The band is out and back from a part's own join, one line's width from
  everything it passes, so it touches without joining. (A band only behind the parts was a fourth: dropped.)
- Extra stubs beside each join, and dashes between letters, were tried first: a comb, and 80 read as 8-0.
- **notes** say what's wrong: `parts-touch`, `loop-closes`, `too-close`, `no-join`, `not-one-line`.
  `fitDesign.smallest` finds the smallest scale with none.
- **Speed**: about 50 ms a badge, 8 ms a letter (it was 1.5 s and 140 ms). Distances are kept only in a window round
  each part, a part that moves takes its window with it, and notches are rounded from the edge's own cells instead of
  over the whole grid. On the same grid the line is the old one to 1e-7 mm.
