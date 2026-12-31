import { format, parseISO } from "date-fns";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";
import { getAuthor } from "@/src/lib/author";

// Byline row: author (from the central author source, never frontmatter),
// date, read time, tag. No per-article author string anywhere.
const BlogDetails = ({ blog, slug: blogSlug }) => {
  const author = getAuthor();
  const tag = blog.tags?.[0];
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm sm:text-base text-muted-foreground font-medium">
      <Link href={author.url} className="text-foreground font-semibold hover:text-cobalt-text transition-colors">
        {author.name}
      </Link>
      <span className="hidden sm:inline-block text-muted-foreground/50" aria-hidden="true">•</span>
      <time>
        {format(parseISO(blog.publishedAt), "MMM d, yyyy")}
      </time>
      <span className="hidden sm:inline-block text-muted-foreground/50" aria-hidden="true">•</span>
      <div>{blog.readingTime.text}</div>
      {tag && (
        <>
          <span className="hidden sm:inline-block text-muted-foreground/50" aria-hidden="true">•</span>
          <Link href={`/categories/${slug(tag)}`} className="hover:underline text-cobalt-text">
            {tag}
          </Link>
        </>
      )}
    </div>
  );
};

export default BlogDetails;
