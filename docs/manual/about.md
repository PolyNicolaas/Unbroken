# Keeping this manual

The manual is written in markdown in `docs/manual/`, and built into the app. Three readers use the same text: a
person in the app's Help panel (the **?** at the top right), anyone reading it on GitHub, and an agent
(`web-app/manual/MANUAL.md`).

## How it's made

- `docs/manual/manual.json` lists the pages in order: each page's id, its file and the rail tools it explains (the
  Help panel opens at the page for the tool you have open). Two pages come from elsewhere and aren't copied:
  [Driving Unbroken as an agent](agent-calls.md) is `web-app/AGENT.md`, and [How an agent works with a
  person](agent-playbook.md) is `docs/AGENT-PLAYBOOK.md`.
- Two pages are written by the build from the code, never by hand: the [Reference](reference.md) (the settings
  `set()` knows, the calls, the examples, the features and the rail tools) and [What's new](whats-new.md) (the latest
  entries of CHANGELOG.md).
- `node source/tools/manual.js` builds `web-app/manual/manual.js` (what the Help panel reads),
  `web-app/manual/MANUAL.md` (the whole manual in one file), copies of the playbook and the calls
  (`web-app/manual/AGENT-PLAYBOOK.md`, `AGENT.md`), and `web-app/llms.txt`, where an agent pointed at the app starts. `node web-app/build.js` builds it too, before the tests.

## How it stays current

Test **E73** fails, and so the build stops, when:
- a setting `unbroken.set()` knows, or a `window.unbroken` call, isn't in `web-app/AGENT.md`;
- a tool on the rail (the core's or a feature's) isn't claimed by a page in `manual.json`;
- a feature in `settings.js` isn't claimed by a page;
- a link between pages points to a page that doesn't exist;
- the built files are older than the pages, the code they're generated from, or CHANGELOG.md (run
  `node source/tools/manual.js`).

A test can't tell whether the words are still true. So with every change: add the CHANGELOG entry (What's new
picks it up), and change the page that explains what changed, in the same commit. A new tool, setting, feature or
example fails E73 until it has its place in the manual.

## How it's written

Plain words, short sentences, the names on the screen in **bold**, settings in mm. Say what a setting does and when
to change it, not how it's built. Leave decisions and their history to PLAN.md and CHANGELOG.md.
