// Unbroken · web app · help.js
// The manual in the app (Nicolaas, 30 November 2026: "a manual to use the app that gets updated every time we make
// changes and can be accessed from the app"). The ? at the top right (or the ? key) opens it beside the picture, at the
// page for the tool that's open (docs/manual/manual.json says which page explains which tool), else where you left
// it. The pages are written in docs/manual/ and built into manual/manual.js by source/tools/manual.js; this file only
// loads and shows them, and searches them. ?help=<page> in the address opens it at that page.
// Plain script (not a module) so the app also works opened straight from disk; files share top-level names and load in
// the order listed in index.html.
"use strict";

let helpPages = null, // the manual's pages, once loaded: [{ id, title, tools, md }]
  helpAt = "start", // the page showing (or last shown)
  helpLoading = null;

// ---------- loading the pages (a script, so it loads from disk too) ----------
function helpLoad() {
  if (helpPages) return Promise.resolve(helpPages);
  if (helpLoading) return helpLoading;
  helpLoading = new Promise((res, rej) => {
    const s = document.createElement("script"),
      v = ($("appVersion") && $("appVersion").textContent.trim()) || "dev";
    s.src = "manual/manual.js" + (v !== "dev" ? "?v=" + encodeURIComponent(v) : "");
    s.onload = () => {
      helpPages = (window.UNB_MANUAL && window.UNB_MANUAL.pages) || [];
      res(helpPages);
    };
    s.onerror = () => {
      helpLoading = null;
      rej(new Error("The manual didn't load (manual/manual.js)"));
    };
    document.head.append(s);
  });
  return helpLoading;
}

// ---------- markdown, the little the manual uses ----------
const helpEsc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const helpSlug = (s) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
// inline: `code`, **bold**, *italic*, [text](link), on text that is already escaped
function helpInline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (m, c) => `\u0000${codes.push(c) - 1}\u0000`);
  s = s
    .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>")
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, href) =>
      /^#/.test(href)
        ? `<a href="${href}" data-page="${href.slice(1)}">${t}</a>`
        : `<a href="${href}" target="_blank" rel="noopener">${t}</a>`
    );
  return s.replace(/\u0000(\d+)\u0000/g, (m, i) => `<code>${codes[i]}</code>`);
}
function helpHTML(md) {
  const lines = md.split("\n"),
    out = [];
  let i = 0;
  const isTable = (l) => /^\s*\|/.test(l),
    isList = (l) => /^(\s*)([-*]|\d+\.) /.test(l);
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const code = [];
      for (i++; i < lines.length && !/^```/.test(lines[i]); i++) code.push(lines[i]);
      i++;
      out.push(`<pre><code>${helpEsc(code.join("\n"))}</code></pre>`);
    } else if (/^#{1,4} /.test(l)) {
      const n = l.match(/^#+/)[0].length,
        t = helpInline(helpEsc(l.slice(n + 1)));
      out.push(`<h${n} id="help-${helpSlug(t)}">${t}</h${n}>`);
      i++;
    } else if (isTable(l)) {
      const rows = [];
      for (; i < lines.length && isTable(lines[i]); i++) rows.push(lines[i]);
      const cells = (r) =>
        r
          .trim()
          .replace(/^\||\|$/g, "")
          .split(/(?<!\\)\|/)
          .map((c) => helpInline(helpEsc(c.trim().replace(/\\\|/g, "|"))));
      const body = rows.filter((r, k) => k !== 1 || !/^[\s|:-]+$/.test(r));
      out.push(
        '<div class="manual-table"><table><thead><tr>' +
          cells(body[0])
            .map((c) => `<th>${c}</th>`)
            .join("") +
          "</tr></thead><tbody>" +
          body
            .slice(1)
            .map(
              (r) =>
                "<tr>" +
                cells(r)
                  .map((c) => `<td>${c}</td>`)
                  .join("") +
                "</tr>"
            )
            .join("") +
          "</tbody></table></div>"
      );
    } else if (isList(l)) {
      // the items first (an item may run over several lines), then nested by indent: a deeper item opens a list
      // inside the last item
      const items = [];
      for (; i < lines.length && (isList(lines[i]) || (/^\s{2,}\S/.test(lines[i]) && items.length)); i++) {
        const m = lines[i].match(/^(\s*)([-*]|\d+\.) (.*)$/);
        if (m) items.push({ depth: m[1].length, tag: /\d/.test(m[2]) ? "ol" : "ul", text: m[3] });
        else items[items.length - 1].text += " " + lines[i].trim();
      }
      const stack = [];
      let html = "";
      for (const it of items) {
        while (stack.length && it.depth < stack[stack.length - 1].depth) html += `</li></${stack.pop().tag}>`;
        if (!stack.length || it.depth > stack[stack.length - 1].depth) {
          stack.push(it);
          html += `<${it.tag}><li>`;
        } else html += "</li><li>";
        html += helpInline(helpEsc(it.text));
      }
      while (stack.length) html += `</li></${stack.pop().tag}>`;
      out.push(html);
    } else if (/^<a id="[\w-]+"><\/a>$/.test(l.trim()) || !l.trim()) i++;
    else {
      const p = [];
      for (
        ;
        i < lines.length &&
        lines[i].trim() &&
        !/^(```|#{1,4} )/.test(lines[i]) &&
        !isTable(lines[i]) &&
        !isList(lines[i]);
        i++
      )
        p.push(lines[i].trim());
      out.push(`<p>${helpInline(helpEsc(p.join(" ")))}</p>`);
    }
  }
  return out.join("\n");
}

