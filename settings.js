/* Unbroken — settings you can edit
 *
 * Edit the values below in any text editor, save, and reload the app. Keep the punctuation as it is: text goes in
 * "quotes", numbers don't, and every entry ends with a comma. If the file has a mistake the app still opens, using
 * its built-in settings, and says that this file couldn't be read. To check the file, run the tests (test E14).
 *
 * Fields marked "(used)" change what the app does today. The others are kept as records and shown where useful;
 * cost and density will feed the chocolate and cost estimates planned for the G-code build-out.
 */
window.UNB_SETTINGS = {

  currency: "USD",                  // shown next to prices

  // ---------- Chocolates ----------
  // Pick one in the 3D tab. The first one is used when the app opens (unless defaults.chocolate says otherwise).
  chocolates: [
    {
      id: "dark",                     // short name used inside the app and in saved designs; letters, numbers and - only
      name: "Dark chocolate",         // shown in the menu
      color: "#3b2219",               // (used) colour of the printed line in the preview and on the plate
      cocoaPercent: 70,               // % cocoa solids

      // printing
      printSpeed: 20,                 // (used) mm/s along the line; the G-code feed is this × 60 (mm/min)
      needle: "18G",                  // (used) preferred needle, an id from the needle list below; picked with the chocolate
      // flow: 100,                   // (used) % of the chocolate the needle and layer thickness work out (Fine-tuning's Flow;
                                      // find it with a Flow test print); leave out for 100
      workingTempC: [31, 32],         // tempered working range, °C (min, max)
      notes: "Temper before loading. Keep the cartridge at working temperature; let lines set before moving the plate.",

      // cost and material
      costPer100g: 2.50,              // price per 100 g, in the currency above
      density: 1.30,                  // g/cm³, turns line volume into grams
    },
    {
      id: "milk",
      name: "Milk chocolate",
      color: "#7b4a2d",
      cocoaPercent: 35,
      printSpeed: 20,
      needle: "18G",
      workingTempC: [29, 30],
      notes: "Softer than dark; may need a slightly slower speed on fine detail.",
      costPer100g: 2.20,
      density: 1.28,
    },
    {
      id: "white",
      name: "White chocolate",
      color: "#efe3c8",
      cocoaPercent: 30,
      printSpeed: 18,
      needle: "18G",
      workingTempC: [28, 29],
      notes: "Sets slowest of the three; allow extra time between layers.",
      costPer100g: 2.60,
      density: 1.27,
    },
  ],

  // ---------- Needles (shared) ----------
  // (used) The nozzle list for a printer without its own nozzles list (each printer below brings its own). Same
  // entries as there.
  needles: [
    { id: "14G", gauge: 14, colorName: "olive",  color: "#6b7a3a", insideDiameter: 1.54 },
    { id: "15G", gauge: 15, colorName: "amber",  color: "#d99a2b", insideDiameter: 1.37 },
    { id: "16G", gauge: 16, colorName: "grey",   color: "#9aa0a6", insideDiameter: 1.19 },
    { id: "18G", gauge: 18, colorName: "green",  color: "#2e9e4f", insideDiameter: 0.84 },
    { id: "20G", gauge: 20, colorName: "pink",   color: "#e87fb0", insideDiameter: 0.61 },
    { id: "21G", gauge: 21, colorName: "purple", color: "#8a4fc4", insideDiameter: 0.51 },
    { id: "22G", gauge: 22, colorName: "blue",   color: "#2f6fd6", insideDiameter: 0.41 },
    { id: "23G", gauge: 23, colorName: "orange", color: "#ef7d22", insideDiameter: 0.33 },
    { id: "25G", gauge: 25, colorName: "red",    color: "#d63a3a", insideDiameter: 0.25 },
    { id: "27G", gauge: 27, colorName: "clear",  color: "#f4f4f4", insideDiameter: 0.20 },
  ],

  // ---------- 3D printers ----------
  // (used) The Printer menu in the 3D tab, in this order; the first is used when the app opens (unless defaults.printer
  // says otherwise). Everything about a printer is in its entry: its plate, its speeds, its nozzles and its own G-code.
  // To add a printer, copy the "my-printer" example at the end of this list (every key is there, explained), fill it
  // in and remove the // marks; ids are letters, numbers and - only. Nothing else in the app needs changing.
  printers: [
    {
      id: "chocmate2",
      name: "choc mate 2",
      bedWidth: 340,                  // (used) plate size X, mm
      bedDepth: 232,                  // (used) plate size Y, mm
      buildHeight: 160,               // (used) Z travel, mm: the stack must fit under it
      lift: 5,                        // (used) extra Z above everything printed when travelling between copies, mm
      layerHeight: 0.3,               // (used) layer thickness, mm, unless the chocolate sets its own (layerHeight on a chocolate)
      maxPrintSpeed: 50,              // manufacturer's print speed, mm/s
      minLayerTime: 20,               // (used) seconds per layer to start with: quicker layers are slowed down (3D tab)
      minPrintSpeed: 5,               // (used) mm/s: layers are never slowed below this, even if they print quicker
      // Retraction and wipe, as choc OS writes them (source/printer/choc-mate-2/choc-os.md and its sample G-code)
      retraction: 0.3,                // (used) mm the plunger pulls back at the end of each copy (0 = no retraction)
      retractSpeed: 0.2,              // (used) mm/s for pulling back and pushing forward again
      wipeTime: 0.2,                  // (used) s: the pull-back starts this long before the end of each copy's line
      firstUnretractExtra: 0,         // (used) mm extra on the very first push forward (a lack of chocolate at the start)
      unretractPause: "G4 P{{perm.unretractPauseTime}}",   // (used) after each push forward: the pause set in the printer
      travelSpeed: 120,               // (used) mm/s moving between copies
      // Z moves between copies. choc OS does the lift, the travel and the lowering all at 120 mm/s; these start slower
      // (the tracer's speeds before October 2026) until the faster ones are tried on the printer.
      zTravelSpeed: 60,               // (used) mm/s lifting clear of everything printed before travelling
      zApproachSpeed: 10,             // (used) mm/s lowering onto the plate for the next copy, and the last lift off the print
      // The cartridge: E per mm of line = needle inside diameter × layer thickness ÷ the cartridge's cross-section, so the
      // plunger speed follows the needle (and another printer's cartridge). 26.5 mm reproduces choc OS's own files
      // (0.84 mm needle, 0.3 mm layers: 0.000457 E/mm). Fine-tune the flow on the printer itself.
      cartridge: "50 cc plastic syringe",   // (shown) what holds the chocolate
      cartridgeDiameter: 26.5,        // (used) its inside diameter, mm
      cartridgeVolume: 50,            // (used) ml of chocolate in a full cartridge: the 3D tab warns when a plate needs more
      // (used) Its nozzles: the Needle menu while this printer is picked, in this order. insideDiameter is the printed
      // line width in mm; color is the needle's hub colour (optional). Colour codes follow the common blunt-needle code;
      // check your packaging, as brands vary slightly. Switching printer keeps the same id if the new one has it, else
      // its defaultNozzle, else the nearest size.
      nozzleName: "Needle",           // (used) what this printer calls them, for the menu's label
      defaultNozzle: "18G",           // (used) picked when switching to this printer from one without the same nozzle
      nozzles: [
      { id: "14G", gauge: 14, colorName: "olive",  color: "#6b7a3a", insideDiameter: 1.54 },
      { id: "15G", gauge: 15, colorName: "amber",  color: "#d99a2b", insideDiameter: 1.37 },
      { id: "16G", gauge: 16, colorName: "grey",   color: "#9aa0a6", insideDiameter: 1.19 },
      { id: "18G", gauge: 18, colorName: "green",  color: "#2e9e4f", insideDiameter: 0.84 },
      { id: "20G", gauge: 20, colorName: "pink",   color: "#e87fb0", insideDiameter: 0.61 },
      { id: "21G", gauge: 21, colorName: "purple", color: "#8a4fc4", insideDiameter: 0.51 },
      { id: "22G", gauge: 22, colorName: "blue",   color: "#2f6fd6", insideDiameter: 0.41 },
      { id: "23G", gauge: 23, colorName: "orange", color: "#ef7d22", insideDiameter: 0.33 },
      { id: "25G", gauge: 25, colorName: "red",    color: "#d63a3a", insideDiameter: 0.25 },
      { id: "27G", gauge: 27, colorName: "clear",  color: "#f4f4f4", insideDiameter: 0.20 },
      ],
      // (used) lines before and after the print, from choc OS's own file: power, the needle size for the printer's
      // MatchNozzleSize macro ("{needle}" becomes the needle's inside diameter), and the purge line along the back edge
      startGcode: [
        "G21 ; set units to mm", "G90 ; set to absolute positioning", "M80 ; turn on the power supply",
        "G54 ; switch to first (machine) coordinate system", "T0 ; select tool 0", "G92 E0 ; reset extruder",
        "@set global.JobNozzleDiameter {needle}", "@call MatchNozzleSize",
        "; purge line",
        "@nosize", "G1 X80.0 Y232 Z10 F3000.0 ; move to start position", "G1 E0.5 ; undo retraction",
        "G1 X30.0 E0.9 F150 ; extrude and move", "G92 E0 ; reset extruder", "G1 X25.0 F900 ; move to side a little",
        "G1 Z4 F5000 ; move bed up a bit", "G1 X20.0 ; move to side a little again", "G1 Z2 F5000 ; move bed up a bit", "@size",
        "G1 Z2 F3600",
      ],
      endGcode: [
        "G92 E0 ; reset extruder", "G1 F3600 E-0.3 ; retract", "M400 ; finish all moves", "G91 ; relative positioning",
        "G1 Z3 ; move up by 3mm", "G90 ; absolute positioning", "G54 ; first (machine) coordinate system", "G1 X335 Y232 ; park",
      ],
      // (used, optional) its own lines at other moments; choc mate 2 needs none. layerGcode: at the start of each layer
      // ("{layer}", "{layers}", "{z}": its number, how many, its height in mm). copyStartGcode / copyEndGcode: before and
      // after each copy on the plate ("{copy}", "{copies}"). "{needle}" works in all of them.
      layerGcode: [],
      copyStartGcode: [],
      copyEndGcode: [],
    },
    // An example to copy for another printer: remove the // marks and fill in its numbers. Only id, name and the plate
    // (bedWidth, bedDepth, buildHeight) are needed; anything left out takes the value shown in the comment.
    // {
    //   id: "my-printer", name: "My printer",
    //   bedWidth: 220, bedDepth: 220, buildHeight: 250,   // plate and Z travel, mm
    //   lift: 5,                                          // mm above the print when travelling between copies (5)
    //   layerHeight: 0.2,                                 // mm (0.3)
    //   maxPrintSpeed: 60, minLayerTime: 10, minPrintSpeed: 5,   // mm/s, s, mm/s (50, 20, 5)
    //   retraction: 0, retractSpeed: 0.2, wipeTime: 0, firstUnretractExtra: 0,   // mm, mm/s, s, mm (0.3, 0.2, 0.2, 0)
    //   unretractPause: "",                               // a line after each push forward, or "" for none
    //   travelSpeed: 120, zTravelSpeed: 60, zApproachSpeed: 10,   // mm/s (120, 60, 10)
    //   cartridge: "30 cc syringe", cartridgeDiameter: 20, cartridgeVolume: 30,   // what holds the material: name, mm, ml
    //   nozzleName: "Nozzle", defaultNozzle: "n0.6",
    //   nozzles: [                                        // its own list (left out: the shared needles above)
    //     { id: "n0.4", insideDiameter: 0.4 },
    //     { id: "n0.6", insideDiameter: 0.6, colorName: "red", color: "#d63a3a" },
    //   ],
    //   startGcode: ["G28 ; home", "M83"],                // before the print ("{needle}": the nozzle's size, mm)
    //   endGcode: ["M84 ; motors off"],                   // after it
    //   layerGcode: ["M117 Layer {layer} of {layers}"],  // at each layer (optional)
    //   copyStartGcode: [], copyEndGcode: [],             // before and after each copy (optional)
    // },
  ],

  // ---------- Boxes ----------
  // (used) The boxes the pieces are packed in (docs/RULES.md: a piece that fits a box is preferred; a bigger one is
  // fine, but needs extra handling). The app says which box a print fits, the smallest that does; a print bigger than
  // every box gets a note in the ready list. Sizes are the room inside, in mm; a piece fits either way round. Add a box
  // by copying an entry; leave heightMM out to check only the footprint. An empty list switches the box checks off.
  boxes: [
    {
      id: "box-5in",                  // short name used inside the app; letters, numbers and - only
      name: "Box 5 × 5 in",           // shown in the ready list and status()
      widthMM: 125,                   // the room inside, mm (a 5 in box: 127 mm outside)
      depthMM: 125,
      heightMM: 50,                   // a 2 in deep box; leave out to check only the footprint
    },
  ],

  // ---------- Features ----------
  // (used) What the app includes. Set one to false and it's as if it was never built: its scripts aren't loaded and
  // its buttons and cards aren't on the page. To try one without editing this file, add ?off=vase,plotter (or
  // ?on=vase) to the page's address.
  features: {
    plotter: true,                    // made for a pen plotter: the Plot step, pens, fills, SVG
    model: true,                      // a 3D model (STL) sliced into layers
    vase: true,                       // Make a vase (needs model)
    relief: true,                     // a picture, text or pattern standing out from a wall (needs vase)
    morph: true,                      // a vase whose shape changes into another up the wall: a letter, a drawing (needs vase)
    dims: true,                       // 2D · 2.5D · 3D in the header in place of "For": what it is decides the tools shown
    patterns: true,                   // the pattern styles (labyrinth, spirograph, wave portrait …)
    molecule: true,                   // a molecule drawn from its name
    badge: true,                      // a name and a number on a shape, fitted to the needle
    pieces: true,                     // a text printed as a piece per line
    camera: true,                     // a photo of a drawing, straightened
    cutout: true,                     // cut the subject out of a picture
    levels: true,                     // Grey levels
    optimize: true,                   // Optimize and the starting points
    testprint: true,                  // the test print
    matrix: true,                     // the test matrix
    ties: true,                       // ties: more connectors across the gaps between parts, for a large print
    spike: true,                      // a filled spike under a piece, to stand it up in a cupcake
    live: true,                       // the Live switch: off, changes wait for ▶ Update
    boxes: true,                      // which box (settings.js boxes) a print fits; a note when it fits none
    printpicture: true,               // pictures of the print, from a few angles and like a photo, in every G-code export's zip
    help: true,                       // the manual in the app: the ? button (docs/manual/, built by source/tools/manual.js)
  },

  // ---------- Starting defaults ----------
  // (used) Everything the app shows when it opens, panel by panel. Undo, saved designs and presets work on top of these.
  defaults: {
    // --- Source
    source: "image",                  // "image" or "text"
    sample: "none",                   // the picture at start: "none" (a clean start, examples one tap away), "leaf", "shapes", "smiley", "face" or "still"
    startFrom: "",                    // a starting point applied at start: "", "drawing", "photo", "logo" or "lettering" (see presets below)

    // --- Tracing
    traceStyle: "centerline",         // "centerline" (one line per stroke) or "outline" (double line along edges)
    path: "closed",                   // "closed" (ends where it starts) or "open"
    threshold: 0,                     // ink threshold / edge sensitivity, -60 to 60
    smoothing: 1.2,                   // blur before tracing, px (0 to 3)
    ignoreSpecks: 15,                 // ignore bits of line shorter than this, px (0 = keep all)
    dropFarParts: 12,                 // drop small groups further than this % of the image from the rest (0 = keep all)
    looseEnds: "jump-much-shorter",   // "loop-back" (back along the stroke as a narrow loop), "jump-much-shorter" or "jump-shorter"
    workingResolution: 500,           // px the image is traced at per 100 mm of print, and never fewer (200–1500; 320 is faster, 720 more detailed). Bigger prints trace finer, up to engine.maxWorkingResolution
    lightLinesOnDark: false,          // true for light drawings on a dark background
    imagePrep: { brightness: 0, contrast: 0, backgroundTolerance: 0, evenOutLighting: false },   // -100–100, -80–150, 0–60 %, true/false
    crossings: "remove-all",          // "remove-all", "remove-doubling-back" or "keep"
    allowOverlaps: false,             // the line may cross itself where the drawing does (spacing kept elsewhere)

    // --- Lines and size
    cornerRounding: 0,                // mm: rounds the drawing's sharp corners to at least this radius (0 = off, up to 5)
    size: [40, 40],                   // where a new picture starts: [width, depth] in mm to fit inside, as printed (40 × 40: nine to a 5 × 5 in box), "smallest" (that keeps the lines apart), or a width in mm
    needle: "18G",                    // the needle on the 3D tab; it sets the line width (wins over the chocolate's needle)
    // lineWidth: 0.84,               // mm: a line width that isn't a needle's (wins over the needle)
    gapBetweenLines: 0,               // mm edge to edge; line spacing = line width + gap (0: lines a needle width apart, centre to centre)

    // --- Text source
    text: "Happy Birthday",           // up to rules.maxTextLines lines; use \n for a new line
    font: "sans",                     // sans, script, chocolate, dune, pebble, badscript
    letterHeight: 15,                 // mm (raised automatically if too small to read; see rules)
    letterSpacing: "font-default",    // "font-default", "even" or "joined"
    letterGap: null,                  // mm between letters (null = rules.letterGapShare × letter size)
    wordGap: null,                    // mm between words (null = rules.wordGapShare × letter size)
    lineGap: 1.7,                     // line pitch, × letter size
    align: "center",                  // "left", "center" or "right"
    // Lettering for a printer (Text card; making it for a pen plotter, letters are drawn as the font has them)
    joinLetters: true,                // a word's letters linked along the baseline
    closeNearMisses: true,            // a stroke end almost touching its letter joins it (one turn less)
    leaveOutIJDots: true,             // i and j without their dots (ü's, ё's dots make the letter and stay)
    measuredHeight: true,             // smallest letter size measured from the typed letters (false: rules.minLetterHeight)

    // --- 3D print
    printer: "chocmate2",             // an id from the printer list

    // --- 2D plot
    paper: "a4",                      // "a6" … "a1", "letter", "legal", "tabloid", "6x8", "9x12", "11x14", "18x24",
                                      // "plate" (the printer's plate) or "custom"
    paperOrientation: "landscape",    // "landscape" or "portrait"
    paperSize: [210, 297],            // mm, width and height for "custom"
    paperMargin: 20,                  // mm kept clear on every side
    penWidth: 0.5,                    // mm, the pen's line width (preview and SVG stroke)
    closeGaps: 0,                     // mm: 2D shapes, close gaps this wide where a line stops short of another (0 = off, up to 10)
    smallestShape: 0,                 // mm²: 2D shapes smaller than this join a neighbour (0 = off, up to 100)
    drawBridges: false,               // draw the gap bridges with pen 1 (otherwise they only bound the fills)
    showShapes: true,                 // tint each fillable shape on the 2D page preview
    penColors: ["#111111", "#d1342f", "#2f6fd1", "#2a9d58", "#e0a422", "#8e44ad", "#e86fa0", "#1f9aa8"],   // "#rrggbb": pen 1 (the drawing), then each fill pen as it's added (also its stroke colour in the SVG, so Saxi can split by colour)

    // --- 3D plate
    limitToPlate: false,              // keep the Trace tab's size within the printer's plate (the size slider stops there)

    // --- 3D layers
    // Base: filled layers at the bottom. Density (%): 100 puts the rows a line width apart (touching, solid), 50 two
    // line widths apart, 0 no fill. Lines rows turn 90° every baseTurn layers.
    baseLayers: 0,                    // how many base layers (0 = no base; up to 50)
    baseDensity: 100,                 // (0–125: past 100 the base's rows overlap, for a surely solid base)
    basePattern: "lines",             // "lines" (straight rows) or "rings" (following the edge)
    baseCover: "outline",             // "outline": solid under the whole drawing, out to its convex outline; "inside": only the areas the line encloses
    baseAngle: 0,                     // degrees, direction of the rows for "lines" (-90 to 90)
    baseTurn: 1,                      // the rows turn 90° every this many layers (1–50)
    // Infill: inside the layers above the base, as part of the same line. Density 0 = hollow (walls only).
    infillDensity: 0,
    infillPattern: "lines",
    infillAngle: 45,
    infillTurn: 2,                    // the same direction for this many layers, then turned 90° (builds strength)
    baseMinArea: 0,                   // mm²: in the base, enclosed areas smaller than this are left open (0 = fill all; up to 400)
    infillMinArea: 0,                 // mm²: the same for the infill above the base
    wallLayers: 1,                    // layers above the base (0–500; at least 1 without a base)
    wallCount: 1,                     // 3D models: walls, one line spacing inside each other (1–5)

    // --- the plate (3D tab)
    chocolate: "dark",                // an id from the chocolate list
    copies: 1,
    copySpacing: 15,                  // mm between copies on the plate
    rotation: "auto",                 // "auto" (rotate to fit) or "straight"
    textLines: "in-place",            // a text of several lines: "in-place" (a piece for each line, the layout as typed), "each" (a piece for each line, packed to save room) or "one" (one piece, lines joined)

    // --- Export
    smoothCurves: false,              // 2D SVG: smooth curves instead of straight segments
    simplify: 0.05,                   // mm: how far the exported path may cut corners to save points (0 to 0.5)

    // --- View
    lineView: "width",                // "centerline", "width" (faded band) or "printed"
    background: "source",             // behind the line: "source", "lines" (detected lines) or "none"
    circles: true,                    // rotating circles while the drawing plays
    connectors: true,                 // highlight connectors
    sizeBox: true,                    // smallest box and its size
    problems: false,                  // mark crossings and too-close spots
    movedLines: true,                 // shade in orange where making room for the spacing pushed the line off the drawing
    miniMap: true,                    // plate mini-map in the corner
    animationSpeed: "normal",         // "slow", "normal" or "fast"

    // --- Tools
    eraseMode: "piece",               // "piece" (click a piece) or "brush"
    eraseBrush: 8,                    // px (2–30)
    areaBrush: 12,                    // brush for crossing areas and connector paths, px (3–40)
    drawPen: 6,                       // "Draw your own" pen, px (2–24)
    selectShape: "rect",              // "rect" or "lasso"
  },

  // ---------- Starting points for agents ----------
  // (used) What an agent starts each kind of piece with: window.unbroken.start("cake-topper") applies the settings (by
  // their unbroken.set() names) and answers the rest as advice. The size is left to the agent (the boxes above; the
  // "start" words say what to aim for). The Recommendations table in docs/RULES.md is written from this list by
  // source/tools/manual.js: change a number here, then build the manual. Not on the app's screen.
  starts: [
    {
      id: "logo",
      name: "A logo",
      make: null,                     // a 3D shape to make first ("vase", "morph"), or null
      settings: { madeFor: "printer", input: "picture", style: "outline", printHeightMM: 3 },
      start: "Outline, about 110 mm wide (inside the box), 3 mm thick, after `optimize()` at that size",
      why: "Centerline garbled the letters of three logos out of three; the app's own picked size (34–79 mm) is too small for lettering",
    },
    {
      id: "lettering",
      name: "Lettering in a picture",
      make: null,
      settings: {},
      start: "Letters at least **10 mm** tall, strokes at least **2.5 mm** (0.84 mm needle)",
      why: "Smaller wobbled or blobbed; drop a tagline that small, or retype it as text",
    },
    {
      id: "words",
      name: "Words",
      make: null,
      settings: { madeFor: "printer", input: "text", font: "sans", printHeightMM: 2 },
      start: "The Text source, **Sans** and **Script (joined)** first, fitted inside the box, 2 mm thick",
      why: "They read best; Script's smallest readable size can be over the box: show it as the bigger option",
    },
    {
      id: "molecule",
      name: "A molecule",
      make: null,
      settings: { madeFor: "printer", style: "centerline", needle: "1.19" },
      start: "**Centerline**, on the **16G**",
      why: "Outline goes round every bond and label: twice the chocolate, and the labels turn into zigzags",
    },
    {
      id: "badge",
      name: "A badge: a name and a number on a shape",
      make: null,
      settings: { madeFor: "printer", input: "badge", printHeightMM: 8 },
      start: "The Badge input, letters **11 mm** tall on the 0.84 mm needle, 8 mm tall, **Touching**; show the box and the oval, and **Strong** beside it",
      why: "It joins every letter by itself and says when they're too small; Strong adds about 4 mm each way and half as much chocolate again (no print has compared the three yet)",
    },
    {
      id: "drawing",
      name: "A picture you draw yourself",
      make: null,
      settings: { madeFor: "printer", input: "picture", style: "outline", printHeightMM: 8 },
      start: "Solid black on white, one connected shape, thin strokes **one needle wide** (0.88 mm on the 0.84 mm needle), drawn in mm at the size it prints; Outline, about 44–60 mm wide, 8 mm tall (the playbook, Making your own picture)",
      why: "The line follows the edge of the black: 0.5 mm strokes pinched, 1.3 mm and wider came out hollow, and floating parts and holes are joined wherever is shortest",
    },
    {
      id: "cake-topper",
      name: "A cake topper",
      make: null,
      settings: { madeFor: "printer", needle: "1.54", style: "outline", printHeightMM: 25, baseLayers: 0, ties: false },
      start: "Outline, **about 120 mm** on its longest side (`fitInside: [120, 120]`), **25 mm** tall, no base, no ties, on the **14G or 16G**",
      why: "Fits the box; a single bead looks thin at that height on the 0.84 mm needle",
    },
    {
      id: "cupcake-topper",
      name: "A cupcake topper: a small piece on a spike",
      make: null,
      settings: { madeFor: "printer", printHeightMM: 6, spike: true },
      start: "The piece about 40–60 mm wide, **6 mm** tall, with the **Spike**: 30 mm long, sharpened, filled solid",
      why: "The spike starts as thick as the print is tall, and thicker is stronger; no spike has been printed yet, so try one before making a set",
    },
    {
      id: "molecule-topper",
      name: "A molecule cake topper",
      make: null,
      settings: { madeFor: "printer", needle: "1.19", style: "centerline", printHeightMM: 25, baseLayers: 0, ties: false },
      start: "The topper in **centerline** on the **16G**, about 120 mm; 15 mm tall when one copy needs more than a cartridge",
      why: "About 37 ml and 87 min for caffeine at 25 mm; outline needed 72 ml, more than a cartridge",
    },
    {
      id: "cup",
      name: "A cup",
      make: "vase",
      settings: { baseLayers: 4, baseDensity: 100 },
      start: "At least about **32 mm** across at its narrowest; a solid base (4 layers) for a cup that holds something",
      why: "Narrower laps can't take their 20 s to set, even at the slowest speed",
    },
  ],

  // ---------- Starting points ----------
  // (used) The "Start from" buttons. Each sets these tracing values; size, needle, painted areas and the image stay as they are.
  presets: {
    drawing: { label: "Line drawing", traceStyle: "centerline", smoothing: 1.2, ignoreSpecks: 15, dropFarParts: 12, looseEnds: "jump-much-shorter", imagePrep: { brightness: 0, contrast: 0, backgroundTolerance: 0, evenOutLighting: false } },
    photo:   { label: "Photo",        traceStyle: "outline",    smoothing: 2.0, ignoreSpecks: 30, dropFarParts: 8,  looseEnds: "jump-much-shorter", imagePrep: { brightness: 0, contrast: 0, backgroundTolerance: 0, evenOutLighting: true } },
    logo:    { label: "Logo",         traceStyle: "centerline", smoothing: 1.0, ignoreSpecks: 10, dropFarParts: 0,  looseEnds: "jump-much-shorter", imagePrep: { brightness: 0, contrast: 0, backgroundTolerance: 20, evenOutLighting: false } },
  },

  // ---------- Rules ----------
  // (used) Fixed rules the app follows.
  rules: {
    maxTextLines: 12,                 // lines of typed text (each can print as a piece of its own)
    minLetterHeight: { default: 8, script: 12, badscript: 14 },   // smallest readable letter size, in line widths, per font
    minLetterStrokes: 4,              // with the measured smallest height (defaults.measuredHeight): never below this many stroke widths
    letterGapShare: 0.15,             // default letter gap, × letter size
    minLetterGap: 1.2,                // letters never closer than this × line width
    wordGapShare: 0.5,                // default word gap, × letter size
    minWordGap: 2,                    // words never closer than this × line width
    textLaneShare: 0.08,              // a text's connectors run along its baselines, in a band this × letter size either side
    undoSteps: 100,                   // how many steps Undo remembers
  },

  // ---------- Engine tuning ----------
  // (used) Deeper tracing numbers. Change with care, and run the tests afterwards (npm test in source/tests): they
  // measure accuracy against known drawings and will show if a change makes the trace worse.
  engine: {
    termTolerance: 0.35,              // px: the automatic term count keeps 95% of the line this close to the traced path
    minStrandGap: 0.75,               // px: smallest gap kept between strands when removing crossings
    packedStrokeSplit: 0.1,           // how readily strokes drawn close together are split apart (0 = never; share of ink↔paper contrast)
    farGroupShare: 0.2,               // a far-away group is dropped only if its line is shorter than this × the main group's
    loopRadius: 0.5,                  // × line spacing: radius of the turn at each stroke end, the Line card's Stroke ends to start with (0.5 = a smooth U-turn, 1 = a round loop)
    sizeTolerance: 0.022,             // × drawing width: how far lines may move from the drawing to keep the spacing, at the smallest size that fits
    movedTolerance: 0.013,            // × drawing width: a line moved further than this is shaded orange (Moved lines)
    maxWorkingResolution: 2000,       // px: the most a big print is traced at
  },
};
