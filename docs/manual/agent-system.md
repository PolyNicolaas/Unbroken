# The agent system

How an AI agent uses Unbroken to take someone's picture to a file that prints, without the app's screen, and how
that grows into a storefront. Planned 30 November 2026. **Status: a plan.** The app's side (the calls in
[Driving Unbroken as an agent](agent-calls.md)) is built and tested; the parts below are not built yet. The
storefront comes later. This page is the plan to build from, and it changes as each part is built.

**Decided 20 December 2026:** the app stays on GitHub Pages for now. The runner (Step 1) and everything after it wait
until the app is hosted on our own hardware; then the runner drives the published site. Where an agent's files go
is still to decide. Until then an agent uses the app through `window.unbroken` in a browser, as in the trials.

## The parts

```
 person ── chat ──▶  the agent (Claude)               instructions: the playbook
                         │  tool calls                 reference: this manual (MANUAL.md)
                         ▼
                     the runner (an MCP server)        one session = one page, one folder
                         │  window.unbroken.*
                         ▼
                     Unbroken (the web app, headless)  the same code a person uses
                         │
                         ▼
                     files: options sheets, designs, G-code ──▶ review queue ──▶ Nicolaas prints
```

1. **Unbroken**: the app as it is. `window.unbroken` drives it the way a person does and answers with plain data
   (since v159). Nothing here is a second copy of the app.
2. **The runner**: a small program that opens Unbroken in a headless browser and offers its calls as **tools** to
   an agent, through MCP (the Model Context Protocol: the standard way to give Claude and other agents tools).
3. **The agent**: Claude, with the runner's tools, the playbook ([How an agent works with a
   person](agent-playbook.md)) as its instructions, and this manual as its reference.
4. **Later, the storefront**: a website where a customer chats with the agent, picks an option and orders it. Every
   file still waits for Nicolaas to check and print it.

"Without the GUI" means the agent never clicks or reads the screen: it calls tools and gets data and pictures back.
Underneath, the runner still runs the real page in a browser no one sees.

## Why a headless browser first

The engine already runs in Node, but the app's logic around it (the pipeline, the layers, the export) still reads
its settings straight from the page's controls (DESIGN.md, "Logic reads the page directly"). A browser-free core
would mean doing that step first and keeping a second path in step with the page. Running the page itself instead:

- the agent gets exactly what a person gets, every feature included, the day it ships;
- nothing can drift between the screen and the agent;
- the test suite already drives the app this way (Playwright and headless Chromium), so the know-how and the pieces
  exist.

The cost is a browser per session (a few hundred MB of memory and a second or two to start). That's fine for one
person and for a small shop. The browser-free core is the last step, when volume makes it worth it.

## Step 1 · The runner

A new folder, `agent/`, in the repo:

| File | Does |
|---|---|
| `agent/runner.js` | Starts Chromium (Playwright), serves `web-app/` (or opens the published site), one page per session; waits on `whenReady()` after every call; keeps the session's files in a folder |
| `agent/mcp-server.js` | The MCP server: the tools below, over stdio (local) or HTTP (hosted) |
| `agent/tools.js` | Each tool's name, description and input, **built from the manual's Reference** so a renamed setting can't leave the agent behind |
| `agent/README.md` | How to run it and attach it to Claude |

**The tools**, each a thin wrapper round one call:

| Tool | Uses | Gives back |
|---|---|---|
| `open_picture` | `open(url)`, or the file chooser for an upload | `status()` |
| `open_example` | `?example=` | `status()` |
| `make` | `make(what)`: a vase, a morph, a relief, back to 2D or 2.5D | `status()` |
| `parts` | `parts({ widthMM })` | the picture's bands and groups, sizes and stroke widths in mm |
| `select` | `select(box)` | `status()` |
| `set` | `set({ … })`, every name in the [Reference](reference.md) | `status()`, or the name it refused |
| `optimize` | `optimize({ keep })` | what changed |
| `snapshot` | `snapshot({ pxPerMM })` | a picture the agent can look at, at a known scale |
| `save_option` / `load_option` | `save()` / `load(design)` | the option's name and numbers |
| `compare` | several options' snapshots at one scale, laid out on one sheet | the sheet as a picture, with each option's size, terms, error, connectors and warnings |
| `export` | `export(kind, { download: false })` | the file, saved to the session folder and the queue |
| `status` | `status()` | what's on screen |
| `read_manual` | `web-app/manual/MANUAL.md` | a page of this manual |

