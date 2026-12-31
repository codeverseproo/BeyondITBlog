/**
 * Single data layer for BeyondIT content.
 * Everything that reads posts goes through here — pages, RSS, sitemap,
 * search index, health checks — so "published" means the same thing
 * everywhere. Previously each caller filtered (or forgot to filter)
 * isPublished on its own, and drafts leaked into RSS/sitemap/homepage.
 */
import { blogs } from '@/.velite/generated';
import { getPublishedBlogs, sortBlogs, getLeadBlog, getLatestEssays } from '@/src/utils';
import { slug as slugify } from '@/src/utils/slug';

export { getPublishedBlogs, sortBlogs, getLeadBlog, getLatestEssays };

export function getAllPublished() {
  return sortBlogs(getPublishedBlogs(blogs));
}

export function getPostBySlug(slug) {
  if (!slug) return undefined;
  return getPublishedBlogs(blogs).find((blog) => blog.slug === slug);
}

export function getPostsByTag(tagSlug) {
  return getAllPublished().filter((blog) =>
    (blog.tags || []).some((tag) => slugify(tag) === tagSlug)
  );
}

export function getContentStats() {
  const published = getPublishedBlogs(blogs);
  const tags = new Set();
  published.forEach((blog) => (blog.tags || []).forEach((tag) => tags.add(tag)));
  return {
    publishedPosts: published.length,
    totalPosts: blogs.length,
    draftPosts: blogs.length - published.length,
    tags: tags.size,
    newestPost: published.length
      ? sortBlogs(published)[0]?.publishedAt || null
      : null,
  };
}
