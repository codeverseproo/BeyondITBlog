// Image guards — Phase 13 (IMAGE-BACKEND-PLAN.md §3.5).
// Fails the build (exit 1) on any of:
//   1. A published post whose banner has no manifest entry (or an
//      entry without width/height/blur/variants) — rendering must
//      never silently fall back to runtime optimisation in prod.
//   2. A remote image URL in any MDX file (markdown images and JSX
//      src=). Images live in the repo; the only remote hosts that may
//      appear in a post are non-image embeds (e.g. <script src> demo
//      tags), which this check does not flag.
//   3. A registry original larger than 500 KB or wider than 2000px.
//   4. public/blogs/ tracked in git (Velite regenerates it at build;
//      the duplicates must not be committed).
//   5. More than one `priority` image prop in a single source file
//      (exactly one priority image per page), or any `loading="eager"`
//      in src/ (priority is the only eager mechanism).
//   6. A `media:<id>` ref in any published post with no complete
//      manifest entry — without one the in-body image renders nothing
//      (OptimizedImage returns null), so a missing entry must fail
//      the build, not ship a silent hole in the article.
// Run from `prebuild` (after build-images.mjs). Pure helpers are
// exported for unit tests.
import { execSync } from 'node:child_process';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const MAX_ORIGINAL_BYTES = 500 * 1024;
const MAX_ORIGINAL_WIDTH = 2000;
const IMAGE_HOSTS = ['ucarecdn.com', 'ucarecd.net', 'static2.feelgoodcontacts.net'];
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)(\?|#|$)/i;

/** Remote image URLs in one MDX source text (markdown + JSX src=). */
export function findRemoteImageUrls(text) {
  const urls = new Set();
  const isImage = (url) => {
    let host;
    try {
      host = new URL(url).hostname;
    } catch {
      return false;
    }
    if (IMAGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return true;
    return IMAGE_EXT.test(url);
  };
  for (const m of text.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)) {
    if (isImage(m[1])) urls.add(m[1]);
  }
  for (const m of text.matchAll(/src="(https?:\/\/[^"]+)"/g)) {
    if (isImage(m[1])) urls.add(m[1]);
  }
  return [...urls];
}

function stripComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n');
}

