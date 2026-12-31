import { format, parseISO } from "date-fns";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

const BlogDetails = ({ blog, slug: blogSlug }) => {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base text-dark/60 dark:text-light/60 font-medium">
      <Link href="/about" className="text-dark dark:text-light font-semibold hover:text-cobalt-text transition-colors">
        HiteshSingh Solanki
      </Link>
      <span className="hidden sm:inline-block text-dark/30 dark:text-light/30">•</span>
      <time>
        {format(parseISO(blog.publishedAt), "MMM d, yyyy")}
      </time>
      <span className="hidden sm:inline-block text-dark/30 dark:text-light/30">•</span>
      <div>{blog.readingTime.text}</div>
      <span className="hidden sm:inline-block text-dark/30 dark:text-light/30">•</span>
      <Link href={`/categories/${slug(blog.tags[0])}`} className="hover:underline text-cobalt-text dark:text-cobalt-text">
        {blog.tags[0]}
      </Link>
    </div>
  );
};

export default BlogDetails;
