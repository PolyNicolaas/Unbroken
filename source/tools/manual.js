#!/usr/bin/env node
// Unbroken · manual.js
// Builds the manual (docs/manual/, listed in docs/manual/manual.json) into the two files the app and agents read:
//   web-app/manual/manual.js   window.UNB_MANUAL: the pages for the Help panel (a script, so it loads from disk too)
//   web-app/manual/MANUAL.md   the whole manual in one markdown file (for agents, and anyone reading it in one go)
//   web-app/llms.txt           where an agent pointed at the app starts: the playbook, the calls, the manual
//   web-app/manual/RULES.md, AGENT-PLAYBOOK.md, AGENT.md   the rules, the playbook and the calls as files of their own
// Two pages are written here from the code, never by hand: the Reference (the settings unbroken.set() knows, the
// calls, the examples, the features, the rail tools) and What's new (the newest CHANGELOG.md entries).
//   node source/tools/manual.js           build the files
//   node source/tools/manual.js --check   only say whether they're current and complete (exit 1 if not)
// Test E73 runs check() and fails when the files are stale or something isn't documented (docs/manual/about.md).
"use strict";
const fs = require("fs"),
  path = require("path");
const ROOT = path.resolve(__dirname, "../.."),
  OUT = path.join(ROOT, "web-app/manual"),
  REPO_URL = "https://github.com/PolyNicolaas/Unbroken/blob/main/";
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const WHATS_NEW = 8; // how many CHANGELOG entries What's new shows

