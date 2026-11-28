const { chromium } = require("/home/claude/Unbroken/source/tests/node_modules/playwright");
(async () => { const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" }); const p = await b.newPage({ viewport: { width: 1300, height: 600 } });
  await p.goto("file://" + process.argv[2]); await p.screenshot({ path: process.argv[3], fullPage: true }); await b.close(); })();
