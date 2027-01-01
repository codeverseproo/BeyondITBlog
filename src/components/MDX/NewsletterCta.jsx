import NewsletterForm from "../Newsletter/NewsletterForm";

export default function NewsletterCta() {
  return (
    <aside
      aria-label="Newsletter signup"
      className="not-prose w-full bg-accent-tint p-6 sm:p-8 rounded-md border border-border my-10"
    >
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
        {/* Phase 14: this is an H2, not an H3 — the card sits between
            the H1 and the first body H2, and an H3 there skipped a
            level (PageSpeed Insights: "Heading elements are not in a
            sequentially-descending order"). */}
        <h2 className="text-xl sm:text-2xl font-bold text-dark dark:text-light mb-2 font-mr">
          Enjoying this article?
        </h2>
        <p className="text-dark/80 dark:text-light/80 mb-6 text-base font-medium font-in">
          Join our newsletter for weekly deep-dives on AI, systems, and web performance. No fluff, just signal.
        </p>
        <div className="w-full max-w-md mx-auto">
          <NewsletterForm variant="card" buttonText="Subscribe Now" buttonAriaLabel="Subscribe to the newsletter from this article" />
        </div>
      </div>
    </aside>
  );
}
