import Link from "next/link";
import React from "react";
import EssayCard from "./EssayCard";
import SectionHeader from "./SectionHeader";

// Start Here (2026 platform spec §2.4, Phase 10 principle 7): fixed
// editorial curation — the three essays a new reader should read
// first, as 3 thumbnail cards (the same EssayCard as Latest Essays).
// Replaces the numbered ruled index entirely. Changes only by
// editorial decision, never by publish date. The Paul Graham-style
// line above the grid names the three essays in order, so the answer
// to "what should I read first?" is in the first screen.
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
    <section id="start-here" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Start here">
      <SectionHeader
        index="02"
        title="Start Here"
        blurb="New to BeyondIT? Read these three first, in order. Each one leaves you able to do something the same day."
      />
      <p className="text-base text-ink-soft leading-relaxed max-w-3xl -mt-2 mb-6">
        Not sure where to begin? Start with{" "}
        {picked.map((blog, i) => (
          <span key={blog.slug}>
            {i > 0 && (i === picked.length - 1 ? ", then " : ", ")}
            <Link href={blog.url} prefetch={false} className="link-sweep font-medium text-accent">
              {blog.title}
            </Link>
          </span>
        ))}
        .
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {picked.map((blog) => (
          <EssayCard key={blog.slug} blog={blog} />
        ))}
      </div>
    </section>
  );
};

export default StartHere;