// ---------- the panel ----------
const helpBox = document.createElement("aside");
helpBox.className = "manual";
helpBox.id = "helpBox";
helpBox.hidden = true;
helpBox.setAttribute("aria-label", "The manual");
helpBox.innerHTML = `
  <div class="manual-head">
    <h2>Manual <span class="hint" id="helpVer"></span></h2>
    <input type="search" id="helpFind" placeholder="Search the manual" aria-label="Search the manual" autocomplete="off" spellcheck="false">
    <button type="button" class="map-x" id="helpClose" aria-label="Close the manual" title="Close (Esc)"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
  </div>
  <div class="manual-body">
    <nav class="manual-nav" id="helpNav" aria-label="Pages"></nav>
    <article class="manual-page" id="helpPage" tabindex="-1"></article>
  </div>`;
document.body.append(helpBox);

// the page that explains the tool open now (none open: null; map.js keeps which tool's panel is open)
function helpPageForTool() {
  const t = mapOpenId && !mapShut ? mapOpenId : null;
  if (!t || !helpPages) return null;
  const p = helpPages.find((p) => p.tools.includes(t));
  return p ? p.id : null;
}
function helpNav(find) {
  const q = (find || "").trim().toLowerCase();
  const hits = (p) => (q ? p.md.toLowerCase().split(q).length - 1 : 0);
  $("helpNav").innerHTML =
    helpPages
      .map((p) => ({ p, n: hits(p) }))
      .filter((x) => !q || x.n)
      .map(
        ({ p, n }) =>
          `<button type="button" data-page="${p.id}" class="${p.id === helpAt ? "on" : ""}">${helpEsc(p.title)}${q ? ` <small>${n}</small>` : ""}</button>`
      )
      .join("") || `<p class="hint">Nothing found for “${helpEsc(q)}”.</p>`;
}
function helpShow(id) {
  const p = helpPages.find((p) => p.id === id) || helpPages[0];
  if (!p) return;
  helpAt = p.id;
  const page = $("helpPage");
  page.innerHTML = helpHTML(p.md);
  // a search word marked in the page, and the first one brought into view
  const q = $("helpFind").value.trim();
  if (q.length > 1) {
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT),
      found = [],
      low = q.toLowerCase();
    for (let n; (n = walker.nextNode());) if (n.nodeValue.toLowerCase().includes(low)) found.push(n);
    for (const n of found) {
      const f = document.createDocumentFragment();
      let s = n.nodeValue,
        k;
      while ((k = s.toLowerCase().indexOf(low)) >= 0) {
        f.append(s.slice(0, k));
        const m = document.createElement("mark");
        m.textContent = s.slice(k, k + q.length);
        f.append(m);
        s = s.slice(k + q.length);
      }
      f.append(s);
      n.replaceWith(f);
    }
  }
  page.scrollTop = 0;
  const first = page.querySelector("mark");
  if (first) first.scrollIntoView({ block: "center", inline: "nearest" });
  helpNav($("helpFind").value);
}
async function helpOpen(id) {
  helpBox.hidden = false;
  document.body.dataset.help = "1";
  $("helpBtn").setAttribute("aria-expanded", "true");
  $("helpPage").innerHTML = '<p class="hint">Loading the manual…</p>';
  try {
    await helpLoad();
  } catch (e) {
    $("helpPage").innerHTML = `<p class="warn">${helpEsc(e.message)}.</p>`;
    return;
  }
  $("helpVer").textContent = (window.UNB_MANUAL && window.UNB_MANUAL.version) || "";
  helpShow(id || helpPageForTool() || helpAt);
  $("helpPage").focus({ preventScroll: true });
}
function helpClose() {
  helpBox.hidden = true;
  delete document.body.dataset.help;
  $("helpBtn").setAttribute("aria-expanded", "false");
}
const helpIsOpen = () => !helpBox.hidden;

$("helpBtn").addEventListener("click", () => (helpIsOpen() ? helpClose() : helpOpen()));
$("helpClose").addEventListener("click", helpClose);
helpBox.addEventListener("click", (e) => {
  const a = e.target.closest("[data-page]");
  if (!a) return;
  e.preventDefault();
  helpShow(a.dataset.page);
});
$("helpFind").addEventListener("input", () => {
  if (!helpPages) return;
  helpNav($("helpFind").value);
  // the open page follows the search when it has no match and another page has
  const q = $("helpFind").value.trim().toLowerCase(),
    cur = helpPages.find((p) => p.id === helpAt);
  // (the written pages before the generated lists, which name everything)
  const count = (p) => (p.md.toLowerCase().split(q).length - 1) / (/^(reference|whats-new)$/.test(p.id) ? 10 : 1),
    best = q && !(cur && count(cur)) && [...helpPages].sort((a, b) => count(b) - count(a)).find((p) => count(p));
  helpShow(best ? best.id : helpAt);
});
// Esc closes the manual first (before the app's own Esc closes a panel); ? opens it when not typing
document.addEventListener(
  "keydown",
  (e) => {
    if (e.key === "Escape" && helpIsOpen()) {
      e.stopPropagation();
      e.preventDefault();
      if ($("helpFind").value && document.activeElement === $("helpFind")) {
        $("helpFind").value = "";
        $("helpFind").dispatchEvent(new Event("input"));
      } else helpClose();
      return;
    }
    const typing =
      /^(input|textarea|select)$/i.test((e.target && e.target.tagName) || "") ||
      (e.target && e.target.isContentEditable);
    if (e.key === "?" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      helpIsOpen() ? helpClose() : helpOpen();
    }
  },
  true
);
// ?help=<page> in the address
{
  const q = new URLSearchParams(location.search).get("help");
  if (q !== null) helpOpen(q || "start");
}
