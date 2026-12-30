import { format } from "date-fns";
import Link from "next/link";
import React from "react";

// Framework from the latest essay (spec 03 §3.5, H4). Reads ONLY the
// lead article's frontmatter. If framework/frameworkShort/
// frameworkSteps are missing, the section is omitted entirely — no
// empty panel, no placeholder. Flat cobalt panel, white text, volt
// PASS pill only when a result is present (one volt emphasis per view).
const FrameworkPanel = ({ blog }) => {
  if (!blog || !blog.framework || !blog.frameworkShort || !blog.frameworkSteps?.length) {
    return null;
  }
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8" aria-label="Framework from the latest essay">
      <p className="text-sm font-medium text-white/70 mb-4">
        Framework from the latest essay
      </p>
      <div className="rounded-lg bg-cobalt text-white p-6 md:p-8">
        <h2 className="font-mr text-2xl md:text-[28px] font-bold leading-tight">{blog.framework}</h2>
        <p className="mt-3 text-lg text-white/90 leading-relaxed max-w-2xl">{blog.frameworkShort}</p>
        <ol className="mt-6 space-y-3">
          {blog.frameworkSteps.map((step, i) => (
            <li key={i} className="flex items-start gap-3 rounded-lg border border-white/20 bg-white/10 px-4 py-3">
              <span className="font-semibold shrink-0" aria-hidden="true">{i + 1}.</span>
              <span className="text-base">{step}</span>
            </li>
          ))}
        </ol>
        {blog.frameworkResult && (
          <p className="mt-6 text-base text-white/90 flex flex-wrap items-center gap-3">
            <span className="inline-block w-2 h-2 bg-volt shrink-0" aria-hidden="true" />
            <span><strong className="font-semibold">Pass.</strong> {blog.frameworkResult}</span>
          </p>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link href={`${blog.url}#framework`} className="text-white font-semibold text-sm underline hover:no-underline">
            Read the full framework
          </Link>
          {blog.toolkitRepo && (
            <a href={blog.toolkitRepo} target="_blank" rel="noopener noreferrer" className="text-white font-semibold text-sm underline hover:no-underline">
              Get the toolkit
            </a>
          )}
        </div>
        <p className="mt-6 text-sm text-white/70">
          From: {blog.title} · {format(new Date(blog.publishedAt), "d MMM yyyy")}
        </p>
      </div>
    </section>
  );
};

export default FrameworkPanel;
