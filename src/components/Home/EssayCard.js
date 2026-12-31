import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

// Essay card — the ONE card (2026 platform spec §1 alignment contract,
// §2.3). Thumbnail 16/10 fixed aspect, object-cover, next/image. Title
// line-clamp-2 with a fixed 2-line min-height, summary line-clamp-2 with
// a fixed 2-line min-height, meta row pinned to the card bottom
// (tag · date · read time, read time from Velite readingTime). Every
// card in a grid is h-full flex flex-col so rows align: thumbnail,
// title and summary heights are all fixed, so the pinned meta row
// lands on the same line across the whole row. If a banner is missing
// the card renders a solid cobalt title block (bg-primary: static
// #2438FF, white on it 6.81:1 in both modes — the adaptive bg-cobalt
// is #5B6CFF in dark mode, 4.17:1 with white text) — never an empty box,
// never a broken image.
const EssayCard = ({ blog }) => {
  const pillar = blog.tags?.[0] || "Essays";
  return (
    <article className="group h-full flex flex-col bg-card border border-border rounded-md overflow-hidden hover:border-line-strong transition-colors duration-150">
      {blog.image?.src ? (
        <Link href={blog.url} prefetch={false} className="block relative aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={blog.image.src}
            placeholder="blur"
            blurDataURL={blog.image.blurDataURL}
            alt={blog.title}
            width={blog.image.width || 800}
            height={blog.image.height || 500}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
          />
        </Link>
      ) : (
        <Link href={blog.url} prefetch={false} className="block relative aspect-[16/10] overflow-hidden bg-primary px-5 py-4">
          <span className="font-mr font-semibold text-xl leading-snug text-white line-clamp-3">
            {blog.title}
          </span>
        </Link>
      )}
      <div className="flex flex-col flex-1 p-5">
        <Link href={blog.url} prefetch={false} className="inline-block">
          {/* 20px/1.3 Archivo 600 (spec §1 type scale). min-h is the
              fixed 2-line height (2 × 26px) so short titles do not
              leave a dead band above the summary. */}
          <h3 className="title-sweep font-semibold text-xl leading-[1.3] text-dark dark:text-light line-clamp-2 min-h-[52px]">
            {blog.title}
          </h3>
        </Link>
        {/* 16px/1.625, 2 lines = 52px fixed height. */}
        <p className="mt-2 text-base text-ink-soft line-clamp-2 leading-relaxed min-h-[52px]">
          {blog.inShort || blog.description}
        </p>
        {/* Meta row, pinned to the card bottom, always in this order:
            tag · date · read time. */}
        <p className="mt-auto pt-4 text-[13px] leading-[1.4] text-muted-foreground">
          <Link href={`/categories/${slug(pillar)}`} prefetch={false} className="font-medium hover:text-cobalt-text">
            {pillar}
          </Link>
          {" · "}
          {format(new Date(blog.publishedAt), "d MMM yyyy")}
          {" · "}
          {blog.readingTime?.text || ""}
        </p>
      </div>
    </article>
  );
};

export default EssayCard;
