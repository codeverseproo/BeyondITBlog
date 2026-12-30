// scripts/generate-llms.mjs
// Generate public/llms.txt and public/llms-full.txt from the Velite output.
// - llms.txt: site description + key pages + the newest 20 published
//   essays + every real category (tag slug) with a link. No invented
//   routes: /toolkits does not exist in src/app, so it is omitted; the
//   pillar-hub routes in complete-documentation/06-seo-aeo-geo.md
//   (/ai-agents, /architecture, /performance, /articles, /start-here)
//   do not exist either, so categories link to /categories/<tag-slug>.
// - llms-full.txt: the full content index — every published post
//   (title + URL + description + tags), grouped by tag. A post with
//   several tags appears under each of its tags.
// - Published-only: isPublished === false posts (4 finance drafts) are
//   excluded, same as the search index and RSS scripts.
// - Reads .velite/generated/blogs.json, so it must run AFTER `velite`.
//
// NOTE FOR PARENT: this script is NOT wired into the build yet. Add it to
// `prebuild` in package.json after generate-search-index.mjs, e.g.:
//   "prebuild": "velite && node scripts/check-slugs.mjs && node scripts/generate-search-index.mjs && node scripts/generate-llms.mjs"
// (package.json was intentionally not edited by this phase.)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);
// siteMetaData.js is CommonJS (module.exports) — the single source for
// the site description and URL, so llms.txt cannot drift from the site.
const siteMetadata = require('../src/utils/siteMetaData.js');

const SITE_URL = siteMetadata.siteUrl.replace(/\/$/, '');
const blogsPath = path.join(__dirname, '../.velite/generated/blogs.json');
const blogs = JSON.parse(fs.readFileSync(blogsPath, 'utf8'));

const published = blogs
  .filter((post) => post.isPublished !== false)
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

const postUrl = (post) => `${SITE_URL}${post.url}`;
const oneLine = (post) =>
  `- [${post.title}](${postUrl(post)}): ${post.description}`;

const NEWEST_COUNT = 20;

// ---- llms.txt -------------------------------------------------------------
const tagCounts = new Map();
for (const post of published) {
  for (const tag of post.tags || []) {
    tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);
  }
}
const tagsSorted = [...tagCounts.entries()].sort(
  (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
);

const llmsTxt = [
  '# BeyondIT',
  '',
  `> ${siteMetadata.description}`,
  '',
  '## Key pages',
  '',
  `- [BeyondIT home](${SITE_URL}/): ${siteMetadata.description}`,
  `- [All categories](${SITE_URL}/categories/all): every essay category on the site.`,
  `- [Newsletter — The Signal](${SITE_URL}/newsletter): one signature essay every Sunday.`,
  `- [About BeyondIT](${SITE_URL}/about): the mission and the author.`,
  '',
  `## Newest essays (${Math.min(NEWEST_COUNT, published.length)} of ${published.length} published)`,
  '',
  ...published.slice(0, NEWEST_COUNT).map(oneLine),
  '',
  '## Categories',
  '',
  ...tagsSorted.map(
    ([tag, count]) =>
      `- [${tag}](${SITE_URL}/categories/${tag}): ${count} published ${count === 1 ? 'essay' : 'essays'}.`,
  ),
  '',
  '## Optional',
  '',
  `- [Full content index](${SITE_URL}/llms-full.txt): every published essay with title, URL, description, and tags, grouped by category.`,
  '',
].join('\n');

// ---- llms-full.txt ----------------------------------------------------------
const fullLines = [
  '# BeyondIT — Full Content Index',
  '',
  `> ${siteMetadata.description}`,
  '',
  `> ${published.length} published essays. Generated from the site content at build time; see /llms.txt for the short version.`,
  '',
];

for (const [tag] of tagsSorted) {
  const posts = published.filter((post) => (post.tags || []).includes(tag));
  fullLines.push(`## ${tag} (${posts.length})`, '');
  for (const post of posts) {
    fullLines.push(oneLine(post));
    fullLines.push(`  Tags: ${(post.tags || []).join(', ')}`);
  }
  fullLines.push('');
}

const llmsPath = path.join(__dirname, '../public/llms.txt');
const llmsFullPath = path.join(__dirname, '../public/llms-full.txt');
fs.writeFileSync(llmsPath, llmsTxt);
fs.writeFileSync(llmsFullPath, fullLines.join('\n'));

console.log(
  `llms.txt written: ${published.length} published posts, newest ${Math.min(NEWEST_COUNT, published.length)} listed -> public/llms.txt (${fs.statSync(llmsPath).size} bytes)`,
);
console.log(
  `llms-full.txt written: ${published.length} posts across ${tagsSorted.length} categories -> public/llms-full.txt (${fs.statSync(llmsFullPath).size} bytes)`,
);
