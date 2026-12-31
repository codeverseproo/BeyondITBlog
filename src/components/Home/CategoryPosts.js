// components/Home/CategoryPosts.js
import React from "react";
import Image from "next/image";
import { format } from "date-fns";
import Link from "next/link";
import { slug } from "@/src/utils/slug";
import { sortBlogs } from "@/src/utils";

// Thumbnail rows (2026 platform spec §5): 48×36 thumb + title + date,
// used in pillar cards and hubs. Every row has a thumbnail — a missing
// banner renders a solid accent block, never an empty box. Rows are
// fixed height (thumb + padding), so columns of rows align.
const TAG_ALIASES = {
  ai: "ai-and-agents",
  frontend: "web-dev",
  systems: "backend-systems",
  engineering: "software-engineering",
};

const CategoryPosts = ({ blogs, tag, limit = 3, exclude = [] }) => {
  const tagSlug = TAG_ALIASES[slug(tag)] || slug(tag);

  const filtered = (blogs || [])
    .filter((blog) => blog.isPublished !== false)
    .filter(
      (blog) =>
        (blog.tags || []).some((t) => slug(t) === tagSlug) &&
        !exclude.includes(blog.url)
    );

  if (filtered.length === 0) return null;

  const sortedBlogs = sortBlogs(filtered).slice(0, limit);

  return (
    <div className="flex flex-col w-full">
      {sortedBlogs.map((blog) => (
        <Link key={blog.slug} href={blog.url} prefetch={false} className="group flex items-center gap-3 py-3 border-b border-border last:border-b-0">
          {blog.image?.src ? (
            <span className="relative block w-12 h-9 shrink-0 overflow-hidden rounded-md bg-muted">
              <Image
                src={blog.image.src}
                placeholder="blur"
                blurDataURL={blog.image.blurDataURL}
                alt=""
                width={48}
                height={36}
                className="w-full h-full object-cover"
                sizes="48px"
              />
            </span>
          ) : (
            <span className="block w-12 h-9 shrink-0 rounded-md bg-accent" aria-hidden="true" />
          )}
          <span className="min-w-0">
            <span className="title-sweep block text-sm font-medium leading-snug text-dark dark:text-light line-clamp-2">
              {blog.title}
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {format(new Date(blog.publishedAt), "d MMM yyyy")}
            </span>
          </span>
        </Link>
      ))}
    </div>
  );
};

export default CategoryPosts;
