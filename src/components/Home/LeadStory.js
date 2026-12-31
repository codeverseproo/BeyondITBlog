import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

// Lead feature card (2026 platform spec §2.2, shared with hubs): the
// lead essay as a feature card — thumbnail 16/9 on top, tag + date +
// read time, Newsreader headline, 2-line summary, "Read the essay →".
// This is the ONLY priority image on the homepage. The no-banner
// fallback uses bg-primary (static #2438FF) for the same reason as
// EssayCard: white on adaptive bg-cobalt is 4.17:1 in dark mode. `headingLevel`
// "h1" is the homepage hero (the page's single H1); hubs render it
// as an h2 under the hub title. h-full so it stretches to match the
// "Inside this issue" column beside it.
const LeadStory = ({ blog, headingLevel = "h2", size = "standard" }) => {
  if (!blog) return null;
  const pillar = blog.tags?.[0] || "Essays";
  const Heading = headingLevel === "h1" ? "h1" : "h2";
  const headlineClass =
    size === "hero"
      ? "text-[clamp(36px,4.5vw,56px)] leading-[1.05]"
      : "text-[clamp(28px,3vw,36px)] leading-[1.15]";
  return (
    <article className="group h-full flex flex-col bg-card border border-border rounded-md overflow-hidden shadow-sm">
      {blog.image?.src ? (
        <Link href={blog.url} prefetch={false} className="block relative aspect-[16/9] overflow-hidden bg-muted">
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
        <Link href={blog.url} prefetch={false} className="block relative aspect-[16/9] overflow-hidden bg-primary px-6 py-6">
          <span className="font-mr font-semibold text-2xl leading-snug text-white line-clamp-3">
            {blog.title}
          </span>
        </Link>
      )}
      <div className="flex flex-col flex-1 p-6">
        <p className="text-[13px] leading-[1.4] text-muted-foreground mb-3">
          <Link href={`/categories/${slug(pillar)}`} prefetch={false} className="font-medium hover:text-cobalt-text">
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
        <p className="mt-3 text-base sm:text-lg text-ink-soft leading-relaxed line-clamp-2">
          {blog.inShort || blog.description}
        </p>
        <div className="mt-auto pt-5 flex flex-wrap items-center gap-5">
          <Link
            href={blog.url}
            className="inline-flex items-center justify-center min-h-11 px-5 rounded-md bg-primary text-white font-semibold text-sm hover:bg-primaryDark transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cobalt-text focus:ring-offset-2"
          >
            Read the essay →
          </Link>
          {blog.toolkitRepo && (
            <a href={blog.toolkitRepo} target="_blank" rel="noopener noreferrer" className="link-sweep text-cobalt-text font-semibold text-sm">
              Get the toolkit
            </a>
          )}
        </div>
      </div>
    </article>
  );
};

export default LeadStory;
