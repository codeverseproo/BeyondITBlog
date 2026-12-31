import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";
import SectionHeader from "./SectionHeader";
import { getAuthor } from "@/src/lib/author";

// Lead story slot H2 (spec 03 §3.4): newest signature essay (or the
// featured pin). Bento: a large image on the left, the essay on the
// right — serif display title, 2-line answer, meta, "Read the essay".
// This is the ONLY priority image on the homepage.
const LeadStory = ({ blog }) => {
  if (!blog) return null;
  const pillar = blog.tags?.[0] || "Essays";
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4" aria-label="Latest essay">
      <SectionHeader title="Latest essay" blurb={null} />
      <article className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        <Link href={blog.url} prefetch={false} className="group block lg:col-span-7 relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-muted">
          <Image
            src={blog.image.src}
            placeholder="blur"
            blurDataURL={blog.image.blurDataURL}
            alt={blog.title}
            width={blog.image.width || 1200}
            height={blog.image.height || 675}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            sizes="(max-width: 1024px) 100vw, 700px"
            priority
          />
        </Link>
        <div className="lg:col-span-5 flex flex-col justify-center">
          <Link href={`/categories/${slug(pillar)}`} prefetch={false} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-cobalt-text mb-3">
            <span className="inline-block w-1.5 h-1.5 bg-primary" aria-hidden="true" />
            {pillar}
          </Link>
          <Link href={blog.url} prefetch={false}>
            <h3 className="title-sweep font-mr font-semibold text-[clamp(26px,3vw,36px)] leading-[1.15] tracking-tight text-dark dark:text-light">
              {blog.title}
            </h3>
          </Link>
          {/* Summary is the inShort answer (40-60 words), not the SEO
              description — it tells the reader what they will learn. */}
          <p className="mt-4 text-lg text-ink-soft leading-relaxed line-clamp-3">
            {blog.inShort || blog.description}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            By <Link href={getAuthor().url} className="font-medium text-foreground hover:text-cobalt-text">{getAuthor().name}</Link>
            {" · "}{format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-5">
            <Link
              href={blog.url}
              className="inline-flex items-center justify-center min-h-12 px-6 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primaryDark transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cobalt-text focus:ring-offset-2"
            >
              Read the essay
            </Link>
            {blog.toolkitRepo && (
              <a href={blog.toolkitRepo} target="_blank" rel="noopener noreferrer" className="link-sweep text-cobalt-text font-semibold text-sm">
                Get the toolkit
              </a>
            )}
          </div>
        </div>
      </article>
    </section>
  );
};

export default LeadStory;
