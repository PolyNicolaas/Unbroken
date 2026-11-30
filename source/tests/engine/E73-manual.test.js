const { check } = require("../lib/check.js");
const manual = require("../../tools/manual.js");
module.exports = {
  id: "E73", title: "The manual is complete and current",
  guards: "the manual (the Help panel, MANUAL.md for agents) going stale: a new setting, call, tool, feature or example with no place in it, a broken link between its pages, or its built files older than the pages and the code",
  why: "Nicolaas (30 November 2026) wants a manual inside the app that is updated with every change, and the same manual for an agent that uses the app without the screen. The words can only be kept true by whoever changes the app; this makes sure nothing new is left out of the manual and that the built copy the app and agents read is never behind its sources (docs/manual/about.md).",
  how: "Runs source/tools/manual.js's check: builds the manual in memory from docs/manual/manual.json, its pages, AGENT.md, the playbook, the code (the settings unbroken.set() knows, the window.unbroken calls, the examples, the features, the rail's tools) and CHANGELOG.md, and compares it with web-app/manual/manual.js and MANUAL.md.",
  pass: "Every set() name and call is in web-app/AGENT.md; every rail tool and every feature is claimed by a page in manual.json, and no page claims a tool the rail doesn't have; every link between pages goes somewhere; both built files match a fresh build (else: node source/tools/manual.js).",
  async run() {
    const c = manual.check();
    return {
      checks: [
        check("things not in the manual, and broken links", c.problems.length, "==", 0),
        check("built files out of date", c.stale.length, "==", 0),
        check("pages", c.pages, ">=", 10),
      ],
      notes: [...c.problems, ...(c.stale.length ? [`out of date: ${c.stale.join(", ")}: run node source/tools/manual.js`] : [])].join("  \n") || `${c.pages} pages, complete and current`,
    };
  },
};
