import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { Feed } from 'feed';
import siteMetadata from '../src/utils/siteMetaData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const blogsPath = path.join(__dirname, '../.velite/generated/blogs.json');
const blogsJson = fs.readFileSync(blogsPath, 'utf8');
const rawBlogs = JSON.parse(blogsJson);

const blogs = rawBlogs
  .filter((post) => post && post.isPublished !== false)
  .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));

const feed = new Feed({
  title: siteMetadata.title,
  description: siteMetadata.description,
  id: siteMetadata.siteUrl,
  link: siteMetadata.siteUrl,
  language: 'en',
  favicon: `${siteMetadata.siteUrl}/favicon.ico`,
  image: `${siteMetadata.siteUrl}/social-banner.png`,
  copyright: `All rights reserved ${new Date().getFullYear()}, ${siteMetadata.author}`,
  updated: blogs[0] ? new Date(blogs[0].updatedAt || blogs[0].publishedAt) : new Date(),
  feedLinks: {
    rss2: `${siteMetadata.siteUrl}/rss.xml`,
    atom: `${siteMetadata.siteUrl}/atom.xml`,
  },
  author: {
    name: siteMetadata.author,
    email: siteMetadata.email,
    link: siteMetadata.twitter,
  },
});

const seen = new Set();
blogs.forEach((post) => {
  const slug = post.url;
  if (seen.has(slug)) return;
  seen.add(slug);

  feed.addItem({
    title: post.title,
    id: `${siteMetadata.siteUrl}${slug}`,
    link: `${siteMetadata.siteUrl}${slug}`,
    description: post.description,
    content: post.description,
    date: new Date(post.publishedAt),
    image: post.image ? { url: `${siteMetadata.siteUrl}${post.image.src}`, type: 'image/jpeg' } : undefined,
    author: [{ name: post.author || siteMetadata.author }],
  });
});

fs.writeFileSync(path.join(__dirname, '../public/rss.xml'), feed.rss2());
fs.writeFileSync(path.join(__dirname, '../public/atom.xml'), feed.atom1());

console.log(`✅ RSS and Atom feeds written for ${seen.size} published posts.`);
