import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

// Lead feature card (2026 platform spec §2.2, shared with hubs): the
// lead essay as a feature card — thumbnail 16/10 on top, tag + date +
// read time, Newsreader headline, 2-line summary, "Read the essay →".
// This is the ONLY priority image on the homepage. The no-banner
// fallback uses bg-accent (static #C7350B) for the same reason as
// EssayCard: white on adaptive bg-accent is 4.17:1 in dark mode. `headingLevel`
// "h1" is the homepage hero (the page's single H1); hubs render it
// as an h2 under the hub title. The card is exactly as tall as its
// content — no h-full stretch, nothing beside it is stretched to
// match it either.
const LeadStory = ({ blog, headingLevel = "h2", size = "standard" }) => {
  if (!blog) return null;
  const pillar = blog.tags?.[0] || "Essays";
  const Heading = headingLevel === "h1" ? "h1" : "h2";
  const headlineClass =
    size === "hero"
      ? "text-[clamp(32px,4vw,48px)] leading-[1.05]"
      : "text-[clamp(28px,3vw,36px)] leading-[1.15]";
  return (
    <article className="group flex flex-col bg-card border border-border rounded-md overflow-hidden shadow-sm">
      {blog.image?.src ? (
        <Link href={blog.url} prefetch={false} className="block relative aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={blog.image.src}
            placeholder="blur"
            blurDataURL={blog.image.blurDataURL}
            alt={blog.title}
            width={blog.image.width || 1200}
            height={blog.image.height || 675}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            sizes="(max-width: 1024px) 100vw, 800px"
            priority={size === "hero"}
          />
        </Link>
      ) : (
        <Link href={blog.url} prefetch={false} className="block relative aspect-[16/10] overflow-hidden bg-accent px-6 py-6">
          <span className="font-mr font-semibold text-2xl leading-snug text-white line-clamp-3">
            {blog.title}
          </span>
        </Link>
      )}
      <div className="flex flex-col p-5">
        <p className="text-[13px] leading-[1.4] text-muted-foreground mb-3">
          <Link href={`/categories/${slug(pillar)}`} prefetch={false} className="font-medium hover:text-accent">
            {pillar}
          </Link>
          {" · "}
          {format(new Date(blog.publishedAt), "d MMM yyyy")}
          {" · "}
          {blog.readingTime?.text || ""}
        </p>
        <Link href={blog.url} prefetch={false} className="inline-block">
          <Heading className={`title-sweep font-mr font-semibold tracking-[-0.015em] text-dark dark:text-light ${headlineClass}`}>
            {blog.title}
          </Heading>
        </Link>
        {/* Summary is the inShort field, clamped to 2 lines — the
            clamp cuts at a word boundary with an ellipsis, it is not
            a truncated description. */}
        <p className="mt-3 text-base sm:text-lg text-ink-soft leading-relaxed line-clamp-2">
          {blog.inShort || blog.description}
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-5">
          <Link
            href={blog.url}
            className="inline-flex items-center justify-center min-h-11 px-5 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            Read the essay →
          </Link>
          {blog.toolkitRepo && (
            <a href={blog.toolkitRepo} target="_blank" rel="noopener noreferrer" className="link-sweep text-accent font-semibold text-sm">
              Get the toolkit
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default LeadStory;
