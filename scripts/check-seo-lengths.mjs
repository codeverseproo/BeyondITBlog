// scripts/check-seo-lengths.mjs — build-time SEO length guard (Phase 3).
// Reads .velite/generated/blogs.json (published posts only) and FAILS the
// build if any rendered SERP title (title + " | BeyondIT") exceeds 60
// chars or any meta description exceeds 160 chars. Warns (does not fail)
// on descriptions under 140 chars and on a missing / out-of-range
// `inShort` (the 40-60-word "In short" answer block, which is a separate
// frontmatter field from `description` — one string cannot be both a
// 140-160-char meta description and a 40-60-word answer).
// Run AFTER `velite` in `prebuild`, alongside check-slugs.mjs.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const blogs = JSON.parse(
  fs.readFileSync(path.join(__dirname, '../.velite/generated/blogs.json'), 'utf8'),
);
const published = blogs.filter((post) => post.isPublished !== false);

const errors = [];
const warnings = [];
for (const post of published) {
  const serpLen = `${post.title} | BeyondIT`.length;
  if (serpLen > 60) {
    errors.push(`${post.slug}: SERP title ${serpLen} chars — "${post.title} | BeyondIT"`);
  }
  const descLen = (post.description || '').length;
  if (descLen > 160) errors.push(`${post.slug}: description ${descLen} chars (>160)`);
  if (descLen < 140) warnings.push(`${post.slug}: description ${descLen} chars (<140, thin)`);
  if (!post.inShort) {
    warnings.push(`${post.slug}: no inShort — "In short" block falls back to description`);
  } else {
    const words = post.inShort.trim().split(/\s+/).length;
    if (words < 40 || words > 60) {
      warnings.push(`${post.slug}: inShort is ${words} words (target 40-60)`);
    }
  }
}

for (const warning of warnings) console.warn(`[seo-lengths] WARN ${warning}`);
if (errors.length > 0) {
  console.error(`[seo-lengths] FAIL ${errors.length} error(s):`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}
console.log(
  `[seo-lengths] PASS ${published.length} published posts: all SERP titles ≤60 chars, all descriptions ≤160 chars (${warnings.length} warning(s)).`,
);
