/**
 * Media library API — /api/admin/media
 * Protected by HTTP Basic Auth in proxy.js (/admin/* and /api/admin/*).
 * GET: list the registry (content/media.json).
 * POST: upload an image (multipart form, field "file", optional "alt").
 *   Recompresses with sharp (max 1600px, quality 72, WebP), dedupes by
 *   SHA-256 against the registry, saves new files to public/media/ and
 *   appends to the registry. Assigning a banner to a post is a separate
 *   step (copy the file into content/blogs/<post>/banner.jpg and commit).
 *   On Vercel the filesystem is read-only, so uploads work locally / in
 *   dev — the admin is a content-preparation tool, not a live CMS.
 */
import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const REGISTRY = path.join(process.cwd(), 'content/media.json');
const MEDIA_DIR = path.join(process.cwd(), 'public/media');

async function readRegistry() {
  try {
    return JSON.parse(await readFile(REGISTRY, 'utf8'));
  } catch {
    return { generatedAt: null, items: [] };
  }
}

export async function GET() {
  const registry = await readRegistry();
  return NextResponse.json(registry, { headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request) {
  try {
    const form = await request.formData();
    const file = form.get('file');
    const alt = String(form.get('alt') || '').slice(0, 200);
    if (!file || typeof file === 'string') {
      return NextResponse.json({ ok: false, error: 'No image file uploaded.' }, { status: 400 });
    }
    if (!/^image\/(png|jpeg|webp|avif)$/.test(file.type)) {
      return NextResponse.json({ ok: false, error: 'Only PNG, JPEG, WebP or AVIF images are allowed.' }, { status: 400 });
    }
    const input = Buffer.from(await file.arrayBuffer());
    if (input.length > 10 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: 'Image must be under 10 MB.' }, { status: 400 });
    }
    const sha256 = createHash('sha256').update(input).digest('hex');
    const registry = await readRegistry();
    const existing = (registry.items || []).find((item) => item.sha256 === sha256);
    if (existing) {
      return NextResponse.json({ ok: true, duplicate: true, item: existing });
    }
    const image = sharp(input).rotate();
    const meta = await image.metadata();
    const out = await image
      .resize({ width: Math.min(meta.width || 1600, 1600), withoutEnlargement: true })
      .webp({ quality: 72 })
      .toBuffer();
    const outMeta = await sharp(out).metadata();
    await mkdir(MEDIA_DIR, { recursive: true });
    const id = sha256.slice(0, 12);
    const filePath = path.join(MEDIA_DIR, `${id}.webp`);
    await writeFile(filePath, out);
    const item = {
      id,
      sha256,
      file: `public/media/${id}.webp`,
      width: outMeta.width || null,
      height: outMeta.height || null,
      bytes: out.length,
      format: 'webp',
      alt: alt || null,
      usedBy: [],
    };
    registry.items = [...(registry.items || []), item];
    registry.generatedAt = new Date().toISOString();
    await writeFile(REGISTRY, JSON.stringify(registry, null, 2) + '\n');
    return NextResponse.json({ ok: true, duplicate: false, item });
  } catch (error) {
    return NextResponse.json({ ok: false, error: String(error?.message || error) }, { status: 500 });
  }
}
