import Link from "next/link";
import React from "react";

// Editorial section header (2026 platform spec §5): a small cobalt
// index number, a Newsreader H2 (28px/1.15), a 1px rule, and an
// optional text link. mb-6 — never mb-8+. No all-caps kicker, no
// ghost-outline numeral.
const SectionHeader = ({ index, title, blurb, href, linkLabel }) => (
  <div className="border-b-2 border-dark dark:border-light pb-4 mb-6">
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light">
        {index && (
          <span className="text-cobalt-text text-[0.65em] font-bold mr-3 align-baseline" aria-hidden="true">
            {index}
          </span>
        )}
        {title}
      </h2>
      {href && linkLabel && (
        <Link
          href={href}
          className="link-sweep shrink-0 text-sm font-medium text-cobalt-text whitespace-nowrap"
        >
          {linkLabel} →
        </Link>
      )}
    </div>
    {blurb && <p className="mt-2 text-base text-muted-foreground max-w-2xl">{blurb}</p>}
  </div>
);

export default SectionHeader;
