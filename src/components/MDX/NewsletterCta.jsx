import NewsletterForm from "../Newsletter/NewsletterForm";

export default function NewsletterCta() {
  return (
    <aside
      aria-label="Newsletter signup"
      className="not-prose w-full bg-gradient-to-br from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20 p-6 sm:p-8 rounded-3xl border border-primary/20 dark:border-primary/30 my-10 shadow-lg"
    >
      <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
        <span className="text-3xl mb-3" aria-hidden="true">
          📬
        </span>
        <h3 className="text-xl sm:text-2xl font-bold text-dark dark:text-light mb-2 font-mr">
          Enjoying this article?
        </h3>
        <p className="text-dark/80 dark:text-light/80 mb-6 text-base font-medium font-in">
          Join our newsletter for weekly deep-dives on AI, systems, and web performance. No fluff, just signal.
        </p>
        <div className="w-full max-w-md mx-auto">
          <NewsletterForm variant="card" buttonText="Subscribe Now" />
        </div>
      </div>
    </aside>
  );
}
