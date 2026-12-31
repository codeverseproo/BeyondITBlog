import Link from "next/link";
import React from "react";

// Start Here (Phase 12 spec §3.3): one ruled line, not a section —
// the three essays a new reader should read first, named in order.
// Fixed editorial curation (START_HERE_SLUGS, carried over from
// Phase 10); it changes only by editorial decision, never by publish
// date. Idea 01, the Claude Opus/Stanford essay, is not in the repo;
// when it publishes and is pinned, it goes first here.
export const START_HERE_SLUGS = [
  "ai-agent-backpressure-guide",
  "ai-security-guardrail-vulnerability",
  "7-reasons-top-engineering-teams-are-ditching-mcp",
];

const StartHereLine = ({ blogs }) => {
  const picked = START_HERE_SLUGS
    .map((slug) => (blogs || []).find((b) => b.slug === slug && b.isPublished !== false))
    .filter(Boolean);
  if (picked.length === 0) return null;
  return (
    <section id="start-here" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Start here">
      <div className="border-y border-border py-5">
        <p className="text-base text-ink-soft leading-relaxed max-w-[720px]">
          New to BeyondIT? Start with{" "}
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
      </div>
    </section>
  );
};

export default StartHereLine;
