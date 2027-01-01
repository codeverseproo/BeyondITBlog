// Build content/media.json — the media library registry.
// One entry per unique banner image (SHA-256 dedupe): the 111 identical
// banners collapse to one entry. Run in prebuild so the registry stays
// in sync with content/blogs/*/banner.jpg. Never hand-edit the file.
//
// MERGE RULE (Phase 13): the registry also holds non-banner entries —
// in-body images localised from remote URLs (content/media/in-body/)
// and admin-library uploads (public/media/) — which this script does
// NOT scan. Those entries are preserved across regenerations: any
// existing entry whose file is not under content/blogs/ survives, and
// a preserved entry that hashes identically to a banner is merged into
// the banner entry (one file, one id, combined usedBy).
import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(process.cwd(), 'content/blogs');
const out = path.resolve(process.cwd(), 'content/media.json');

const byHash = new Map();
for (const dir of await readdir(root)) {
  const banner = path.join(root, dir, 'banner.jpg');
  try {
    await stat(banner);
  } catch {
    continue;
  }
  const buf = await readFile(banner);
  const sha256 = createHash('sha256').update(buf).digest('hex');
  let meta = {};
  try {
    meta = await sharp(buf).metadata();
  } catch {
    meta = {};
  }
  // Post slug from the MDX frontmatter in the same folder. Take the
  // whole value to the end of the line and strip one pair of
  // surrounding quotes — slugs may contain an apostrophe
  // (Bored-Out-...-You're-Exhausted); a [^"'] class truncates them.
  let postSlug = dir;
  try {
    const mdx = await readFile(path.join(root, dir, 'index.mdx'), 'utf8');
    const m = mdx.match(/^slug:\s*(.+)$/m);
    if (m) postSlug = m[1].trim().replace(/^["']|["']$/g, '');
  } catch { /* keep dir name */ }
  if (!byHash.has(sha256)) {
    byHash.set(sha256, {
      id: sha256.slice(0, 12),
      sha256,
      file: `content/blogs/${dir}/banner.jpg`,
      width: meta.width || null,
      height: meta.height || null,
      bytes: buf.length,
      format: meta.format || 'jpeg',
      kind: 'banner',
      usedBy: [],
    });
  }
  const entry = byHash.get(sha256);
  if (!entry.usedBy.includes(postSlug)) entry.usedBy.push(postSlug);
}

// Scan in-body / library originals (Phase 13 gap fix, Jan 2027): the
// generator used to scan banners only, so a new in-body image placed
// in content/media/in-body/ never got a registry entry — no
// derivatives, no manifest entry, and the in-body image rendered
// nothing (OptimizedImage returns null without an entry). The
// check-images guard did not cover media: refs either, so the build
// passed with the images silently missing. Now every image file on
// disk under content/media/in-body/ and content/media/library/ gets
// an entry (id = first 12 hex of its SHA-256, kind from the folder),
// with usedBy from the media:<id> refs in the posts. This is what
// §6A of the format standard promises ("place the file there and run
// the registry generator; the entry is created from the file").
const mediaRefToSlugs = new Map();
for (const dir of await readdir(root)) {
  let mdx;
  try {
    mdx = await readFile(path.join(root, dir, 'index.mdx'), 'utf8');
  } catch {
    continue;
  }
  const m = mdx.match(/^slug:\s*(.+)$/m);
  const postSlug = m ? m[1].trim().replace(/^["']|["']$/g, '') : dir;
  for (const ref of mdx.matchAll(/media:([0-9a-f]{12})\b/g)) {
    if (!mediaRefToSlugs.has(ref[1])) mediaRefToSlugs.set(ref[1], []);
    if (!mediaRefToSlugs.get(ref[1]).includes(postSlug)) mediaRefToSlugs.get(ref[1]).push(postSlug);
  }
}
const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
for (const kind of ['in-body', 'library']) {
  let files;
  try {
    files = await readdir(path.resolve(process.cwd(), 'content/media', kind));
  } catch {
    continue;
  }
  for (const name of files) {
    if (!IMAGE_EXTS.some((ext) => name.toLowerCase().endsWith(ext))) continue;
    const file = `content/media/${kind}/${name}`;
    const buf = await readFile(path.resolve(process.cwd(), file));
    const sha256 = createHash('sha256').update(buf).digest('hex');
    const id = sha256.slice(0, 12);
    let meta = {};
    try {
      meta = await sharp(buf).metadata();
    } catch {
      meta = {};
    }
    if (!byHash.has(sha256)) {
      byHash.set(sha256, {
        id,
        sha256,
        file,
        width: meta.width || null,
        height: meta.height || null,
        bytes: buf.length,
        format: meta.format || 'webp',
        kind,
        usedBy: [],
      });
    }
    const entry = byHash.get(sha256);
    for (const slug of mediaRefToSlugs.get(id) || []) {
      if (!entry.usedBy.includes(slug)) entry.usedBy.push(slug);
    }
  }
}

// Preserve non-banner entries (in-body images, admin uploads).
try {
  const existing = JSON.parse(await readFile(out, 'utf8'));
  for (const item of existing.items || []) {
    if (typeof item.file === 'string' && item.file.startsWith('content/blogs/')) continue;
    if (byHash.has(item.sha256)) {
      // Same bytes as a banner: one entry, combined usedBy.
      const banner = byHash.get(item.sha256);
      for (const slug of item.usedBy || []) {
        if (!banner.usedBy.includes(slug)) banner.usedBy.push(slug);
      }
      continue;
    }
    byHash.set(item.sha256, item);
  }
} catch {
  // No existing registry — nothing to preserve.
}

const items = [...byHash.values()].sort((a, b) => b.bytes - a.bytes);
await writeFile(out, JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2) + '\n');
console.log(`Media registry written: ${items.length} unique images -> content/media.json`);
