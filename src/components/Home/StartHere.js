import { format } from "date-fns";
import Link from "next/link";
import React from "react";
import SectionHeader from "./SectionHeader";

// Start Here (spec 03 §3.4 H5): fixed editorial curation — the three
// essays a new reader should read first. Rendered as a numbered ruled
// index, not a three-card grid: number, serif title, one-line answer,
// meta, arrow. Changes only by editorial decision, never by publish date.
const START_HERE_SLUGS = [
  "ai-agent-backpressure-guide",
  "ai-security-guardrail-vulnerability",
  "7-reasons-top-engineering-teams-are-ditching-mcp",
];

const StartHere = ({ blogs }) => {
  const picked = START_HERE_SLUGS
    .map((slug) => (blogs || []).find((b) => b.slug === slug && b.isPublished !== false))
    .filter(Boolean);
  if (picked.length === 0) return null;
  return (
    <section id="start-here" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10" aria-label="Start here">
      <SectionHeader
        index="02"
        title="Start Here"
        blurb="New to BeyondIT? Read these three first, in order. Each one leaves you able to do something the same day."
      />
      <ol>
        {picked.map((blog, i) => (
          <li key={blog.slug} className="border-b border-border first:border-t">
            <Link href={blog.url} prefetch={false} className="group grid grid-cols-[auto_1fr_auto] items-baseline gap-4 sm:gap-6 py-5 sm:py-6">
              <span className="font-mr font-semibold text-2xl sm:text-3xl text-primary" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="title-sweep font-mr font-semibold text-xl sm:text-2xl leading-snug text-dark dark:text-light">
                  {blog.title}
                </span>
                <span className="mt-1 block text-base text-dark/60 dark:text-light/60 line-clamp-2 leading-relaxed">
                  {blog.description}
                </span>
                <span className="mt-2 block text-sm text-muted-foreground">
                  {format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
                </span>
              </span>
              <span className="text-primary text-xl transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true">
                →
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default StartHere;
