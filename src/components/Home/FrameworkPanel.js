import { format } from "date-fns";
import Link from "next/link";
import React from "react";

// Framework from the latest essay (spec 03 §3.5, H4). Reads ONLY the
// lead article's frontmatter. If framework/frameworkShort/
// frameworkSteps are missing, the section is omitted entirely — no
// empty panel, no placeholder.
//
// Phase 6 rebuild: the old version was a flat cobalt panel with
// white/70 text (4.0:1 at 14px — FAIL) and white/90 body copy on a
// saturated blue field, which read as a loud ad block, not an essay
// feature. The panel is now a paper card with a cobalt left border:
// ink text (17.2:1), cobalt heading text (6.4:1 light, 7.9:1 dark),
// volt kept to ONE square marker. Same content, readable at a glance.
const FrameworkPanel = ({ blog }) => {
  if (!blog || !blog.framework || !blog.frameworkShort || !blog.frameworkSteps?.length) {
    return null;
  }
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-label="Framework from the latest essay">
      <div className="rounded-lg bg-card border border-border border-l-4 border-l-cobalt p-6 md:p-8">
        <p className="flex items-center gap-2 text-sm font-semibold text-cobalt-text mb-3">
          <span className="inline-block w-2 h-2 bg-volt" aria-hidden="true" />
          Framework from the latest essay
        </p>
        <h2 className="font-mr text-2xl md:text-[28px] font-bold leading-tight text-dark dark:text-light">{blog.framework}</h2>
        <p className="mt-3 text-lg text-ink-soft leading-relaxed max-w-2xl">{blog.frameworkShort}</p>
        <ol className="mt-6 space-y-3">
          {blog.frameworkSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 rounded-lg border border-border bg-muted px-4 py-3">
              <span className="font-mr font-semibold text-cobalt-text shrink-0" aria-hidden="true">{i + 1}.</span>
              <span className="text-base text-dark dark:text-light leading-relaxed">{step}</span>
            </li>
          ))}
        </ol>
        {blog.frameworkResult && (
          <p className="mt-6 text-base text-ink-soft flex flex-wrap items-start gap-3">
            <span className="inline-block w-2 h-2 bg-volt shrink-0 mt-2" aria-hidden="true" />
            <span><strong className="font-semibold text-dark dark:text-light">Result.</strong> {blog.frameworkResult}</span>
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link href={`${blog.url}#framework`} className="link-sweep text-cobalt-text font-semibold text-sm">
            Read the full framework
          </Link>
          {blog.toolkitRepo && (
            <a href={blog.toolkitRepo} target="_blank" rel="noopener noreferrer" className="link-sweep text-cobalt-text font-semibold text-sm">
              Get the toolkit
            </a>
          )}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          From: {blog.title} · {format(new Date(blog.publishedAt), "d MMM yyyy")}
        </p>
      </div>
    </section>
  );
};

export default FrameworkPanel;
