import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

// Essay card (spec 02 §2.6): image 16:9, pillar label, serif title,
// 2-line excerpt, meta row. Hover: image scales 1.03 inside its frame
// (no layout shift — the frame is fixed aspect), title gains a cobalt
// underline sweep, border darkens. Images here are always lazy — the
// lead story is the only priority image on the homepage.
const EssayCard = ({ blog, index }) => {
  const pillar = blog.tags?.[0] || "Essays";
  return (
    <article className="group flex flex-col bg-card border border-border rounded-md overflow-hidden hover:border-line-strong transition-colors duration-150">
      <Link href={blog.url} prefetch={false} className="block relative aspect-[16/9] overflow-hidden bg-muted">
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt={blog.title}
          width={blog.image.width || 800}
          height={blog.image.height || 450}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
        />
      </Link>
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-baseline gap-3 mb-2">
          {typeof index === "number" && (
            <span className="font-mr font-semibold text-sm text-cobalt-text" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
          )}
          <Link href={`/categories/${slug(pillar)}`} prefetch={false} className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-cobalt-text">
            <span className="inline-block w-1.5 h-1.5 bg-primary" aria-hidden="true" />
            {pillar}
          </Link>
        </div>
        <Link href={blog.url} prefetch={false} className="inline-block">
          <h3 className="title-sweep font-mr font-semibold text-xl leading-snug text-dark dark:text-light">
            {blog.title}
          </h3>
        </Link>
        <p className="mt-2 text-base text-ink-soft line-clamp-2 leading-relaxed">
          {blog.inShort || blog.description}
        </p>
        {/* The meta row used to be pinned to the card bottom with
            mt-auto: on equal-height rows, cards with short titles got a
            large dead gap between the summary text and the date. It now
            follows the summary with a fixed gap, so no card has an
            empty band between text and meta. */}
        <p className="mt-4 text-sm text-muted-foreground">
          {format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
        </p>
      </div>
    </article>
  );
};

export default EssayCard;
