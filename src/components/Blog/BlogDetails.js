import { format, parseISO } from "date-fns";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

const BlogDetails = ({ blog, slug: _blogSlug }) => {
  return (
    <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm sm:text-base text-dark/60 dark:text-light/60 font-medium">
      <time className="">
        {format(parseISO(blog.publishedAt), "MMM d, yyyy")}
      </time>
      <span className="hidden sm:inline-block text-dark/30 dark:text-light/30">•</span>
      <div className="">{blog.readingTime.text}</div>
      <span className="hidden sm:inline-block text-dark/30 dark:text-light/30">•</span>
      <Link href={`/categories/${slug(blog.tags[0])}`} className="hover:underline text-accent dark:text-accentDark">
        {blog.tags[0]}
      </Link>
    </div>
  );
};

export default BlogDetails;
