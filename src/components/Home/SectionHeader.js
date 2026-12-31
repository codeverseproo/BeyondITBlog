import Link from "next/link";
import React from "react";

// Editorial section header (Phase 10): a small muted index number, a
// Newsreader H2 (28px/1.15), one hairline, and an optional text link.
// mb-6 — never mb-8+. No all-caps kicker, no ghost-outline numeral.
// The rule is the single hairline colour (border-border), not the old
// 2px ink rule; the index numeral is muted, not accent — the accent
// is rationed to links, the subscribe button, active states and the
// framework highlight.
const SectionHeader = ({ index, title, blurb, href, linkLabel }) => (
  <div className="border-b border-border pb-4 mb-6">
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light">
        {index && (
          <span className="text-muted-foreground text-[0.65em] font-bold mr-3 align-baseline" aria-hidden="true">
            {index}
          </span>
        )}
        {title}
      </h2>
      {href && linkLabel && (
        <Link
          href={href}
          className="link-sweep shrink-0 text-sm font-medium text-accent whitespace-nowrap"
        >
          {linkLabel} →
        </Link>
      )}
    </div>
    {blurb && <p className="mt-2 text-base text-muted-foreground max-w-2xl">{blurb}</p>}
  </div>
);

export default SectionHeader;
