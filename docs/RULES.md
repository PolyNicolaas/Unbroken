# Rules and guidelines

The one place for the rules of how Unbroken's work is made for people: by an agent, or by us at the app. Every other
page (the agent playbook, the agent calls, the agent system) points here instead of keeping its own copy. When a rule
changes, change it here, with the date and who decided it, and nowhere else.

**Rules** are always followed. **Guidelines** are how we work best; break one only with a reason, and say it.
**Words** says what we mean by a few words people use.

## Rules

1. **Never send anything to a printer.** Export the file; a person checks it and prints it. (17 October 2026) An
   agent never exports past a red line in the ready list: it fixes it, or tells the person why it can't be fixed.
   The red lines and notes, with their codes and usual fixes, are listed in the manual's Reference (The ready list's
   checks). (20 December 2026)
2. **Pieces should fit one of our boxes.** Today that's the 5 × 5 in box: pieces up to 125 × 125 mm fit it. Larger
   pieces need extra handling, so they're a conversation with the owners of Melt and Molds. A soft limit: bigger is
   allowed, but say so when you show it. The boxes are a list in `web-app/settings.js` (`boxes`, the room inside
   each); add a size there and the app checks it too. The ready list notes a piece that fits no box, and
   `status().box` names the smallest box it fits. (The owners, 20 December 2026) A piece of 40 × 40 mm or
   less fits nine to a layer, so a new picture starts at that size. (Nicolaas, 24 December 2026)
3. **Words and molecules use their own generators.** When someone wants words (a name, a message, a date), type them
   into the Text source (`set({ input: "text", text })`) rather than tracing a picture of the lettering: its
   single-line fonts give better results. A molecule goes through the Molecule source (`set({ molecule: "caffeine" })`),
   not a picture of the structure. Trace a picture only when the lettering or drawing is itself the design, such as
   a logo's own type. (The owners, 20 December 2026) **A badge** (Words) goes through the Badge input
   (`set({ badge: { name, number } })`), not the Text source or a picture of it. (Nicolaas, 24 December 2026)
