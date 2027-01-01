// Build-time image derivatives — Phase 13 (IMAGE-BACKEND-PLAN.md §3.2).
//
// Reads the media registry (content/media.json, regenerated in prebuild
// by generate-media-registry.mjs) and, for every unique image, generates
// AVIF + WebP derivatives into public/_media/<id>/ plus a manifest
// (src/lib/media-manifest.json, and a copy at public/_media/manifest.json
// for inspection). Rendering components read the manifest and serve a
// hand-built <picture> srcset — there is NO runtime next/image
// optimisation for local images, so no Sharp work happens per request
// and no deploy starts with a cold image cache.
//
// Hash-keyed cache: derivatives are regenerated ONLY when the source
// SHA-256 changed (or PIPELINE_VERSION bumped). An unchanged-image
// rebuild costs ~0. The manifest + derivatives are COMMITTED to git:
// immutable, content-addressed, and present in fresh clones and dev
// without running prebuild.
//
// Run from `prebuild` (after generate-media-registry.mjs). Safe to
// re-run: it is idempotent — second run regenerates nothing.
//
// Derivative widths (never upscale — widths above the original width
// are skipped):
//   banner   (post banners):        480 / 768 / 1200 / 1600
//   in-body  (images inside posts): 480 / 768 / 1200
//   library  (admin uploads, unassigned): 480 / 768 / 1200
// Plus a 192w thumbnail variant (AVIF + WebP) per image, a tiny blur
// placeholder (20px WebP, base64 data URI) and a dominant colour.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

export const PIPELINE_VERSION = 1;
export const WIDTHS_BY_KIND = {
  banner: [480, 768, 1200, 1600],
  'in-body': [480, 768, 1200],
  library: [480, 768, 1200],
};
export const THUMB_WIDTH = 192;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(ROOT, 'content/media.json');
const OUT_DIR = path.join(ROOT, 'public/_media');
const MANIFEST_PATH = path.join(ROOT, 'src/lib/media-manifest.json');
const MANIFEST_PUBLIC_PATH = path.join(OUT_DIR, 'manifest.json');
const CACHE_PATH = path.join(OUT_DIR, '.cache.json');
// 4 concurrent Sharp pipelines: a single AVIF encode takes ~1-3s, and
// ~110 images x ~7 encodes would take ~15 min serially.
const CONCURRENCY = 4;

/** Widths to generate for an image of `kind` and `originalWidth`. Never upscale. */
export function planWidths(kind, originalWidth) {
  const wanted = WIDTHS_BY_KIND[kind] || WIDTHS_BY_KIND.library;
  return wanted.filter((w) => w <= originalWidth);
}

function toHex(rgb) {
  return '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
}

/** Kind of a registry item. Older registry entries predate `kind`;
    derive it from the file location so they are not misclassified. */
export function kindOf(item) {
  if (item.kind) return item.kind;
  if (typeof item.file === 'string' && item.file.startsWith('content/blogs/')) return 'banner';
  if (typeof item.file === 'string' && item.file.startsWith('content/media/in-body/')) return 'in-body';
  return 'library';
}

async function fileExists(p) {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
}

async function readCache() {
  try {
    return JSON.parse(await readFile(CACHE_PATH, 'utf8'));
  } catch {
    return {};
  }
}

/**
 * Generate (or skip, via the hash cache) all derivatives for one
 * registry item. Returns { entry, generated, skipped } where `entry`
 * is the manifest entry, or null when the source file is missing.
 */