/** Count JSX `priority` props in source (comments stripped). */
export function countPriorityProps(source) {
  const clean = stripComments(source);
  return (clean.match(/(?:^|[\s{(])priority(?=[\s/>}])/gm) || []).length;
}

export function parseFrontmatter(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---/);
  if (!m) return {};
  const out = {};
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

async function listFiles(dir, exts) {
  const out = [];
  async function walk(d) {
    let entries;
    try {
      entries = await readdir(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) await walk(p);
      else if (exts.some((ext) => e.name.endsWith(ext))) out.push(p);
    }
  }
  await walk(dir);
  return out;
}

/** `media:<id>` refs in one MDX source text (in-body images). */
export function findMediaRefs(text) {
  return [...new Set([...text.matchAll(/media:([0-9a-f]{12})\b/g)].map((m) => m[1]))];
}

export async function runChecks() {
  const failures = [];
  const registry = JSON.parse(await readFile(path.join(ROOT, 'content/media.json'), 'utf8'));
  let manifest;
  try {
    manifest = JSON.parse(await readFile(path.join(ROOT, 'src/lib/media-manifest.json'), 'utf8'));
  } catch {
    failures.push('manifest missing: src/lib/media-manifest.json — run `node scripts/build-images.mjs` (prebuild)');
    return failures;
  }

  // 1. Every published post has a complete manifest entry for its banner.
  const mdxFiles = await listFiles(path.join(ROOT, 'content/blogs'), ['.mdx']);
  const published = [];
  for (const file of mdxFiles) {
    const text = await readFile(file, 'utf8');
    const fm = parseFrontmatter(text);
    if (!fm.slug) {
      failures.push(`${path.relative(ROOT, file)}: no slug in frontmatter`);
      continue;
    }
    if (fm.isPublished === 'false') continue;
    published.push(fm.slug);
    const entry = manifest.bySlug?.[fm.slug] ? manifest.byId?.[manifest.bySlug[fm.slug]] : null;
    if (!entry) {
      failures.push(`post ${fm.slug}: banner has no manifest entry (run build-images.mjs)`);
      continue;
    }
    if (!entry.width || !entry.height || !entry.blur) {
      failures.push(`post ${fm.slug}: manifest entry ${entry.id} missing width/height/blur`);
    }
    if (!entry.variants?.avif || !entry.variants?.webp || Object.keys(entry.variants.webp).length === 0) {
      failures.push(`post ${fm.slug}: manifest entry ${entry.id} missing AVIF/WebP variants`);
    }
  }

  // 6. Every `media:<id>` ref in a published post resolves to a
  // complete manifest entry — the in-body images.
  for (const file of mdxFiles) {
    const text = await readFile(file, 'utf8');
    const fm = parseFrontmatter(text);
    if (!fm.slug || fm.isPublished === 'false') continue;
    for (const id of findMediaRefs(text)) {
      const entry = manifest.byId?.[id];
      if (!entry) {
        failures.push(`${fm.slug}: in-body image media:${id} has no manifest entry (run build-images.mjs)`);
        continue;
      }
      if (!entry.width || !entry.height || !entry.blur) {
        failures.push(`${fm.slug}: manifest entry ${id} missing width/height/blur`);
      }
      if (!entry.variants?.avif || !entry.variants?.webp || Object.keys(entry.variants.webp).length === 0) {
        failures.push(`${fm.slug}: manifest entry ${id} missing AVIF/WebP variants`);
      }
    }
  }

  // 2. No remote image URLs in any MDX file.
  for (const file of mdxFiles) {
    const text = await readFile(file, 'utf8');
    for (const url of findRemoteImageUrls(text)) {
      failures.push(`${path.relative(ROOT, file)}: remote image URL ${url} — localise it (scripts/localise-remote-images.mjs)`);
    }
  }

  // 3. No oversized originals.
  for (const item of registry.items || []) {
    if (item.bytes > MAX_ORIGINAL_BYTES) {
      failures.push(`registry ${item.id} (${item.file}): original ${item.bytes} bytes exceeds ${MAX_ORIGINAL_BYTES} (max 500 KB)`);
    }
    if (item.width && item.width > MAX_ORIGINAL_WIDTH) {
      failures.push(`registry ${item.id} (${item.file}): original width ${item.width}px exceeds ${MAX_ORIGINAL_WIDTH}px`);
    }
  }

  // 4. public/blogs/ must not be tracked in git (Velite regenerates it).
  try {
    const tracked = execSync('git ls-files public/blogs', { cwd: ROOT, encoding: 'utf8' }).trim();
    if (tracked) failures.push(`public/blogs/ is tracked in git (${tracked.split('\n').length} files) — git rm -r --cached public/blogs`);
  } catch {
    // Not a git checkout — skip.
  }
  try {
    const gitignore = await readFile(path.join(ROOT, '.gitignore'), 'utf8');
    if (!gitignore.includes('/public/blogs/')) {
      failures.push('.gitignore does not list /public/blogs/');
    }
  } catch { /* no .gitignore */ }

  // 5. At most one `priority` per source file; no loading="eager".
  // OptimizedImage.jsx itself is excluded: it implements the priority
  // mechanism (destructures the prop, forwards it, renders the preload
  // link) — it declares no priority image of its own. The rule is
  // about pages/components marking an image priority.
  const srcFiles = [
    ...(await listFiles(path.join(ROOT, 'src/app'), ['.js', '.jsx'])),
    ...(await listFiles(path.join(ROOT, 'src/components'), ['.js', '.jsx'])),
  ].filter((file) => !file.endsWith('src/components/Blog/OptimizedImage.jsx'));
  for (const file of srcFiles) {
    const text = await readFile(file, 'utf8');
    const n = countPriorityProps(text);
    if (n > 1) {
      failures.push(`${path.relative(ROOT, file)}: ${n} \`priority\` image props — at most one priority image per page`);
    }
    if (/loading="eager"/.test(stripComments(text))) {
      failures.push(`${path.relative(ROOT, file)}: loading="eager" — priority is the only eager mechanism`);
    }
  }

  return failures;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const failures = await runChecks();
  if (failures.length > 0) {
    console.error(`check:images FAILED (${failures.length}):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log('check:images passed.');
}