4. **Each line of text is its own piece.** A text of several lines prints a piece per line, kept where it was typed
   (`settings.js` defaults `textLines: "in-place"`, the app's start); don't join the lines into one. (The owners,
   20 December 2026) A badge is one piece, whatever its lines. (Nicolaas, 24 December 2026)
5. **Say what hasn't been checked.** Nothing an agent makes has been printed yet, and the size rules in the playbook
   come from screen previews. Say so when you deliver. (1 December 2026)

## Guidelines

1. **Options before questions.** People don't know what they want until they see it. Ask only what a picture can't
   show (printer or plotter, a rough size, how many, what it's for), then make options. (23 November 2026)
2. **Show what will be printed, not the line work.** People judge the chocolate. (Nicolaas, 1 December 2026)
3. **Compare like with like.** Every option on one sheet, at the same scale, with its numbers.
4. **Keep every option.** `save()` each one, so you can go back to it with `load()` when the person picks.
5. **Recommend one.** End every set of options with the one you'd pick and why: the one that fits a box, unless
   the person asked for something bigger.

6. **The app's own tools first, your own drawing second.** Text, Molecule, Patterns, Badge and any other module know how to
   make a line that prints. Draw a picture yourself only for what none of them makes, and draw it for the needle: the
   playbook, "Making your own picture". (Nicolaas, 24 December 2026)
7. **A person's logo is theirs to give.** Ask for the file rather than drawing it from memory, and don't draw someone
   else's logo or character.
8. **Suggest a spike when a piece has to stand in something soft**, and only then. The table under When to use a spike
   says when, and which settings. (Suggested 1 January 2027, from screen previews; change it once some are printed)

## When to use a spike

The Spike (from v227) is a filled chocolate point under a piece, printed flat with it, to stand it up in a cupcake.
These are suggestions from screen previews: no spike has been printed yet.

| Someone wants | Spike? | Do this |
|---|---|---|
| A name, a number or a small picture standing in a cupcake | **Yes** | `start("cupcake-topper")`: sharpened, 30 mm, 6 mm tall |
| A set of cupcake toppers, one name each | **Yes** | One name first as a test print, then the set: a spike takes plate room (16 of a 61 mm name fit, 28 without) |
| A two-line message on one cupcake | **Yes** | By rule 4 each line is its own piece with its own spike. To stand as one, the lines have to be joined (`textLines: "one"`): show that as an option and say it's the exception |
| A badge (a name and a number) on a cupcake | **Yes** | The Badge input, 6–8 mm tall, with the spike |
| A piece standing in a slice of cake, a brownie or another soft dessert | **Maybe** | Same as a cupcake; ask how deep it is, and keep the spike shorter than that |
| A big cake topper (about 120 mm, 25 mm tall) | **No** | It stands on the cake by itself (Words) |
| A piece that lies flat: in a box, on a bar, on a plate | **No** | The spike only adds something to break |
| Something hard, frozen or crusted (a chocolate bar, a cookie, ice cream from the freezer) | **No** | It would snap; lay the piece on top |
| A cup, a vase, a relief or an STL | **No** | The Spike isn't there for 3D shapes |

Which spike:

- **Sharpened** to start; show **Straight** beside it when strength matters more than an easy way in (it keeps its full
  thickness to the tip, for about 0.4 ml more).
- **Leave the width at 6 mm.** 4 lines (3.4 mm) for a small, light piece. Two lines is the thinnest it goes, and the
  one most likely to snap: only when someone asks for it.
- **Height up the wall 100%** for pieces 6–8 mm tall. Less when the print is taller than about 10 mm (30% of a 25 mm
  print is already 7.5 mm thick), or when the piece should stand out in front of its spike.
- **Filled** always, unless someone asks for hollow.
- **Wider at the top** on, for the strongest hold. Off (`flare: false`) when someone wants it cleaner or narrower: one
  width straight off the nearest flat of the piece. Set the width to about the flat's own (4 lines under the foot of an
  N). Leave `rootMM` at 0: fill inside an open letter shows, and Nicolaas didn't like it. Raise it only when
  someone asks for a stronger joint, and say it shows.
- **Length 30 mm** for a standard cupcake. Shorter for a mini one: no longer than the cake is deep.

## Recommendations

What the trials found works. Start here, and show something else as another option, not instead. Every number here
comes from screen previews until it's been printed. An agent applies a row's settings with `start(id)`; the size is
its own call (the boxes). The table is kept in `web-app/settings.js` (`starts`): change it there, not here.

<!-- starts: written from settings.js starts by source/tools/manual.js; change them there -->
| For | Start with | Why |
|---|---|---|
| **A logo** | Outline, about 110 mm wide (inside the box), 3 mm thick, after `optimize()` at that size · `start("logo")` | Centerline garbled the letters of three logos out of three; the app's own picked size (34–79 mm) is too small for lettering |
| **Lettering in a picture** | Letters at least **10 mm** tall, strokes at least **2.5 mm** (0.84 mm needle) | Smaller wobbled or blobbed; drop a tagline that small, or retype it as text |
| **Words** | The Text source, **Sans** and **Script (joined)** first, fitted inside the box, 2 mm thick · `start("words")` | They read best; Script's smallest readable size can be over the box: show it as the bigger option |
| **A molecule** | **Centerline**, on the **16G** · `start("molecule")` | Outline goes round every bond and label: twice the chocolate, and the labels turn into zigzags |
| **A badge: a name and a number on a shape** | The Badge input, letters **11 mm** tall on the 0.84 mm needle, 8 mm tall, **Touching**; show the box and the oval, and **Strong** beside it · `start("badge")` | It joins every letter by itself and says when they're too small; Strong adds about 4 mm each way and half as much chocolate again (no print has compared the three yet) |
| **A picture you draw yourself** | Solid black on white, one connected shape, thin strokes **one needle wide** (0.88 mm on the 0.84 mm needle), drawn in mm at the size it prints; Outline, about 44–60 mm wide, 8 mm tall (the playbook, Making your own picture) · `start("drawing")` | The line follows the edge of the black: 0.5 mm strokes pinched, 1.3 mm and wider came out hollow, and floating parts and holes are joined wherever is shortest |
| **A cake topper** | Outline, **about 120 mm** on its longest side (`fitInside: [120, 120]`), **25 mm** tall, no base, no ties, on the **14G or 16G** · `start("cake-topper")` | Fits the box; a single bead looks thin at that height on the 0.84 mm needle |
| **A cupcake topper: a small piece on a spike** | The piece about 40–60 mm wide, **6 mm** tall, with the **Spike**: 30 mm long, sharpened, filled solid · `start("cupcake-topper")` | The spike starts as thick as the print is tall, and thicker is stronger; no spike has been printed yet, so try one before making a set |
| **A molecule cake topper** | The topper in **centerline** on the **16G**, about 120 mm; 15 mm tall when one copy needs more than a cartridge · `start("molecule-topper")` | About 37 ml and 87 min for caffeine at 25 mm; outline needed 72 ml, more than a cartridge |
| **A cup** | At least about **32 mm** across at its narrowest; a solid base (4 layers) for a cup that holds something · `start("cup")` | Narrower laps can't take their 20 s to set, even at the slowest speed |
<!-- /starts -->

For every piece:

- **Chocolate**: one copy under the **50 ml** cartridge (`status().layers.chocolateML`); a lower topper (15 mm) when
  it isn't. A red line in the ready list otherwise.
- **Copies**: as many as the person asked; when they need more than one plate, say how many plates (the ready list's
  `copies-dont-fit` note).

## Words

- **Cake topper**: a centerpiece. The outline built up tall in layers, printed upright and set on the cake as it
  comes off the plate. Not solid, no ties. About 25 mm tall, on a larger needle (14G or 16G), and sized to fit the
  box: about 120 mm on its longest side (a soft size: a bigger one is a conversation with the owners, rule 2).
  (Nicolaas, 3 December 2026; the box, 20 December 2026)
- **Cupcake topper**: a small piece on a chocolate spike (Spike), printed flat and stood up in a cupcake. Not the cake
  topper above. (Nicolaas, 1 January 2027)
- **Badge**: words and numbers held together by a shape and printed as one line, such as a name standing on a box with
  a number inside. The Badge input makes them. (Nicolaas, 24 December 2026)
- **A box**: one of Melt and Molds' boxes, listed in `settings.js` (`boxes`). Today one: 5 × 5 in and 2 in deep; a
  piece up to 125 × 125 mm fits it (rule 2).

## Changing a rule

Edit this page: the rule, then the date and who decided it in brackets. Numbers the app checks live in
`web-app/settings.js`, not in the code (the boxes are its `boxes` list): change them there, and say so in
CHANGELOG.md. `node source/tools/manual.js` copies this
page beside the app (`manual/RULES.md`), where `llms.txt` and `window.unbroken.guide()` point agents first.