export async function processImage(item, cache) {
  const srcPath = path.join(ROOT, item.file);
  let buf;
  try {
    buf = await readFile(srcPath);
  } catch {
    console.warn(`  [build-images] source missing, skipping: ${item.file}`);
    return { entry: null, generated: 0, skipped: 0 };
  }
  const sha256 = createHash('sha256').update(buf).digest('hex');
  const id = item.id || sha256.slice(0, 12);
  const kind = kindOf(item);
  const dir = path.join(OUT_DIR, id);
  const cached = cache[id];
  const meta = await sharp(buf).metadata();
  const width = meta.width || item.width || null;
  const height = meta.height || item.height || null;
  const widths = width ? planWidths(kind, width) : [];
  const expected = [];
  for (const w of widths) {
    expected.push(`${id}-${w}.avif`, `${id}-${w}.webp`);
  }
  expected.push(`${id}-thumb.avif`, `${id}-thumb.webp`);

  // Hash cache hit: source unchanged, pipeline unchanged, all files present.
  // The cached entry's kind is recomputed from the registry item: entries
  // cached before kind existed were stored as 'library', which would
  // keep banners out of bySlug.
  if (
    cached &&
    cached.sha256 === sha256 &&
    cached.version === PIPELINE_VERSION &&
    (await Promise.all(expected.map((f) => fileExists(path.join(dir, f))))).every(Boolean)
  ) {
    cached.entry.kind = kind;
    return { entry: cached.entry, generated: 0, skipped: expected.length };
  }

  await mkdir(dir, { recursive: true });
  const base = sharp(buf).rotate();
  let generated = 0;
  const variants = { avif: {}, webp: {} };
  for (const w of widths) {
    for (const [format, opts] of [
      ['avif', { quality: 50, effort: 3 }],
      ['webp', { quality: 75 }],
    ]) {
      const out = path.join(dir, `${id}-${w}.${format}`);
      await base.clone().resize({ width: w, withoutEnlargement: true })[format](opts).toFile(out);
      variants[format][String(w)] = `/_media/${id}/${id}-${w}.${format}`;
      generated += 1;
    }
  }
  for (const [format, opts] of [
    ['avif', { quality: 50, effort: 3 }],
    ['webp', { quality: 70 }],
  ]) {
    const out = path.join(dir, `${id}-thumb.${format}`);
    await base.clone().resize({ width: THUMB_WIDTH, withoutEnlargement: true })[format](opts).toFile(out);
    generated += 1;
  }
  const thumb = {
    avif: `/_media/${id}/${id}-thumb.avif`,
    webp: `/_media/${id}/${id}-thumb.webp`,
  };
  const blurBuf = await base.clone().resize({ width: 20 }).webp({ quality: 30 }).toBuffer();
  const blur = `data:image/webp;base64,${blurBuf.toString('base64')}`;
  const stats = await sharp(buf).stats();
  const color = toHex(stats.channels.map((c) => c.mean));

  const entry = {
    id,
    kind,
    width,
    height,
    blur,
    color,
    alt: item.alt || null,
    originalBytes: buf.length,
    variants,
    thumb,
  };
  cache[id] = { sha256, version: PIPELINE_VERSION, entry };
  return { entry, generated, skipped: 0 };
}

export async function buildImages({ registryPath = REGISTRY_PATH } = {}) {
  const registry = JSON.parse(await readFile(registryPath, 'utf8'));
  const items = registry.items || [];
  const cache = await readCache();
  await mkdir(OUT_DIR, { recursive: true });

  const byId = {};
  const bySlug = {};
  let generated = 0;
  let skipped = 0;
  let missing = 0;

  // Small worker pool over the registry items.
  let next = 0;
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (next < items.length) {
      const item = items[next];
      next += 1;
      const { entry, generated: g, skipped: s } = await processImage(item, cache);
      generated += g;
      skipped += s;
      if (!entry) {
        missing += 1;
        continue;
      }
      byId[entry.id] = entry;
      // bySlug maps a post slug to its BANNER id only: in-body images
      // are looked up by id, and a slug must never resolve to an
      // in-body image.
      if (entry.kind === 'banner') {
        for (const slug of item.usedBy || []) bySlug[slug] = entry.id;
      }
    }
  });
  await Promise.all(workers);

  const manifest = {
    generatedAt: new Date().toISOString(),
    pipelineVersion: PIPELINE_VERSION,
    count: Object.keys(byId).length,
    byId,
    bySlug,
  };
  const manifestJson = JSON.stringify(manifest, null, 2) + '\n';
  await writeFile(MANIFEST_PATH, manifestJson);
  await writeFile(MANIFEST_PUBLIC_PATH, manifestJson);
  await writeFile(CACHE_PATH, JSON.stringify(cache, null, 2) + '\n');
  return { generated, skipped, missing, count: manifest.count, manifest };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const started = Date.now();
  const { generated, skipped, missing, count } = await buildImages();
  const totalBytes = async () => {
    let total = 0;
    const { readdir } = await import('node:fs/promises');
    for (const id of await readdir(OUT_DIR)) {
      if (id.startsWith('.')) continue;
      const dirPath = path.join(OUT_DIR, id);
      if (!(await stat(dirPath)).isDirectory()) continue; // manifest.json etc.
      for (const f of await readdir(dirPath)) {
        total += (await stat(path.join(dirPath, f))).size;
      }
    }
    return total;
  };
  console.log(
    `Image derivatives: ${count} unique images, ${generated} files generated, ${skipped} cached (skipped), ${missing} sources missing, ` +
      `${((await totalBytes()) / 1024).toFixed(0)} KB total in public/_media/ in ${((Date.now() - started) / 1000).toFixed(1)}s -> src/lib/media-manifest.json`
  );
}
