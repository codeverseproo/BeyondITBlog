// Build content/media.json — the media library registry.
// One entry per unique banner image (SHA-256 dedupe): the 111 identical
// banners collapse to one entry. Run in prebuild so the registry stays
// in sync with content/blogs/*/banner.jpg. Never hand-edit the file.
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
  // Post slug from the MDX frontmatter in the same folder.
  let postSlug = dir;
  try {
    const mdx = await readFile(path.join(root, dir, 'index.mdx'), 'utf8');
    const m = mdx.match(/^slug:\s*["']?([^"'\n]+)["']?/m);
    if (m) postSlug = m[1].trim();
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
      usedBy: [],
    });
  }
  const entry = byHash.get(sha256);
  if (!entry.usedBy.includes(postSlug)) entry.usedBy.push(postSlug);
}

const items = [...byHash.values()].sort((a, b) => b.bytes - a.bytes);
await writeFile(out, JSON.stringify({ generatedAt: new Date().toISOString(), items }, null, 2) + '\n');
console.log(`Media registry written: ${items.length} unique images -> content/media.json`);
