// scripts/generate-search-index.mjs
// Build a SLIM search index from the Velite output: slug/title/description/
// tags only. The old SearchWrapper imported the whole `@/.velite/generated`
// corpus (megabytes of compiled MDX bodies) into a client component on
// every page. This file is fetched lazily, only when search opens.
// Run from `prebuild` (after `velite`) and committed via the build.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const blogsPath = path.join(__dirname, '../.velite/generated/blogs.json');
const blogs = JSON.parse(fs.readFileSync(blogsPath, 'utf8'));

// Prebuilt 192w WebP thumbnails (Phase 13): the search modal renders
// plain <img> thumbs from the image manifest, so it never imports the
// Velite corpus and never triggers runtime image optimisation. The
// manifest is built by scripts/build-images.mjs, which runs before
// this script in prebuild.
let manifest = null;
try {
  manifest = JSON.parse(fs.readFileSync(path.join(__dirname, '../src/lib/media-manifest.json'), 'utf8'));
} catch {
  manifest = null;
}

const index = blogs
  .filter((post) => post.isPublished !== false)
  .map((post) => {
    const imageId = manifest?.bySlug?.[post.slug] || null;
    const thumb = imageId ? manifest.byId[imageId]?.thumb?.webp || null : null;
    return {
      slug: post.slug,
      title: post.title,
      description: post.description,
      tags: post.tags || [],
      // Search results render as thumbnail rows (2026 platform spec
      // §4): the banner src and publish date ride in the slim index so
      // the modal never imports the Velite corpus.
      image: post.image?.src || null,
      imageId,
      thumb,
      date: post.publishedAt || null,
    };
  });

const outputPath = path.join(__dirname, '../public/search-index.json');
fs.writeFileSync(outputPath, JSON.stringify(index));
console.log(`Search index written: ${index.length} posts -> public/search-index.json (${fs.statSync(outputPath).size} bytes)`);
