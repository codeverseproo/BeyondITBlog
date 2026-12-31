import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import SectionHeader from "./SectionHeader";

// Best of BeyondIT (Phase 10, research principle 7): the curated
// entry point is not only newest-first. Start Here names the three
// essays to read first; this is the evergreen best-of row — three
// durable essays, as dated thumbnail rows (not a second set of cards,
// so the homepage does not repeat the same three covers). Editorial
// curation, fixed by decision — it changes only when the editors
// choose a new best-of, never by publish date. Every row carries a
// real thumbnail; a missing banner renders a solid accent block,
// never an empty box.
const BEST_OF_SLUGS = [
  "Replace-Your-Entire-React-App-with-20-Lines-of-HTMX-A-Step-by-Step-Guide",
  "8KB-of-Magic-How-Alpine-js-Creates-Perfect-Dropdowns-for-Static-Sites",
  "Learn-Anything-Faster-Stop-Wasting-Study-Effort",
];

const BestOf = ({ blogs }) => {
  const picked = BEST_OF_SLUGS
    .map((slug) => (blogs || []).find((b) => b.slug === slug && b.isPublished !== false))
    .filter(Boolean);
  if (picked.length === 0) return null;
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Best of BeyondIT">
      <SectionHeader
        title="Best of BeyondIT"
        blurb="The essays readers keep coming back to — evergreen, not just new."
      />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {picked.map((blog) => (
          <Link key={blog.slug} href={blog.url} prefetch={false} className="group flex items-center gap-4">
            {blog.image?.src ? (
              <span className="relative block w-16 h-12 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image
                  src={blog.image.src}
                  placeholder="blur"
                  blurDataURL={blog.image.blurDataURL}
                  alt=""
                  width={64}
                  height={48}
                  className="w-full h-full object-cover"
                  sizes="64px"
                />
              </span>
            ) : (
              <span className="block w-16 h-12 shrink-0 rounded-md bg-accent" aria-hidden="true" />
            )}
            <span className="min-w-0">
              <span className="title-sweep block text-[15px] font-semibold leading-snug text-dark dark:text-light line-clamp-2">
                {blog.title}
              </span>
              <span className="mt-1 block text-xs text-muted-foreground">
                {format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default BestOf;
