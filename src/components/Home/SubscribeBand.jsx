"use client";
import React from "react";
import NewsletterForm from "@/src/components/Newsletter/NewsletterForm";

// Get the next issue (Phase 12 spec §3.8): a flat ruled band — NOT
// an ink panel. Two columns on desktop (text left, form right),
// stacked on phone. No subscriber count anywhere. The form is the
// shared NewsletterForm (variant "band": white input, hairline
// border, accent button); success/error states keep the semantic
// emerald/red from Phase 10. This replaces the LeadMagnet ink panel
// (LeadMagnet.js / NewsletterValueProp.js, deleted).
// The two-column gutter uses justify-between — the documented
// allow-list exception in the no-distribution lint (spec §11 guard 1);
// it is a band gutter, not a list distribution.
const SubscribeBand = () => (
  <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Newsletter">
    <div className="border-y border-border py-8">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="w-full md:w-1/2">
          <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light">
            The Signal — one essay a week.
          </h2>
          <p className="mt-2 text-base text-ink-soft leading-relaxed max-w-md">
            Join senior engineers who ship production code. Free, weekly, on Sundays. No count.
          </p>
        </div>
        <div className="w-full md:w-5/12">
          <NewsletterForm variant="band" buttonText="Subscribe" placeholder="you@company.com" buttonAriaLabel="Subscribe to the newsletter at the end of this article" />
        </div>
      </div>
    </div>
  </section>
);

export default SubscribeBand;
