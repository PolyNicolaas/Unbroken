#!/usr/bin/env node
// Unbroken · the agent trials as standing challenges (docs/AGENT-TRIAL-2.md; agreed 20 December 2026, item 7 of the
// agent plan). Three requests made through window.unbroken the way an agent makes them, following docs/RULES.md:
// the bakery logo, "Happy 40th Maria", a caffeine cake topper. Each option's numbers are kept in baseline.json; a run
// compares with it and flags only a real difference: a size or chocolate off by more than 5%, a note added or gone,
// a red line, a failed export.
//   node source/challenges/agent/trials.js           run, compare, write results/agent-<date>/ (report and sheets)
//   node source/challenges/agent/trials.js --save    run and keep this run as the baseline
// Run on request (when something an agent uses changes), not with every publish. Exits 1 when anything is flagged.
"use strict";
const path = require("path"),
  fs = require("fs");
const ROOT = path.resolve(__dirname, "../../.."),
  TESTS = path.join(ROOT, "source/tests"),
  { chromium } = require(path.join(TESTS, "node_modules/playwright")),
  { start } = require(path.join(TESTS, "lib/server.js")),
  BASE = path.join(__dirname, "baseline.json");

// the requests: what a person asked, and the options an agent makes (start(), then the size and what's asked)
const TRIALS = [
  {
    id: "logo",
    asked: "Our bakery logo in chocolate, about a dozen for the counter",
    picture: "source/challenges/agent/sweet-haven-logo.svg",
    options: [
      { label: "Outline, 110 mm", start: "logo", set: { widthMM: 110, copies: 12 } },
      { label: "Outline, 140 mm", set: { widthMM: 140 } },
      { label: "Centerline, 110 mm", set: { style: "centerline", widthMM: 110 } },
    ],
  },
  {
    id: "text",
    asked: "Write 'Happy 40th Maria' for her cake",
    options: [
      { label: "Sans", start: "words", set: { text: "Happy 40th\nMaria", fitInside: [115, 115] } },
      { label: "Script (joined)", set: { font: "script", fitInside: [115, 115] } },
    ],
  },
  {
    id: "topper",
    asked: "A caffeine molecule cake topper",
    options: [
      { label: "Centerline, 16G, 25 mm", start: "molecule-topper", set: { molecule: "caffeine", fitInside: [120, 120] } },
      { label: "Centerline, 16G, 15 mm", set: { printHeightMM: 15 } },
    ],
  },
];

async function run() {
  const srv = await start(),
    browser = await chromium.launch({ executablePath: process.env.UNB_CHROMIUM || undefined }),
    out = {};
  for (const T of TRIALS) {
    const page = await browser.newPage({ viewport: { width: 1300, height: 1000 } }),
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(srv.url + "/web-app/index.html");
    await page.waitForFunction(() => window.unbroken && document.body.dataset.state !== "loading", null, { timeout: 60000 });
    const r = await page.evaluate(
      async ({ T, base }) => {
        const U = window.unbroken,
          rows = [],
          designs = [];
        if (T.picture) await U.open(base + "/" + T.picture);
        for (const o of T.options) {
          if (o.start) await U.start(o.start, o.set);
          else await U.set(o.set);
          await U.view("layers");
          const s = await U.whenReady(),
            ex = await U.export("gcode", { download: false });
          rows.push({
            label: o.label,
            sizeMM: s.size ? s.size.asPrintedMM : null,
            heightMM: s.layers ? s.layers.heightMM : null,
            chocolateML: s.layers ? s.layers.chocolateML : null,
            minutes: s.layers ? s.layers.minutes : null,
            box: s.box ? s.box.fits : null,
            notes: s.ready.filter((x) => x.level === "warn").map((x) => x.code).sort(),
            red: s.ready.filter((x) => x.level === "bad").map((x) => x.code).sort(),
            exported: !!ex.ok,
          });
          designs.push({ design: await U.save(), label: o.label });
        }
        const sheet = await U.compare(designs);
        return { rows, sheet: sheet.png };
      },
      { T: { ...T, options: T.options }, base: srv.url }
    );
    out[T.id] = { asked: T.asked, rows: r.rows, sheet: r.sheet, errors };
    await page.close();
  }
  await browser.close();
  await srv.close();
  return out;
}

// a real difference between two runs of an option (5% on the numbers)
function differences(was, now) {
  const flags = [],
    pct = (a, b) => Math.abs(a - b) / Math.max(Math.abs(a), 1e-9);
  if (!was) return ["new option (no baseline)"];
  const size = (s) => (s ? Math.max(...s) : 0);
  if (was.sizeMM && now.sizeMM && pct(size(was.sizeMM), size(now.sizeMM)) > 0.05) flags.push(`size ${size(was.sizeMM)} → ${size(now.sizeMM)} mm`);
  if (was.chocolateML != null && now.chocolateML != null && pct(was.chocolateML, now.chocolateML) > 0.05) flags.push(`chocolate ${was.chocolateML} → ${now.chocolateML} ml`);
  const added = now.notes.filter((n) => !was.notes.includes(n)),
    gone = was.notes.filter((n) => !now.notes.includes(n));
  if (added.length) flags.push(`note added: ${added.join(", ")}`);
  if (gone.length) flags.push(`note gone: ${gone.join(", ")}`);
  if (now.red.length) flags.push(`red line: ${now.red.join(", ")}`);
  if (!now.exported) flags.push("export failed");
  return flags;
}

(async () => {
  const save = process.argv.includes("--save"),
    now = await run(),
    base = fs.existsSync(BASE) ? JSON.parse(fs.readFileSync(BASE, "utf8")) : {},
    dir = path.join(ROOT, "source/challenges/results", "agent-" + new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"));
  fs.mkdirSync(dir, { recursive: true });
  let md = `# Agent trials · ${new Date().toISOString().slice(0, 10)}\n\n`,
    flagged = 0;
  for (const [id, T] of Object.entries(now)) {
    fs.writeFileSync(path.join(dir, `${id}-sheet.png`), Buffer.from(T.sheet.split(",")[1], "base64"));
    md += `## ${id}: “${T.asked}”\n\n![sheet](${id}-sheet.png)\n\n| Option | Size | Chocolate | Notes | Compared with the baseline |\n|---|---|---|---|---|\n`;
    for (const r of T.rows) {
      const b = base[id] && base[id].find((x) => x.label === r.label),
        f = differences(b, r);
      if (f.length && b) flagged++;
      md += `| ${r.label} | ${r.sizeMM ? r.sizeMM.join(" × ") : "—"} × ${r.heightMM ?? "—"} mm | ${r.chocolateML ?? "—"} ml | ${r.notes.join(", ") || "—"} | ${f.length ? "**" + f.join("; ") + "**" : "same"} |\n`;
    }
    if (T.errors.length) {
      flagged++;
      md += `\nPage errors: ${T.errors.join(" | ")}\n`;
    }
    md += "\n";
  }
  fs.writeFileSync(path.join(dir, "report.md"), md);
  if (save) {
    fs.writeFileSync(BASE, JSON.stringify(Object.fromEntries(Object.entries(now).map(([id, T]) => [id, T.rows])), null, 1) + "\n");
    console.log(`Baseline saved: ${BASE}`);
  }
  console.log(md.replace(/!\[sheet\]\([^)]*\)\n\n/g, ""));
  console.log(`Report and sheets: ${dir}`);
  process.exit(!save && flagged ? 1 : 0);
})();
