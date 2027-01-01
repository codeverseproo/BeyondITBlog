import { format } from "date-fns";
import Link from "next/link";
import React from "react";
import OptimizedImage from "../Blog/OptimizedImage";
import { essayTagLabel } from "./ContentsList";

// The cover (Phase 12 spec §3.1): the lead essay as the cover story of
// the current issue. Full-width banner 16:9 desktop / 16:10 phone,
// object-cover, centred — never cropped tighter than 16:10; a banner
// narrower than the container is centred on a solid ink panel, never
// stretched. The solid surface title panel overlaps the image's lower
// edge by exactly --cover-overlap (64px desktop / 32px phone) —
// no scrim, no gradient, no shadow. No banner at all → a solid ink
// panel with the title in paper text, never an empty frame.
// This H1 is the homepage's single H1.

const IssueCover = ({ issue, lead }) => {
  if (!lead || !issue) return null;
  const narrow = lead.image?.width && lead.image.width < 1200;
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 lg:pt-10" aria-label="Current issue cover">
      {lead.image?.src ? (
        <div className="relative w-full overflow-hidden bg-[#1B1A17]">
          {/* Phase 13: prebuilt AVIF/WebP cover from the manifest — no
              runtime optimisation. This is the homepage's only priority
              image. */}
          <OptimizedImage
            blog={lead}
            variant="cover"
            alt={lead.imageAlt || lead.title}
            className={
              narrow
                ? "mx-auto h-auto max-w-full"
                : "aspect-[16/10] sm:aspect-[16/9] w-full object-cover object-center"
            }
            sizes="(max-width: 1024px) 100vw, 1200px"
            priority
          />
        </div>
      ) : (
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-[#1B1A17] flex items-center justify-center px-6">
          <p className="font-mr font-semibold text-2xl sm:text-3xl leading-snug text-[#F2EFE9] text-center max-w-2xl">
            {lead.title}
          </p>
        </div>
      )}

      {/* Title panel: solid surface, 1px hairline border, overlapping
          the cover image by --cover-overlap. Inline style (not a
          Tailwind arbitrary value) so the cover-contract test can
          assert the exact overlap. */}
      <div
        className="relative z-10 mx-auto max-w-[880px] bg-card border border-border px-5 py-5 sm:p-8"
        style={{ marginTop: "calc(-1 * var(--cover-overlap))" }}
        data-cover-panel
      >
        <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
          The feature — Issue Nº {issue.number}
        </p>
        <h1 className="font-mr font-semibold text-[clamp(34px,5vw,60px)] leading-[1.05] tracking-[-0.015em] text-dark dark:text-light mt-3">
          {lead.title}
        </h1>
        <p className="mt-4 text-lg leading-[28px] text-ink-soft line-clamp-2">
          {lead.inShort || lead.description}
        </p>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground">
          By Hitesh Singh Solanki · {format(new Date(lead.publishedAt), "d MMM yyyy").toUpperCase()} ·{" "}
          {(lead.readingTime?.text || "").toUpperCase()} · {essayTagLabel(lead)}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link
            href={lead.url}
            className="inline-flex items-center justify-center min-h-11 px-5 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
          >
            Read the essay →
          </Link>
          <a href="#contents" className="link-sweep text-sm font-medium text-ink-soft">
            See what&rsquo;s in this issue ↓
          </a>
        </div>
      </div>

      <p className="mt-6 text-center text-[15px] text-ink-soft">
        Issue Nº {issue.number} contains {issue.contents.length}{" "}
        {issue.contents.length === 1 ? "essay" : "essays"}
        {issue.contents.length > 1
          ? ` — the feature, plus ${issue.contents.length - 1} more below.`
          : "."}
      </p>
    </section>
  );
};

export default IssueCover;
