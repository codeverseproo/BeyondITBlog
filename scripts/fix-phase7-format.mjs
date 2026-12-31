// Phase 7 article-format fixer (fence-aware, idempotent).
// NARROW rules only — a broad bold regex mangled legitimate spans
// (e.g. `**The Solution**: **Backpressure**` lost its space). Rules:
// 1. Opening bold with a space at line start: `** text**` -> `**text**`
//    (also after a blockquote `> `). This is the literal-asterisks bug:
//    the Guardrail tagline rendered as "** U nderstand...".
// 2. Closing bold with a space at line end: `**text **` -> `**text**`.
// 3. In-article meta tables (Author / Read Time / Published / Series):
//    the same meta already lives in the byline — remove the table block
//    and its trailing `---` separator.
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(process.cwd(), 'content/blogs');
const log = { boldFixed: 0, metaTablesRemoved: 0, files: {} };

function fixBold(line) {
  let out = line;
  out = out.replace(/^(\s*(?:>\s*)?)\*\* +/, '$1**');
  if (out.includes('**')) out = out.replace(/ +\*\*(\s*)$/, '**$1');
  return out;
}

for (const dir of await readdir(root)) {
  const file = path.join(root, dir, 'index.mdx');
  let text;
  try { text = await readFile(file, 'utf8'); } catch { continue; }
  const lines = text.split('\n');
  let inFence = false;
  let changed = false;
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*```/.test(line)) inFence = !inFence;
    // Meta table: a centred div whose first table row is the Author header.
    if (!inFence && line.trim() === '<div align="center">' &&
        lines[i + 2]?.includes('| **Author** |')) {
      let j = i;
      while (j < lines.length && lines[j].trim() !== '</div>') j++;
      j++; // past </div>
      while (j < lines.length && lines[j].trim() === '') j++;
      if (lines[j]?.trim() === '---') j++;
      i = j - 1;
      log.metaTablesRemoved++;
      changed = true;
      continue;
    }
    if (!inFence) {
      const fixed = fixBold(line);
      if (fixed !== line) { log.boldFixed++; changed = true; }
      out.push(fixed);
    } else {
      out.push(line);
    }
  }
  if (changed) {
    await writeFile(file, out.join('\n'));
    log.files[dir] = true;
  }
}

await writeFile(
  path.resolve(process.cwd(), 'scripts/fix-phase7-format-log.json'),
  JSON.stringify(log, null, 2) + '\n'
);
console.log(JSON.stringify(log, null, 2));
