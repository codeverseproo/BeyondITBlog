import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { findRemoteImageUrls, findMediaRefs, countPriorityProps, parseFrontmatter } from '../../scripts/check-images.mjs';
import manifest from '@/src/lib/media-manifest.json';

// Vitest runs from the repo root.
const ROOT = process.cwd();

describe('check-images helpers (Phase 13)', () => {
  it('finds remote image URLs in markdown and JSX, and ignores scripts and links', () => {
    const text = [
      '![alt](https://ucarecdn.com/abc/-/preview/666x1000/)',
      '<Image src="https://ucarecdn.com/def/-/preview/1000x1000/" alt="x" />',
      '[a link](https://example.com/page)',
      '<script src="https://unpkg.com/htmx.org@1.9.6"></script>',
      '![local](media:abc123def456)',
    ].join('\n');
    expect(findRemoteImageUrls(text)).toEqual([
      'https://ucarecdn.com/abc/-/preview/666x1000/',
      'https://ucarecdn.com/def/-/preview/1000x1000/',
    ]);
  });

  it('counts JSX priority props but not comments mentioning priority', () => {
    const source = [
      '// the only priority image on this route',
      '/* priority is the only eager mechanism */',
      '<Image src={x} priority />',
      '<OptimizedImage blog={b} variant="hero" priority />',
    ].join('\n');
    expect(countPriorityProps(source)).toBe(2);
    expect(countPriorityProps('<img loading="lazy" />')).toBe(0);
  });

  it('parses frontmatter slug and isPublished', () => {
    expect(parseFrontmatter('---\nslug: my-post\nisPublished: false\n---\nbody')).toEqual({
      slug: 'my-post',
      isPublished: 'false',
    });
  });

  it('finds media: refs, deduped, and ignores other colons', () => {
    const text = [
      '![a](media:abc123def456)',
      '![b](media:abc123def456)',
      '![c](media:6d26d5df5616)',
      'a link to https://example.com:8080/page',
    ].join('\n');
    expect(findMediaRefs(text)).toEqual(['abc123def456', '6d26d5df5616']);
  });
});

describe('image manifest vs corpus (Phase 13)', () => {
  it('every published post has a complete manifest entry', () => {
    const blogsDir = join(ROOT, 'content/blogs');
    let published = 0;
    for (const dir of readdirSync(blogsDir)) {
      const mdxPath = join(blogsDir, dir, 'index.mdx');
      if (!existsSync(mdxPath)) continue;
      const fm = parseFrontmatter(readFileSync(mdxPath, 'utf8'));
      if (!fm.slug || fm.isPublished === 'false') continue;
      published += 1;
      const id = manifest.bySlug[fm.slug];
      expect(id, `post ${fm.slug} has a manifest entry`).toBeTruthy();
      const entry = manifest.byId[id];
      expect(entry.width, `${fm.slug} width`).toBeGreaterThan(0);
      expect(entry.height, `${fm.slug} height`).toBeGreaterThan(0);
      expect(entry.blur, `${fm.slug} blur`).toMatch(/^data:image\/webp;base64,/);
      expect(Object.keys(entry.variants.webp).length, `${fm.slug} webp variants`).toBeGreaterThan(0);
      expect(Object.keys(entry.variants.avif).length, `${fm.slug} avif variants`).toBeGreaterThan(0);
    }
    expect(published).toBeGreaterThan(150);
  });

  it('every manifest derivative file exists on disk', () => {
    let files = 0;
    for (const entry of Object.values(manifest.byId)) {
      for (const format of ['avif', 'webp']) {
        for (const url of Object.values(entry.variants[format])) {
          expect(existsSync(join(ROOT, 'public', url)), url).toBe(true);
          files += 1;
        }
      }
      for (const url of Object.values(entry.thumb)) {
        expect(existsSync(join(ROOT, 'public', url)), url).toBe(true);
        files += 1;
      }
    }
    expect(files).toBeGreaterThan(300);
  });

  it('every media: ref in a published post resolves to a complete manifest entry', () => {
    const blogsDir = join(ROOT, 'content/blogs');
    let refs = 0;
    for (const dir of readdirSync(blogsDir)) {
      const mdxPath = join(blogsDir, dir, 'index.mdx');
      if (!existsSync(mdxPath)) continue;
      const text = readFileSync(mdxPath, 'utf8');
      const fm = parseFrontmatter(text);
      if (!fm.slug || fm.isPublished === 'false') continue;
      for (const id of findMediaRefs(text)) {
        refs += 1;
        const entry = manifest.byId[id];
        expect(entry, `post ${fm.slug} media:${id} has a manifest entry`).toBeTruthy();
        expect(entry.width, `media:${id} width`).toBeGreaterThan(0);
        expect(entry.height, `media:${id} height`).toBeGreaterThan(0);
        expect(entry.blur, `media:${id} blur`).toMatch(/^data:image\/webp;base64,/);
        expect(Object.keys(entry.variants.webp).length, `media:${id} webp variants`).toBeGreaterThan(0);
        expect(Object.keys(entry.variants.avif).length, `media:${id} avif variants`).toBeGreaterThan(0);
      }
    }
    expect(refs).toBeGreaterThan(0);
  });

  it('no MDX file references a remote image URL', () => {
    const blogsDir = join(ROOT, 'content/blogs');
    const offenders = [];
    for (const dir of readdirSync(blogsDir)) {
      const mdxPath = join(blogsDir, dir, 'index.mdx');
      if (!existsSync(mdxPath)) continue;
      const found = findRemoteImageUrls(readFileSync(mdxPath, 'utf8'));
      if (found.length > 0) offenders.push(`${dir}: ${found.join(', ')}`);
    }
    expect(offenders).toEqual([]);
  });
});
