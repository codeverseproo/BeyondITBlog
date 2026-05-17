"use client";

import React, { useState, useCallback } from "react";
import { blogs } from "@/.velite/generated";
import Image from "next/image";
import Link from "next/link";
import { slug as slugify } from "@/src/utils/slug";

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
    <section className="w-full mt-16 pt-12 border-t border-dark/10 dark:border-light/10">
      <h3 className="text-2xl font-bold text-dark dark:text-light mb-8">
        Continue Reading
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {related.map((blog) => (
          <article
            key={blog.slug}
            className="group flex flex-col bg-light/50 dark:bg-dark/50 border border-dark/10 dark:border-light/10 rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
          >
            <Link href={`/blogs/${blog.slug}`} className="block relative aspect-[16/10] overflow-hidden">
              <Image
                src={blog.image.src}
                alt={blog.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-500"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              />
            </Link>
            <div className="p-4 flex flex-col flex-grow">
              <div className="flex flex-wrap gap-2 mb-3">
                {blog.tags.slice(0, 2).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs font-medium px-2.5 py-1 rounded-full bg-accent/10 dark:bg-accentDark/10 text-accent dark:text-accentDark"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h4 className="text-base font-semibold text-dark dark:text-light leading-snug mb-2 line-clamp-2 group-hover:text-accent dark:group-hover:text-accentDark transition-colors">
                <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
              </h4>
              <p className="text-sm text-muted-foreground dark:text-gray-400 line-clamp-2 mb-3 flex-grow">
                {blog.description}
              </p>
              <div className="flex items-center justify-between text-xs text-muted-foreground dark:text-gray-500 mt-auto">
                <span>{blog.readingTime?.text || ""}</span>
                <span>
                  {new Date(blog.publishedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
