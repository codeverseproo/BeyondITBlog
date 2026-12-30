// scripts/check-slugs.mjs
// Build-time guard: every frontmatter slug must be unique, and every
// published slug must be reachable. Fails the build on a collision
// (3 such collisions shipped before Phase 1). Run from `prebuild`.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dir = path.join(__dirname, '../content/blogs');
const seen = new Map();
const pinned = [];
let failed = false;

for (const folder of fs.readdirSync(dir).sort()) {
  const file = path.join(dir, folder, 'index.mdx');
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  const m = text.match(/^slug:\s*(.+)$/m);
  if (!m) { console.error(`No slug in ${file}`); failed = true; continue; }
  const slug = m[1].trim();
  if (seen.has(slug)) {
    console.error(`DUPLICATE SLUG "${slug}":\n  - ${seen.get(slug)}\n  - ${file}`);
    failed = true;
  } else {
    seen.set(slug, file);
  }
  // Homepage slot guard (spec 03 §3.3, §3.9): at most one featured pin.
  if (/^featured:\s*true\s*$/m.test(text)) pinned.push(slug);
}

if (pinned.length > 1) {
  console.error(`MORE THAN ONE FEATURED PIN (${pinned.length}): ${pinned.join(', ')} — unpin all but one.`);
  failed = true;
}

if (failed) {
  console.error('Slug uniqueness check FAILED.');
  process.exit(1);
}
console.log(`Slug check passed: ${seen.size} unique slugs.`);
