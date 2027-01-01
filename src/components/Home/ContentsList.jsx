import { format } from "date-fns";
import Link from "next/link";
import React from "react";
import OptimizedImage from "../Blog/OptimizedImage";
import { slug } from "@/src/utils/slug";

// Contents rows (Phase 12, "The Current Issue" spec §3.2) — the one
// ruled-row format used everywhere a list of essays appears: homepage
// contents, essays index, hubs, related essays. Every row carries a
// real thumbnail from the post's own banner; a missing banner renders
// a solid accent block with the essay's initials in text-on-accent —
// never an empty box, never a shared placeholder, never an empty src.
//
// Layouts:
//   "number" — numbered contents row: [48px number] [text] [96×72 thumb]
//   "date"   — essays index row: [96px mono date] [text] [96×72 thumb]
//   "plain"  — related-essays row: [text] [96×72 thumb], no lead column
// Phone: thumb 72×54, number column 32px, deck hidden (title + meta).
// Rows are content-height with one fixed gap — no spreading a short
// list across a taller neighbour (Phase 11 lesson).

export function essayInitials(title) {
  const words = (title || "").split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "B";
}

export function essayTagLabel(blog) {
  return (blog.tags?.[0] || "Essays").replace(/-/g, " ").toUpperCase();
}

export function essayMetaLine(blog) {
  const parts = [
    essayTagLabel(blog),
    format(new Date(blog.publishedAt), "d MMM yyyy").toUpperCase(),
    (blog.readingTime?.text || "").toUpperCase(),
  ].filter(Boolean);
  return parts.join(" · ");
}

function RowThumb({ blog, className }) {
  if (blog.image?.src) {
    return (
      <span className={`relative block shrink-0 overflow-hidden rounded bg-muted ${className}`}>
        {/* Phase 13: prebuilt 192w thumbnail from the manifest — lazy,
            fixed 96×72, never runtime-optimised. */}
        <OptimizedImage
          blog={blog}
          variant="thumb"
          alt=""
          className="w-full h-full object-cover"
          sizes="96px"
        />
      </span>
    );
  }
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded bg-accent font-mr text-lg font-semibold text-on-accent ${className}`}
      aria-hidden="true"
    >
      {essayInitials(blog.title)}
    </span>
  );
}

const gridCols = {
  number: "grid-cols-[32px_minmax(0,1fr)_72px] sm:grid-cols-[48px_minmax(0,1fr)_96px]",
  date: "grid-cols-[64px_minmax(0,1fr)_72px] sm:grid-cols-[96px_minmax(0,1fr)_96px]",
  plain: "grid-cols-[minmax(0,1fr)_72px] sm:grid-cols-[minmax(0,1fr)_96px]",
};

export function ContentsRow({ blog, layout = "number", number, dateLabel, isCover = false, showDeck = true }) {
  return (
    <Link
      href={blog.url}
      prefetch={false}
      className="group grid items-start gap-4 border-t border-border py-4 last:border-b sm:gap-4"
      aria-label={blog.title}
    >
      {layout === "number" && (
        <span className={`font-mono text-sm pt-0.5 ${isCover ? "text-accent font-medium" : "text-muted-foreground"}`} aria-hidden="true">
          {number}
        </span>
      )}
      {layout === "date" && (
        <span className="font-mono text-xs pt-1 text-muted-foreground">
          {dateLabel || format(new Date(blog.publishedAt), "d MMM yyyy").toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <span className="title-sweep font-mr font-semibold text-[19px] sm:text-xl leading-[1.3] text-dark dark:text-light line-clamp-2">
          {blog.title}
          {isCover && (
            <span className="ml-2 align-middle font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-accent">
              Cover story
            </span>
          )}
        </span>
        {showDeck && (
          <span className="mt-1 hidden sm:block text-[15px] leading-[1.5] text-ink-soft line-clamp-1">
            {blog.description}
          </span>
        )}
        <span className="mt-1 block font-mono text-xs text-muted-foreground">
          {essayMetaLine(blog)}
          {blog.toolkitRepo && <span className="text-accent"> · TOOLKIT</span>}
        </span>
      </span>
      <RowThumb blog={blog} className="w-[72px] h-[54px] sm:w-24 sm:h-[72px]" />
    </Link>
  );
}

// Homepage contents (§3.2): rows 01–06, hairline-separated, newest
// first after the lead. `totalEssays` feeds the "All N essays" link.
// `isThinWeek` adds the archive note: the issue week published one
// essay, so rows 02–06 are the newest earlier essays.
export function ContentsList({ contents, totalEssays, isThinWeek = false }) {
  const rows = (contents || []).slice(0, 6);
  if (rows.length === 0) return null;
  return (
    <div>
      {isThinWeek && (
        <p className="font-mono text-xs text-muted-foreground mb-4">
          ONE ESSAY THIS WEEK — ROWS 02–06 ARE FROM THE ARCHIVE
        </p>
      )}
      <div>
        {rows.map((blog, i) => (
          <ContentsRow
            key={blog.slug}
            blog={blog}
            layout="number"
            number={String(i + 1).padStart(2, "0")}
            isCover={i === 0}
          />
        ))}
      </div>
      {totalEssays != null && (
        <p className="mt-4 text-sm text-muted-foreground">
          <Link href="/categories/all" className="link-sweep font-medium text-accent">
            All {totalEssays} essays →
          </Link>
        </p>
      )}
    </div>
  );
}

export default ContentsList;
