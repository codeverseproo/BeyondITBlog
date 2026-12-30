// Phase 2 image recompression — BeyondIT
// Recompresses content/blogs/*/banner.jpg (max 1600w, JPEG q72, mozjpeg)
// and public/profile-img.png (max 800w, PNG optimised).
// Rules: only rewrite if result is smaller AND re-reads as valid via sharp metadata.
// Skips banners already <=300KB and width <=1600 unless quality saving >20%
// (handled implicitly: we still test-compress; rewrite only if saving >20% in that case).
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.argv[2] || process.cwd();
const results = { banners: [], profileImg: null, skipped: 0, changed: 0, errors: [] };

async function compressJpeg(input, width) {
  try {
    return await sharp(input).resize({ width, withoutEnlargement: true }).jpeg({ quality: 72, mozjpeg: true }).toBuffer();
  } catch (e) {
    // mozjpeg unavailable in this libvips build — fall back to libjpeg
    if (/mozjpeg/i.test(e.message)) {
      return await sharp(input).resize({ width, withoutEnlargement: true }).jpeg({ quality: 72 }).toBuffer();
    }
    throw e;
  }
}

async function processBanner(file) {
  const origSize = fs.statSync(file).size;
  let meta;
  try {
    meta = await sharp(file).metadata();
  } catch (e) {
    results.errors.push({ file, error: 'metadata read failed: ' + e.message });
    return;
  }
  const smallEnough = origSize <= 300 * 1024 && (meta.width || 0) <= 1600;
  const targetWidth = Math.min(meta.width || 1600, 1600);
  let buf;
  try {
    buf = await compressJpeg(file, targetWidth);
  } catch (e) {
    results.errors.push({ file, error: 'compress failed: ' + e.message });
    return;
  }
  // Validate: re-read result
  let outMeta;
  try {
    outMeta = await sharp(buf).metadata();
    if (!outMeta.width || !outMeta.height || outMeta.format !== 'jpeg') throw new Error('invalid output metadata');
  } catch (e) {
    results.errors.push({ file, error: 'output validation failed: ' + e.message });
    return;
  }
  const saving = (origSize - buf.length) / origSize;
  const rec = { file: path.relative(ROOT, file), before: origSize, after: buf.length, widthBefore: meta.width, widthAfter: outMeta.width, savingPct: +(saving * 100).toFixed(1), changed: false, reason: '' };
  if (smallEnough && saving <= 0.20) {
    rec.reason = 'skip: already <=300KB and <=1600w, saving only ' + rec.savingPct + '%';
    results.skipped++;
  } else if (buf.length >= origSize) {
    rec.reason = 'skip: result not smaller';
    results.skipped++;
  } else {
    fs.writeFileSync(file, buf);
    rec.changed = true;
    rec.reason = 'rewritten';
    results.changed++;
  }
  results.banners.push(rec);
}

async function main() {
  const blogsDir = path.join(ROOT, 'content', 'blogs');
  const slugs = fs.readdirSync(blogsDir).filter((d) => fs.statSync(path.join(blogsDir, d)).isDirectory());
  for (const slug of slugs) {
    const banner = path.join(blogsDir, slug, 'banner.jpg');
    if (fs.existsSync(banner)) await processBanner(banner);
  }

  // profile-img.png: keep .png, resize to 800w, optimise
  const profile = path.join(ROOT, 'public', 'profile-img.png');
  if (fs.existsSync(profile)) {
    const origSize = fs.statSync(profile).size;
    const meta = await sharp(profile).metadata();
    try {
      const buf = await sharp(profile).resize({ width: Math.min(meta.width, 800), withoutEnlargement: true }).png({ compressionLevel: 9, palette: false }).toBuffer();
      const outMeta = await sharp(buf).metadata();
      const rec = { file: 'public/profile-img.png', before: origSize, after: buf.length, widthBefore: meta.width, widthAfter: outMeta.width, savingPct: +(((origSize - buf.length) / origSize) * 100).toFixed(1), changed: false, reason: '' };
      if (buf.length < origSize && outMeta.width && outMeta.format === 'png') {
        fs.writeFileSync(profile, buf);
        rec.changed = true;
        rec.reason = 'rewritten';
      } else {
        rec.reason = 'skip: result not smaller or invalid';
      }
      results.profileImg = rec;
    } catch (e) {
      results.errors.push({ file: 'public/profile-img.png', error: e.message });
    }
  }

  const outPath = '/tmp/phase2-results.json';
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2));
  const bBefore = results.banners.reduce((s, r) => s + r.before, 0);
  const bAfter = results.banners.reduce((s, r) => s + (r.changed ? r.after : r.before), 0);
  console.log(`banners: ${results.banners.length} processed, ${results.changed} changed, ${results.skipped} skipped, ${results.errors.length} errors`);
  console.log(`banners total: ${(bBefore / 1048576).toFixed(2)} MB -> ${(bAfter / 1048576).toFixed(2)} MB (saved ${((bBefore - bAfter) / 1048576).toFixed(2)} MB)`);
  if (results.profileImg) console.log(`profile-img: ${results.profileImg.before} -> ${results.profileImg.after} bytes, changed=${results.profileImg.changed}`);
  if (results.errors.length) console.log('ERRORS:', JSON.stringify(results.errors, null, 2));
  console.log('full results:', outPath);
}

main().catch((e) => { console.error(e); process.exit(1); });