**Rules the runner keeps**, whatever the agent asks (the rules for what's made are in [Rules and guidelines](rules.md),
the one place for them):
- no tool sends anything to a printer (decided 17 October 2026); export only, into the review queue;
- a time limit on every call, and a cap on calls and options per session;
- pictures only from `https://` links or an upload, and a size limit;
- each session its own page and folder; nothing carries over between customers.

**Done when** a script, with no screen, takes the trial logos (Polimeks, +Jakarta, the Gateway City Big Band logo) and a few
examples to options sheets and G-code, and the files match what the same settings give by hand.

## Step 2 · The agent, for Nicolaas

No hosting yet: attach the runner to Claude (Claude Code, or the Claude desktop app) as a local MCP server, and give
it the playbook. Ask it in plain words: "40 mm wide, 12 copies, cake topper". Then:

- run it on real orders and keep each run as a challenge (`source/challenges/`), so a new version of the app can be
  checked against the last;
- print what it makes, and put what the prints teach into the playbook (the size rules for lettering are still from
  screen previews);
- when it reliably gets there, write the agent's instructions as one prompt file in `agent/`, built from the
  playbook, for the hosted agent to use.

## Step 3 · Hosted

A small server that can run Chromium (a container on Fly.io, Render, Railway or a VPS; not GitHub Pages, which only
serves files):

- the runner over HTTP, and the agent loop itself (the Claude API with tool use, or the Claude Agent SDK), behind a
  simple web API: start a session, send a message, get the reply with its pictures, list the files;
- storage for each session's pictures, options, designs and G-code (the plan for accounts and data is in
  `docs/DATA-PLAN.md`);
- a **review queue**: every exported file waits for Nicolaas's check;
- limits: on tokens and tool calls per session (the agent's cost), on sessions at once (the browsers' memory).

## Step 4 · The storefront (later)

A website: upload a picture or describe the piece, chat with the agent, see the options side by side, refine in
plain words, pick one, choose the chocolate and the number, pay (Stripe Checkout, for example), and follow the
order. Orders land in the review queue; Nicolaas checks, prints and ships. To decide before it opens: prices; how
many rounds of changes are included; a box the customer ticks saying they may use the picture (logos are often
someone else's); ingredients and allergen information; shipping chocolate in warm weather.

## Last · The browser-free core

When the browser costs too much: DESIGN.md's step 4 (read the controls once into a plain options object) lets the
pipeline, layers and export run from plain data in Node. Then a command line (`unbroken trace logo.svg --width 90
--gcode`) and the runner can swap the browser for it behind the same tools: the agent doesn't notice.

## What the app needs for this

From the playbook's list, biggest first:
1. ~~**Variations side by side**~~: done in v207: `unbroken.save()` and `unbroken.load(design)` (the design file as
   data), so the runner can keep options and switch between them; the comparison sheet is then the runner's.
2. **Small parts against the needle**: the picture's smallest letter height and stroke width at the chosen size, in
   the ready list and `status()` ("tagline 4 mm tall: too small for the 0.84 mm needle").
3. **A starting size for lettering**: start a picture with text where its strokes are wide enough.
4. ~~**3D through the calls**~~: done in v207 for vases and morphs: `make("vase")` and the vase's and morph's settings
   by name, `status().shape`, and a 3D `snapshot()`. Still to do: a relief's own settings (its rows and the inset).

Each comes with its test, like every other call (A69 checks the calls).

## How the agent stays in step with the app

- **One manual.** The agent reads the same manual as the Help panel: `web-app/manual/MANUAL.md`, published with the
  site at `manual/MANUAL.md`.
- **The build checks it.** Test E73 fails when a setting `set()` knows, a call, a tool, a feature or an example
  isn't in the manual, or when the manual's built files are older than its sources.
- **The calls are a contract.** The ids and calls in [Driving Unbroken as an agent](agent-calls.md) are kept stable;
  a change is a breaking change, listed in CHANGELOG.md. The runner reads `status().version` and says when it's
  running against a version it hasn't been checked with.

## Decisions to make

- Where to host, and the budget per design (the model, and how many rounds).
- Whether the agent may export without a red line cleared (today it may only with `anyway`).
- What a customer sees of the numbers (terms, error) or only the pictures and plain words.
