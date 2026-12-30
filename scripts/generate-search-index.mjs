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

const index = blogs
  .filter((post) => post.isPublished !== false)
  .map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    tags: post.tags || [],
  }));

const outputPath = path.join(__dirname, '../public/search-index.json');
fs.writeFileSync(outputPath, JSON.stringify(index));
console.log(`Search index written: ${index.length} posts -> public/search-index.json (${fs.statSync(outputPath).size} bytes)`);
