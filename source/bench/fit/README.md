# Badges, to look over

Sheets of badges as they print, from the engine itself (`source/engine/21-fit.js`, `22-badge.js`): for seeing what a
change to either does before it goes in the app.

```
node sheet.js joins | letters | names | needles | smallest      jobs-….json
python3 draw.py jobs-joins.json out.png 2 13                    as printed (columns, pixels per mm)
python3 check.py jobs-*.json                                    one closed line, no crossings, checked without the engine
```

What the trials found (22–24 December 2026, on screen; nothing here has been printed):

- Extra stubs beside each join looked like a comb, and a dash between two letters made 80 read as 8-0. The band round
  the shape (Strong) took their place. A band only behind the words was a fourth level, dropped (Nicolaas).
- An 8 opened at its waist reads as an a: it opens at its free end and on its side.
- A tie along the baseline makes an F read as an E.
- Letters on a curve are spaced by their feet, where they come closest.
- The first version kept every distance over the whole piece: 1.5 s a badge. Kept only round each letter: about 50 ms.
