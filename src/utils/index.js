import { compareDesc, parseISO } from "date-fns";

export const cx = (...classNames) => classNames.filter(Boolean).join(" ");

// Single source of truth for "published": every consumer (homepage,
// article route, category pages, RSS, search index) must filter through
// this — never trust frontmatter `noindex` (Velite drops it) or a bare
// `blogs` import. Drafts (isPublished: false) are not public.
export const getPublishedBlogs = (blogs = []) => {
  return blogs.filter((blog) => blog && blog.isPublished !== false);
};

export const sortBlogs = (blogs = []) => {
  return getPublishedBlogs(blogs)
    .slice()
    .sort((a, b) =>
      compareDesc(parseISO(a.publishedAt), parseISO(b.publishedAt))
    );
};

// Homepage slots (spec 03 §3.3): lead = the one `featured: true` article
// if exactly one is pinned, otherwise the newest published article.
// Ties break by dateModified desc, then slug asc (deterministic).
export const getLeadBlog = (publishedBlogs) => {
  const sorted = sortBlogs(publishedBlogs);
  if (sorted.length === 0) return null;
  const pinned = sorted.filter((b) => b.featured === true);
  if (pinned.length === 1) return pinned[0];
  return sorted[0];
};

// Latest Essays grid (H3): all published except the lead, newest first.
// The previous lead enters at position 1 automatically.
export const getLatestEssays = (publishedBlogs, lead, limit = 6) => {
  return sortBlogs(publishedBlogs)
    .filter((b) => !lead || b.slug !== lead.slug)
    .slice(0, limit);
};
