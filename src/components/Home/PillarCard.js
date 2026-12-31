import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";
import CategoryPosts from "./CategoryPosts";

// Pillar card (2026 platform spec §2.5): pillar thumbnail (the newest
// published post's banner in the tag, 16/10), pillar title, 1-line
// blurb, then 3 linked essay rows with 48×36 thumbs. All three columns
// equal height (h-full flex flex-col, grid items-stretch); the blurb
// is clamped to one line so the rows start aligned, and the "View all"
// (The no-banner fallback uses bg-primary, not bg-cobalt: white on the
// adaptive dark-mode cobalt is 4.17:1, below the 4.5:1 floor.)
// link is pinned to the card bottom.
const PillarCard = ({ pillar, blogs, leadUrl }) => {
  const newest = (blogs || [])
    .filter((b) => b.isPublished !== false)
    .filter((b) => (b.tags || []).some((t) => slug(t) === slug(pillar.tag)))
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))[0];
  return (
    <article className="group h-full flex flex-col bg-card border border-border rounded-md overflow-hidden hover:border-line-strong transition-colors duration-150">
      {newest?.image?.src ? (
        <Link href={`/categories/${slug(pillar.tag)}`} prefetch={false} className="block relative aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={newest.image.src}
            placeholder="blur"
            blurDataURL={newest.image.blurDataURL}
            alt={pillar.title}
            width={newest.image.width || 800}
            height={newest.image.height || 500}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
          />
        </Link>
      ) : (
        <Link href={`/categories/${slug(pillar.tag)}`} prefetch={false} className="block relative aspect-[16/10] overflow-hidden bg-primary px-5 py-4">
          <span className="font-mr font-semibold text-xl leading-snug text-white">{pillar.title}</span>
        </Link>
      )}
      <div className="flex flex-col flex-1 p-5">
        <Link href={`/categories/${slug(pillar.tag)}`} prefetch={false} className="inline-block">
          <h3 className="title-sweep font-mr font-semibold text-2xl leading-tight text-dark dark:text-light">
            {pillar.title}
          </h3>
        </Link>
        <p className="mt-1 text-base text-ink-soft line-clamp-1 leading-relaxed min-h-[26px]">
          {pillar.blurb}
        </p>
        <div className="mt-4">
          <CategoryPosts blogs={blogs} tag={pillar.tag} limit={3} exclude={leadUrl ? [leadUrl] : []} />
        </div>
        <Link
          href={`/categories/${slug(pillar.tag)}`}
          className="link-sweep mt-auto pt-4 inline-block self-start text-sm font-medium text-cobalt-text"
        >
          View all {pillar.title} essays →
        </Link>
      </div>
    </article>
  );
};

export default PillarCard;
