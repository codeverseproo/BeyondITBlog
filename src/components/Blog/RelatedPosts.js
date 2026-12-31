// Server component (deliberately NO "use client"): importing the Velite
// corpus here is server-only. As a client component it shipped the whole
// ~7 MB blogs.json (compiled MDX bodies) to every article page.
// Phase 4: rendered as a numbered ruled index, not a three-card grid —
// the Latest Essays grid already does cards, and related reading reads
// better as a list. No thumbnails here either, so no extra image weight.
import React from "react";
import { blogs } from "@/.velite/generated";
import Link from "next/link";
import { format } from "date-fns";

function getRelatedPosts(currentSlug, currentTags, count = 3) {
  if (!currentTags || currentTags.length === 0) return [];

  const scored = blogs
    .filter((b) => b.slug !== currentSlug && b.isPublished !== false)
    .map((b) => {
      const sharedTags = b.tags.filter((t) => currentTags.includes(t));
      return { blog: b, score: sharedTags.length };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return new Date(b.blog.publishedAt) - new Date(a.blog.publishedAt);
    });

  if (scored.length >= count) {
    return scored.slice(0, count).map((s) => s.blog);
  }

  // Fallback: fill with recent posts from same tag, then any recent
  const related = scored.map((s) => s.blog);
  const needed = count - related.length;

  const sameTagRecent = blogs
    .filter(
      (b) =>
        b.slug !== currentSlug &&
        !related.find((r) => r.slug === b.slug) &&
        b.tags.some((t) => currentTags.includes(t))
    )
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
    .slice(0, needed);

  related.push(...sameTagRecent);

  if (related.length < count) {
    const stillNeeded = count - related.length;
    const recentAny = blogs
      .filter(
        (b) =>
          b.slug !== currentSlug && !related.find((r) => r.slug === b.slug)
      )
      .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
      .slice(0, stillNeeded);
    related.push(...recentAny);
  }

  return related;
}

export default function RelatedPosts({ currentSlug, currentTags }) {
  const related = getRelatedPosts(currentSlug, currentTags, 3);

  if (related.length === 0) return null;

  return (
    <section className="w-full mt-16 pt-10 border-t-2 border-dark dark:border-light" aria-label="Continue reading">
      <h2 className="font-mr font-semibold text-[clamp(24px,3vw,32px)] leading-tight tracking-tight text-dark dark:text-light mb-6">
        Continue reading
      </h2>
      <ol>
        {related.map((blog, i) => (
          <li key={blog.slug} className="border-b border-border first:border-t">
            <Link href={`/blogs/${blog.slug}`} className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-4 py-5">
              <span className="font-mr font-semibold text-lg text-cobalt-text" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="title-sweep font-mr font-semibold text-lg sm:text-xl leading-snug text-dark dark:text-light">
                  {blog.title}
                </span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  {format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
                </span>
              </span>
              <span className="text-cobalt-text text-xl transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
