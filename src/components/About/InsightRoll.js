import React from "react";

// Static insight strip (was a marquee — removed per the Ink & Signal
// spec: nothing moves unless the reader asked it to move). Phase 10:
// was a full-width solid accent strip; the accent is rationed to
// links, the subscribe button, active states and the framework
// highlight, so the strip is now a quiet hairline-separated band.
const InsightRoll = ({ insights }) => {
  if (!insights?.length) return null;
  return (
    <div className="w-full bg-card border-y border-border text-ink-soft">
      <ul className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 font-semibold text-sm sm:text-base list-none">
        {insights.map((text, index) => (
          <li key={index}>{text}</li>
        ))}
      </ul>
    </div>
  );
};

export default InsightRoll;
