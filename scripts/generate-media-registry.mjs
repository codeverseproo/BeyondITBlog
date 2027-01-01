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
