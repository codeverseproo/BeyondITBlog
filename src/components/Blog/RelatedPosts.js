// Server component (deliberately NO "use client"): importing the Velite
// corpus here is server-only. As a client component it shipped the whole
// ~7 MB blogs.json (compiled MDX bodies) to every article page.
// Phase 12 spec §4: Related essays are ruled rows in the contents-row
// format (number-less, 96×72 thumb, title, deck, meta) — not cards.
import React from "react";
import { blogs } from "@/.velite/generated";
import { ContentsRow } from "@/src/components/Home/ContentsList";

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
    <section className="w-full mt-16 pt-10 border-t border-border" aria-label="Continue reading">
      <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light mb-6">
        Continue reading
      </h2>
      <div>
        {related.map((blog) => (
          <ContentsRow key={blog.slug} blog={blog} layout="plain" />
        ))}
      </div>
    </section>
  );
}
