// Wraps comments to 120 characters, which the formatter (prettier, .prettierrc.json) leaves alone: a long // comment
// line is split at a word, a long trailing comment moves onto its own line(s) above its code, and long lines of a
// /* */ block are split. Code and strings are never touched.
// What's left over from a split // line goes onto the next line when that one carries on the same comment, so no word
// is left on a line of its own; and a word or two left that way by an earlier run (a short line between a full one
// and the rest of its comment) is joined back into the line after it.
//   node source/tools/wrap-comments.js file.js …
const fs = require("fs"), MAX = 120;

// where a // comment starts on a line, outside strings (−1: none). Tracks quotes and backticks on the line only.
function commentAt(line, inTemplate) {
  let q = inTemplate ? "`" : null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'" || c === "`") { q = c; continue; }
    if (c === "/" && line[i + 1] === "/" && (i === 0 || /\s/.test(line[i - 1]))) return i;
    if (c === "/" && line[i + 1] === "*") return -1;
  }
  return -1;
}
// does the line leave a template string open? (counts unescaped backticks outside other quotes)
function opensTemplate(line, inTemplate) {
  let q = inTemplate ? "`" : null;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === "\\") i++; else if (c === q) q = null; continue; }
    if (c === "/" && line[i + 1] === "/") break;
    if (c === '"' || c === "'" || c === "`") q = c;
  }
  return q === "`";
}
// split text into lines no longer than width (words kept whole; a single long word stays on its own line)
function fill(text, width) {
  const out = []; let cur = "";
  for (const w of text.split(/\s+/).filter(Boolean)) {
    if (cur && cur.length + 1 + w.length > width) { out.push(cur); cur = w; } else cur = cur ? cur + " " + w : w;
  }
  if (cur) out.push(cur);
  return out;
}

// a // comment line of its own at indent ind that carries on the comment above (not a list item, a heading or an
// indented example): its text, else null
const COMMENT = /^(\s*)\/\/ (\S.*)$/;
function carriesOn(line, ind) {
  const m = line !== undefined && line.match(COMMENT);
  return m && m[1] === ind && !/^([-*•]|\d+[.)]\s|[A-Z][\w ]{0,20}:\s)/.test(m[2]) ? m[2] : null;
}

for (const file of process.argv.slice(2)) {
  const src = fs.readFileSync(file, "utf8").split("\n"), out = [];
  let inTemplate = false, inBlock = false, changed = 0;
  for (let i = 0; i < src.length; i++) {
    const line = src[i];
    if (inBlock || (!inTemplate && /^\s*\/\*/.test(line))) {          // a /* */ block: wrap its long lines, keeping their indent
      const ends = line.includes("*/");
      if (line.length > MAX && !ends && !/^\s*\/\*/.test(line)) {
        const ind = line.match(/^\s*/)[0];
        for (const l of fill(line.trim(), MAX - ind.length)) out.push(ind + l);
        changed++;
      } else out.push(line);
      inBlock = !ends; continue;
    }
    const own = !inTemplate && line.match(COMMENT), ind = line.match(/^\s*/)[0];
    // a word or two left on its own by an earlier split, with the rest of its comment after it: joined into that line
    if (own && own[2].split(" ").length <= 2 && !/:$/.test(own[2]) && out.length && COMMENT.test(out[out.length - 1]) &&
        out[out.length - 1].match(/^\s*/)[0] === ind && out[out.length - 1].length >= MAX - 20 && carriesOn(src[i + 1], ind) !== null) {
      src[i + 1] = `${ind}// ${own[2]} ${carriesOn(src[i + 1], ind)}`;
      changed++; continue;
    }
    const at = line.length > MAX ? commentAt(line, inTemplate) : -1;
    if (at >= 0) {
      const code = line.slice(0, at).replace(/\s+$/, ""), text = line.slice(at + 2).trim();
      const lines = fill(text, MAX - ind.length - 3), next = code.trim() ? null : carriesOn(src[i + 1], ind);
      // (a comment line of its own: what doesn't fit goes on with the next line when that carries on the comment)
      if (next !== null && lines.length > 1 && !/:$/.test(text)) src[i + 1] = `${ind}// ${lines.pop()} ${next}`;
      for (const l of lines) out.push(`${ind}// ${l}`);
      if (code.trim()) out.push(code);
      changed++;
    } else out.push(line);
    inTemplate = opensTemplate(line, inTemplate);
  }
  if (changed) fs.writeFileSync(file, out.join("\n"));
  console.log(`${file}: ${changed} wrapped`);
}