// ---------- what the code says ----------
const PAGE_IDS = new Set([...read("web-app/index.html").matchAll(/\bid="([\w-]+)"/g)].map((m) => m[1]));
// The code is read as Prettier lays it out (or on one line, as before): a call may run over several lines, and a note
// is a comment at the end of its last line or, when it's too long for that, the comment lines just above it.
// the comment lines just above position i of s, joined ("" if the line above isn't a comment)
function noteAbove(s, i) {
  const lines = s.slice(0, s.lastIndexOf("\n", i - 1) + 1).split("\n");
  lines.pop();
  const out = [];
  while (lines.length && /^\s*\/\/ ?/.test(lines[lines.length - 1])) out.unshift(lines.pop().replace(/^\s*\/\/ ?/, ""));
  return out.join(" ").trim();
}
// the quoted names in code that are ids on the page ('…' strings are words, not names: "\"printer\"" in them isn't)
const pageIdsIn = (code) =>
  [...new Set([...code.replace(/'(?:[^'\\]|\\.)*'/g, "''").matchAll(/"(\w+)"/g)].map((c) => c[1]).filter((c) => PAGE_IDS.has(c)))];
// the settings unbroken.set() knows, in order: { name, controls, note }
function agentSettings() {
  const s = read("web-app/js/agent.js"),
    a = s.indexOf("const AGENT_SETTINGS"),
    body = s.slice(a, s.indexOf("\n];", a));
  const out = [];
  const starts = [...body.matchAll(/^\s*\[\s*"(\w+)",/gm)];
  starts.forEach((m, i) => {
    const chunk = body.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : body.length);
    // (its controls: every quoted name in it that is an id on the page, so "artForPlot" in a ternary counts too)
    const controls = pageIdsIn(chunk.slice(m[0].length));
    // (its note: a comment after code on one of its lines, else the comment lines just above it; a comment on a line
    // of its own at its end belongs to what follows)
    const note = (chunk.match(/^(?!\s*\/\/).*?\/\/ ?(.*)$/m) || [])[1] || noteAbove(body, m.index + m[0].indexOf("["));
    out.push({ name: m[1], controls, note: note.trim() });
  });
  // the features' (addAgentSetting("name", apply); // note), applied after the core's, the name last
  const name = out.findIndex((x) => x.name === "name"),
    more = [];
  for (const f of walk(path.join(ROOT, "web-app/features")).filter((f) => f.endsWith(".js"))) {
    const src = fs.readFileSync(f, "utf8");
    for (const m of src.matchAll(/^addAgentSetting\(\s*"(\w+)",([\s\S]*?)\);(?: \/\/ (.*))?$/gm)) {
      const note = (m[3] || "").trim() || noteAbove(src, m.index);
      more.push({ name: m[1], controls: pageIdsIn(m[2]), note: note + ` (${path.basename(path.dirname(f))})` });
    }
  }
  out.splice(name < 0 ? out.length : name, 0, ...more);
  return out;
}
// the calls on window.unbroken
function agentCalls() {
  const s = read("web-app/js/agent.js"),
    a = s.indexOf("window.unbroken = {"),
    body = s.slice(a, s.indexOf("\n};", a));
  const more = walk(path.join(ROOT, "web-app/features"))
    .filter((f) => f.endsWith(".js"))
    .flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/addAgentCall\(\s*"(\w+)"/g)].map((m) => m[1]));
  return [...body.matchAll(/^  (?:async )?(\w+)(?:\(|:)/gm)].map((m) => m[1]).concat(more);
}
// the examples: addExample(order, "key", "Name", "what", …)
function examples() {
  const files = [...walk(path.join(ROOT, "web-app/js")), ...walk(path.join(ROOT, "web-app/features"))].filter((f) => f.endsWith(".js"));
  const out = [];
  for (const f of files) {
    const s = fs.readFileSync(f, "utf8");
    for (const m of s.matchAll(/addExample\(\s*(\d+),\s*"(\w+)",\s*"([^"]*)",\s*"([^"]*)",/g)) {
      // (its blank and dim arguments come after the function, which may run over several lines)
      const rest = s.slice(m.index + m[0].length, m.index + 2000),
        d = rest.match(/,\s*(?:true|false),\s*"(\w*)"/);
      out.push({ order: +m[1], key: m[2], name: m[3], what: m[4], dim: d && d[1] === "3d" ? "3D" : "2D · 2.5D" });
    }
  }
  return out.sort((a, b) => a.order - b.order);
}
// the features: settings.js features, and any feature(name) the page loads that isn't listed there (on by default)
function features() {
  const settings = read("web-app/settings.js"),
    block = (settings.match(/features: \{([\s\S]*?)\n  \},/) || [, ""])[1];
  const out = [...block.matchAll(/^\s*(\w+): (true|false),?\s*(?:\/\/ (.*))?$/gm)].map((m) => ({ name: m[1], on: m[2] === "true", what: (m[3] || "").trim() }));
  for (const m of read("web-app/index.html").matchAll(/feature\("(\w+)", "/g))
    if (!out.some((f) => f.name === m[1])) out.push({ name: m[1], on: true, what: "(not in settings.js: on)" });
  return out;
}
// the rail's tools: the core's (map.js MAP_CORE) and the features' (addMapNode("id", { … cap: "…" }))
function tools() {
  const map = read("web-app/js/map.js"),
    a = map.indexOf("const MAP_CORE = {"),
    core = map.slice(a, map.indexOf("\n};", a));
  const out = new Map();
  for (const m of core.matchAll(/^  (\w+): \{[\s\S]*?cap: "([^"]*)"/gm)) out.set(m[1], { id: m[1], cap: m[2], from: "core" });
  const files = walk(path.join(ROOT, "web-app/features")).filter((f) => f.endsWith(".js"));
  for (const f of files)
    for (const m of fs.readFileSync(f, "utf8").matchAll(/addMapNode\(\s*"(\w+)",\s*\{[\s\S]*?cap: "([^"]*)"/g))
      if (!out.has(m[1])) out.set(m[1], { id: m[1], cap: m[2], from: path.basename(path.dirname(f)) });
  return [...out.values()];
}
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));
}
// the newest CHANGELOG entries, and the version (the top heading)
function changelog() {
  const s = read("CHANGELOG.md"),
    heads = [...s.matchAll(/^## (v\d+)\b.*$/gm)];
  const entries = heads.slice(0, WHATS_NEW).map((h, i) => s.slice(h.index, i + 1 < heads.length ? heads[i + 1].index : s.length).trim());
  return { version: heads.length ? heads[0][1] : "dev", entries };
}

// ---------- the generated pages ----------
// a string literal's text as the page writes it, whichever quotes Prettier gave it ('say "this"' as "say \"this\"")
const strIn = (q) => (q[0] === "'" ? q.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"') : q.slice(1, -1));
const cell = (s) => String(s).replace(/\|/g, "\\|");
function referencePage(pagesByTool) {
  const S = agentSettings(),
    C = agentCalls(),
    E = examples(),
    F = features(),
    T = tools();
  let md = "# Reference\n\nWritten from the code by `source/tools/manual.js` (don't edit by hand): these lists are always what the app has.\n\n";
  md += "## Settings by name: `unbroken.set()`\n\nApplied in this order, each settled before the next. How each is used: [Driving Unbroken as an agent](agent-calls.md).\n\n| Name | Control | Note |\n|---|---|---|\n";
  for (const s of S) md += `| \`${s.name}\` | ${s.controls.map((c) => `\`#${c}\``).join(" ") || "–"} | ${cell(s.note)} |\n`;
  md += "\n## Calls: `window.unbroken`\n\n" + C.map((c) => `\`${c}\``).join(" · ") + "\n\n";
  md += "## Examples\n\nOpen one from the Examples tool, or with `?example=` and its key.\n\n| Key | Example | What it is | Kind |\n|---|---|---|---|\n";
  for (const e of E) md += `| \`${e.key}\` | ${e.name} | ${cell(e.what)} | ${e.dim} |\n`;
  md += "\n## Features\n\nEach can be switched off in `settings.js` (`features`) or tried off with `?off=` and its name.\n\n| Feature | On | What it is |\n|---|---|---|\n";
  for (const f of F) md += `| \`${f.name}\` | ${f.on ? "yes" : "no"} | ${cell(f.what)} |\n`;
  // the ready list's checks: every addReadyCheck("code", "level", "what", "fix") in the app's code (state.js)
  const checks = [];
  for (const f of [...walk(path.join(ROOT, "web-app/js")), ...walk(path.join(ROOT, "web-app/features"))].filter((f) => f.endsWith(".js")))
    for (const m of fs.readFileSync(f, "utf8").matchAll(/^addReadyCheck\(\s*"([\w-]+)",\s*"([\w/]+)",\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'),\s*("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'),?\s*\);/gm))
      checks.push({ code: m[1], level: m[2], what: strIn(m[3]), fix: strIn(m[4]), file: path.relative(ROOT, f) });
  const LV = { ok: "ok", warn: "note", bad: "**red**" };
  md += "\n## The ready list's checks\n\nEach line of the ready list has a code; `status().ready` gives it with the line's words and numbers. A **red** line stops a G-code export (an agent never exports past one: [Rules and guidelines](rules.md)); a note doesn't.\n\n| Code | Level | What it means | Usual fix |\n|---|---|---|---|\n";
  md += checks.map((c) => `| \`${c.code}\` | ${c.level.split("/").map((l) => LV[l] || l).join(" or ")} | ${c.what} | ${c.fix || ""} |`).join("\n") + "\n";
  md += "\n## Tools on the rail\n\n| Tool | Id | From | Explained in |\n|---|---|---|---|\n";
  for (const t of T) {
    const p = pagesByTool[t.id];
    md += `| **${t.cap}** | \`${t.id}\` | ${t.from} | ${p ? `[${p.title}](${p.id}.md)` : "–"} |\n`;
  }
  return md;
}
function whatsNewPage() {
  const { entries } = changelog();
  return (
    "# What's new\n\nThe newest versions, from CHANGELOG.md (written by `source/tools/manual.js`).\n\n" +
    entries.map((e) => e.replace(/^## /, "## ")).join("\n\n") +
    "\n"
  );
}

// ---------- links ----------
// a link to another page becomes #id (the Help panel and MANUAL.md both resolve it); a link to another file in the
// repo goes to GitHub; a web link stays. Returns { md, broken: [links] }
function relink(md, file, pageByFile, pageById) {
  const broken = [];
  const out = md.replace(/\]\(([^)\s]+)\)/g, (all, href) => {
    if (/^(https?:|mailto:|#)/.test(href)) return all;
    const [p, hash] = href.split("#");
    // a page by its id ("screen.md" in docs/manual) or by its file anywhere in the repo
    const full = path.normalize(path.join(path.dirname(file), p)).replace(/\\/g, "/");
    const id = (pageByFile[full] && pageByFile[full].id) || (pageById[p.replace(/\.md$/, "")] && p.replace(/\.md$/, ""));
    if (id) return `](#${id})`;
    if (fs.existsSync(path.join(ROOT, full))) return `](${REPO_URL}${full}${hash ? "#" + hash : ""})`;
    broken.push(href);
    return all;
  });
  return { md: out, broken };
}

// ---------- the build ----------
// ---------- the Recommendations in docs/RULES.md, written from settings.js starts ----------
const STARTS_OPEN = "<!-- starts: written from settings.js starts by source/tools/manual.js; change them there -->",
  STARTS_CLOSE = "<!-- /starts -->";
function settingsStarts() {
  const ctx = { window: {} };
  require("vm").runInNewContext(read("web-app/settings.js"), ctx);
  return (ctx.window.UNB_SETTINGS && ctx.window.UNB_SETTINGS.starts) || [];
}
// docs/RULES.md as it should be: its table between the markers written from the starting points
function rulesWithStarts() {
  const md = read("docs/RULES.md"),
    a = md.indexOf(STARTS_OPEN),
    b = md.indexOf(STARTS_CLOSE);
  if (a < 0 || b < a) return md;
  const rows = settingsStarts().map((x) => {
    const set = Object.keys(x.settings || {}).length ? ` · \`start("${x.id}")\`` : "";
    return `| **${x.name}** | ${x.start}${set} | ${x.why || ""} |`;
  });
  const table = `${STARTS_OPEN}\n| For | Start with | Why |\n|---|---|---|\n${rows.join("\n")}\n`;
  return md.slice(0, a) + table + md.slice(b);
}
function build() {
  const conf = JSON.parse(read("docs/manual/manual.json")),
    problems = [];
  const pageByFile = {},
    pageById = {},
    pagesByTool = {};
  for (const p of conf.pages) {
    if (p.file) pageByFile[p.file] = p;
    pageById[p.id] = p;
  }
  // titles first (the Reference names the page each tool is on)
  for (const p of conf.pages) {
    if (p.file) {
      if (!fs.existsSync(path.join(ROOT, p.file))) problems.push(`manual.json: ${p.file} doesn't exist`);
      else p.title = p.title || (read(p.file).match(/^# (.+)$/m) || [, p.id])[1];
    }
    for (const t of p.tools || []) pagesByTool[t] = p;
  }
  const pages = conf.pages.map((p) => {
    let md = p.generated === "reference" ? referencePage(pagesByTool) : p.generated === "whats-new" ? whatsNewPage() : p.file === "docs/RULES.md" ? rulesWithStarts() : p.file && fs.existsSync(path.join(ROOT, p.file)) ? read(p.file) : `# ${p.title}\n`;
    // a page from elsewhere keeps its own first heading; the manual's title for it goes on top
    if (p.file && p.title && !md.startsWith(`# ${p.title}\n`)) md = md.replace(/^# .+\n/, `# ${p.title}\n`);
    const r = relink(md, p.file || (p.generated === "whats-new" ? "CHANGELOG.md" : "docs/manual/" + p.id + ".md"), pageByFile, pageById);
    for (const b of r.broken) problems.push(`${p.file || p.id}: the link (${b}) goes nowhere`);
    return { id: p.id, title: p.title, tools: p.tools || [], md: r.md.trim() + "\n" };
  });

  // ---- complete? ----
  const agentDoc = read("web-app/AGENT.md");
  for (const s of agentSettings()) if (!agentDoc.includes("`" + s.name + "`")) problems.push(`unbroken.set() knows "${s.name}", but web-app/AGENT.md doesn't say what it is`);
  for (const c of agentCalls()) if (!agentDoc.includes("`" + c + "(") && !agentDoc.includes("`await " + c + "(")) problems.push(`window.unbroken.${c}() isn't in web-app/AGENT.md`);
  // web-app/README.md's table lists every script of the app (where the code is)
  const readme = read("web-app/README.md");
  for (const f of [...walk(path.join(ROOT, "web-app/js")), ...walk(path.join(ROOT, "web-app/features"))].filter((f) => f.endsWith(".js"))) {
    const rel = path.relative(path.join(ROOT, "web-app"), f);
    if (!readme.includes("`" + rel + "`")) problems.push(`web-app/README.md's table doesn't list ${rel}`);
  }
  // every starting point's settings are names set() knows
  const knows = new Set(agentSettings().map((s) => s.name));
  for (const x of settingsStarts())
    for (const k of Object.keys(x.settings || {}))
      if (!knows.has(k)) problems.push(`settings.js starts "${x.id}": "${k}" isn't a setting unbroken.set() knows`);
  for (const t of tools()) if (!pagesByTool[t.id]) problems.push(`the rail tool "${t.cap}" (${t.id}) isn't claimed by a page in docs/manual/manual.json`);
  const claimed = new Set(conf.pages.flatMap((p) => p.features || []));
  for (const f of features()) if (!claimed.has(f.name)) problems.push(`the feature "${f.name}" isn't claimed by a page in docs/manual/manual.json`);
  for (const t of Object.keys(pagesByTool)) if (!tools().some((x) => x.id === t)) problems.push(`manual.json names a tool "${t}" the rail doesn't have`);

  const { version } = changelog();
  const js =
    "// Built by source/tools/manual.js from docs/manual/ (don't edit): the manual for the Help panel.\n" +
    "window.UNB_MANUAL = " +
    JSON.stringify({ version, pages }) +
    ";\n";
  let all = `# The Unbroken manual · ${version}\n\nBuilt by \`source/tools/manual.js\` from \`docs/manual/\` (don't edit this file). The same manual is in the app (the **?** button).\n\n## Contents\n\n`;
  all += pages.map((p) => `- [${p.title}](#${p.id})`).join("\n") + "\n";
  // each page's headings one level down, under its own anchor
  for (const p of pages) all += `\n<a id="${p.id}"></a>\n\n` + headingsDown(p.md);
  // for agents pointed at the app: llms.txt (the convention for a site's guide to language models) at the app's root,
  // and the playbook and the calls as files of their own beside the manual
  const llms = `# Unbroken · ${version}

> Unbroken turns a picture, text, a pattern or a 3D shape into one continuous line and writes the G-code for a
> chocolate printer (the choc mate 2) or an SVG for a pen plotter. An agent can drive it without the screen through
> \`window.unbroken\` in the page. Never send a file to a printer: export it for the person to check.

If you are an AI agent asked to make something with this app, read these first, in this order:

- [Rules and guidelines](manual/RULES.md): the rules every piece follows (never send a file to a printer, the box
  size, words and molecules through their own generators …), in one place
- [The agent playbook](manual/AGENT-PLAYBOOK.md): how to work with a person, from the request to the file (ask
  little, make options, show them as printed, refine, deliver)
- [The agent calls](manual/AGENT.md): every call on \`window.unbroken\` and every setting \`set()\` knows
- [The whole manual](manual/MANUAL.md): every tool on the screen, the reference lists and what's new

In the page: \`await window.unbroken.whenReady()\`, then \`window.unbroken.guide()\` gives these links and
\`window.unbroken.status()\` what's on screen.
`;
  return { js, md: all, problems, pages, llms, rules: rulesWithStarts(), agentFiles: { "RULES.md": rulesWithStarts(), "AGENT-PLAYBOOK.md": read("docs/AGENT-PLAYBOOK.md"), "AGENT.md": read("web-app/AGENT.md").replace(/\(\.\.\/docs\/(AGENT-PLAYBOOK|RULES)\.md\)/g, "($1.md)") } };
}

// every heading one level down (# → ##), leaving code blocks as they are
function headingsDown(md) {
  let fence = false;
  return md
    .split("\n")
    .map((l) => {
      if (/^```/.test(l)) fence = !fence;
      return !fence && /^#+ /.test(l) ? "#" + l : l;
    })
    .join("\n");
}

function check() {
  const b = build(),
    stale = [];
  const files = [["manual/manual.js", b.js], ["manual/MANUAL.md", b.md], ["llms.txt", b.llms], ...Object.entries(b.agentFiles).map(([f, t]) => ["manual/" + f, t])];
  for (const [f, text] of files) {
    const p = path.join(ROOT, "web-app", f);
    if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== text) stale.push(`web-app/${f}`);
  }
  if (read("docs/RULES.md") !== b.rules) stale.push("docs/RULES.md (its Recommendations, from settings.js starts)");
  return { problems: b.problems, stale, pages: b.pages.length };
}

module.exports = { build, check, agentSettings, agentCalls, examples, features, tools };

if (require.main === module) {
  if (process.argv.includes("--check")) {
    const c = check();
    for (const p of c.problems) console.log("  · " + p);
    if (c.stale.length) console.log(`  · out of date: ${c.stale.join(", ")} (run node source/tools/manual.js)`);
    console.log(c.problems.length || c.stale.length ? "The manual needs work." : `The manual is complete and current: ${c.pages} pages.`);
    process.exit(c.problems.length || c.stale.length ? 1 : 0);
  }
  const b = build();
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, "manual.js"), b.js);
  fs.writeFileSync(path.join(OUT, "MANUAL.md"), b.md);
  fs.writeFileSync(path.join(ROOT, "web-app/llms.txt"), b.llms);
  fs.writeFileSync(path.join(ROOT, "docs/RULES.md"), b.rules); // (its Recommendations table, from settings.js starts)
  for (const [f, t] of Object.entries(b.agentFiles)) fs.writeFileSync(path.join(OUT, f), t);
  console.log(`Manual built: ${b.pages.length} pages → web-app/manual/manual.js, MANUAL.md`);
  for (const p of b.problems) console.log("  · " + p);
  if (b.problems.length) process.exitCode = 1;
}
