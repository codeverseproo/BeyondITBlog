// components/Home/CategoryPosts.js
import React from "react";
import BlogLayoutThree from "../Blog/BlogLayoutThree";
import { slug } from "@/src/utils/slug";
import Link from "next/link";
import { sortBlogs } from "@/src/utils";

// Aliases so a section label never silently matches nothing: the real
// tag slugs in content/ are ai-and-agents / web-dev / backend-systems /
// software-engineering. Matching is case-insensitive via slug().
const TAG_ALIASES = {
  ai: "ai-and-agents",
  frontend: "web-dev",
  systems: "backend-systems",
  engineering: "software-engineering",
};

const CategoryPosts = ({ blogs, tag, title, limit = 3, exclude = [], compact = false }) => {
  const tagSlug = TAG_ALIASES[slug(tag)] || slug(tag);

  const filtered = (blogs || [])
    .filter((blog) => blog.isPublished !== false)
    .filter(
      (blog) =>
        (blog.tags || []).some((t) => slug(t) === tagSlug) &&
        !exclude.includes(blog.url)
    )


  if (filtered.length === 0) return null;

  const sortedBlogs = sortBlogs(filtered).slice(0, limit);;

  const list = (
    <div className="flex flex-col w-full">
      {sortedBlogs.map((blog, index) => (
        <BlogLayoutThree key={index} blog={blog} />
      ))}
      <Link
        href={`/categories/${tagSlug}`}
        className="link-sweep font-medium text-cobalt-text text-sm mt-5 self-start"
      >
        View all {title || tagSlug} essays →
      </Link>
    </div>
  );

  if (compact) return list;

  return (
    <section className="w-full px-4 sm:px-0 flex flex-col text-dark dark:text-light">
      <div className="w-full flex items-center justify-between border-b pb-3 border-dark/10 dark:border-light/10 mb-6">
        <h2 className="font-bold capitalize text-lg md:text-xl text-dark dark:text-light">
          {title}
        </h2>
        <Link
          href={`/categories/${tagSlug}`}
          className="font-medium text-dark/60 dark:text-light/60 hover:text-dark dark:hover:text-light transition-colors text-sm"
        >
          See All
        </Link>
      </div>
      {list}
    </section>
  );
};

export default CategoryPosts;

