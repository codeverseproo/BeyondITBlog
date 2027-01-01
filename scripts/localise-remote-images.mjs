// Localise remote images in articles — Phase 13 (one-off, re-runnable).
//
// Downloads every remote image referenced by an article (ucarecdn /
// ucarecd.net preview URLs, plus any other remote image host), stores
// the canonical original once under content/media/in-body/<id>.webp
// (SHA-256 dedupe — the same picture under different preview sizes
// collapses to one id), registers it in content/media.json as
// kind 'in-body', and rewrites the MDX reference to `media:<id>`,
// which the MDX img/Image components resolve via the manifest
// (src/lib/media.js). After this runs, no remote image URL may remain
// in any post — scripts/check-images.mjs enforces it.
//
// Originals are stored as WebP, max 1600w, quality 80 — the same
// archival rule as admin uploads (src/app/api/admin/media/route.js).
// For ucarecdn URLs the full-size original is fetched (the
// `/-/preview/<WxH>/` transform is stripped); the preview URL is the
// fallback when the original 404s. Script <script src> tags (e.g.
// unpkg htmx/alpine demos) are NOT images and are left untouched.
//
// Safe to re-run: already-localised refs (media:) are skipped, and
// downloads are skipped when the target file already exists.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BLOGS_DIR = path.join(ROOT, 'content/blogs');
const IN_BODY_DIR = path.join(ROOT, 'content/media/in-body');
const REGISTRY_PATH = path.join(ROOT, 'content/media.json');

const IMAGE_HOSTS = ['ucarecdn.com', 'ucarecd.net', 'static2.feelgoodcontacts.net'];
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|avif|svg)(\?|#|$)/i;

function isRemoteImageUrl(url) {
  let host;
  try {
    host = new URL(url).hostname;
  } catch {
    return false;
  }
  if (IMAGE_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return true;
  return IMAGE_EXT.test(url);
}

/** ucarecdn preview URLs embed a transform: strip it for the original.
    Strip from `/-/preview/` to the end — some old posts carry a typo
    after the transform (e.g. `/preview/1000x1000/t`), which would
    otherwise survive a strict match and 403. */
function fullSizeUrl(url) {
  return url.replace(/\/-\/preview\/.*$/, '/');
}

async function downloadImage(url) {
  const res = await fetch(url, {
    headers: { 'User-Agent': 'BeyondIT-localise/1.0' },
    redirect: 'follow',
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = res.headers.get('content-type') || '';
  if (!type.startsWith('image/')) throw new Error(`not an image (content-type: ${type})`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length > 10 * 1024 * 1024) throw new Error('over 10 MB');
  return buf;
}

async function localiseOne(url) {
  const candidates = [];
  const full = fullSizeUrl(url);
  if (full !== url) candidates.push(full);
  candidates.push(url);
  let buf = null;
  let used = null;
  let lastError = null;
  for (const candidate of candidates) {
    try {
      buf = await downloadImage(candidate);
      used = candidate;
      break;
    } catch (e) {
      lastError = e;
    }
  }
  if (!buf) throw lastError || new Error('download failed');
  // Canonical archival form: WebP, max 1600w, q80.
  const processed = await sharp(buf)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toBuffer();
  const sha256 = createHash('sha256').update(processed).digest('hex');
  const id = sha256.slice(0, 12);
  const meta = await sharp(processed).metadata();
  const file = `content/media/in-body/${id}.webp`;
  const absPath = path.join(ROOT, file);
  try {
    await stat(absPath);
  } catch {
    await mkdir(IN_BODY_DIR, { recursive: true });
    await writeFile(absPath, processed);
  }
  return { id, sha256, file, width: meta.width || null, height: meta.height || null, bytes: processed.length, format: 'webp', fetchedFrom: used };
}

async function listMdxFiles() {
  const out = [];
  for (const dir of await readdir(BLOGS_DIR)) {
    const file = path.join(BLOGS_DIR, dir, 'index.mdx');
    try {
      await stat(file);
      out.push(file);
    } catch { /* no index.mdx in this folder */ }
  }
  return out;
}

function slugOfMdx(text, fallback) {
  const m = text.match(/^slug:\s*["']?([^"'\n]+)["']?/m);
  return m ? m[1].trim() : fallback;
}

export async function localiseRemoteImages() {
  const registry = JSON.parse(await readFile(REGISTRY_PATH, 'utf8'));
  const items = registry.items || [];
  const bySha = new Map(items.map((i) => [i.sha256, i]));
  const urlToId = new Map();
  const failures = [];
  let downloaded = 0;
  let rewritten = 0;

  const files = await listMdxFiles();
  // Pass 1: collect every remote image URL per file.
  const perFile = [];
  for (const file of files) {
    const text = await readFile(file, 'utf8');
    const slug = slugOfMdx(text, path.basename(path.dirname(file)));
    const urls = new Set();
    for (const m of text.matchAll(/!\[[^\]]*\]\((https?:\/\/[^)\s]+)\)/g)) {
      if (isRemoteImageUrl(m[1])) urls.add(m[1]);
    }
    for (const m of text.matchAll(/src="(https?:\/\/[^"]+)"/g)) {
      if (isRemoteImageUrl(m[1])) urls.add(m[1]);
    }
    if (urls.size > 0) perFile.push({ file, slug, urls: [...urls] });
  }
  const uniqueUrls = [...new Set(perFile.flatMap((f) => f.urls))];
  console.log(`Found ${uniqueUrls.length} unique remote image URLs in ${perFile.length} posts.`);

  // Pass 2: download + dedupe each unique URL.
  for (const url of uniqueUrls) {
    try {
      const result = await localiseOne(url);
      downloaded += 1;
      urlToId.set(url, result.id);
      if (!bySha.has(result.sha256)) {
        const entry = {
          id: result.id,
          sha256: result.sha256,
          file: result.file,
          width: result.width,
          height: result.height,
          bytes: result.bytes,
          format: 'webp',
          kind: 'in-body',
          usedBy: [],
        };
        items.push(entry);
        bySha.set(result.sha256, entry);
      }
    } catch (e) {
      failures.push({ url, error: String(e?.message || e) });
    }
  }

  // Pass 3: rewrite MDX refs + record usedBy.
  for (const { file, slug, urls } of perFile) {
    let text = await readFile(file, 'utf8');
    let changed = false;
    for (const url of urls) {
      const id = urlToId.get(url);
      if (!id) continue; // failed download: leave the remote ref, report it
      const before = text;
      text = text.split(url).join(`media:${id}`);
      if (text !== before) {
        changed = true;
        rewritten += 1;
        const entry = items.find((i) => i.id === id);
        if (entry && !entry.usedBy.includes(slug)) entry.usedBy.push(slug);
      }
    }
    if (changed) await writeFile(file, text);
  }

  items.sort((a, b) => b.bytes - a.bytes);
  registry.generatedAt = new Date().toISOString();
  registry.items = items;
  await writeFile(REGISTRY_PATH, JSON.stringify(registry, null, 2) + '\n');
  return { downloaded, rewritten, failures, filesChanged: perFile.filter((f) => f.urls.some((u) => urlToId.has(u))).length };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const { downloaded, rewritten, failures, filesChanged } = await localiseRemoteImages();
  console.log(`Localised ${downloaded} images, rewrote ${rewritten} references in ${filesChanged} posts.`);
  if (failures.length > 0) {
    console.error(`FAILED (${failures.length}) — remote refs left in place:`);
    for (const f of failures) console.error(`  ${f.url} — ${f.error}`);
    process.exitCode = 1;
  }
}
