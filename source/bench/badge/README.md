# Badges · prototype (22 December 2026)

A name and a number joined to a frame as one closed line: twelve options, the text all inside the frame or all outside
it, in different shapes. A working model for the shared step that will fit any module's design to the needle; not part
of the app. None has been printed.

```
node glyphs.js        the app's font strokes, to glyphs.json
python3 opts.py       the twelve options, two sheets (needs shapely, scipy, pillow, numpy)
```

The badge is a solid shape and its outline is the printed line. For that outline to be one loop:

1. Every counter (R, D, 0) is opened with a cut one strand wide, away from the leg; an 8 by one upright cut through its
   waist.
2. Every letter has exactly one leg to the frame: the shortest straight one that clears the other letters.
3. Far from the edge, a letter is tied to its neighbour along the tops. Never along the baseline: an F then reads as
   an E.
4. Letters on a curved edge follow a radius close to the frame's own; tighter, and their feet run together.

Text sizes, positions and ties are set by hand here, and only F, R, E, D, 8 and 0 have been tried. A first try on the
engine's own `UNB.textOutline` (a filled box, the number cut out) made good letters but lost the second digit.
