import siteMetadata from "@/src/utils/siteMetaData";
import { blogs } from "@/.velite/generated";
import { getPublishedBlogs } from "@/src/utils";
import { getIssues } from "@/src/lib/issue";
import NewsletterForm from "@/src/components/Newsletter/NewsletterForm";
import IssueIndex from "@/src/components/Home/IssueIndex";

export const metadata = {
  title: "The Signal — BeyondIT Newsletter",
  description:
    "One essay a week, on Sundays. Free. Senior developers and AI engineers getting weekly deep-dives on systems architecture, AI agents, and web performance.",
  openGraph: {
    title: "The Signal — BeyondIT Newsletter",
    description:
      "Weekly deep-dives on systems architecture, AI agents, and web performance.",
    url: `${siteMetadata.siteUrl}/newsletter`,
    siteName: siteMetadata.title,
    type: "website",
  },
  alternates: {
    canonical: "/newsletter",
  },
};

// Newsletter page (Phase 12 spec §7): H1 "The Signal" (no accent
// words), value line + subscribe form (the §3.8 band form), three
// plain benefit rows with neutral square markers, past issues as
// ruled rows computed from frontmatter (the old unverified "Recent
// Issues" sample list — May 2026–Jan 2026 sample titles — is gone),
// and the testimonial (ink-soft stars, no yellow). No subscriber
// count anywhere.
const benefits = [
  "One long essay a week — a named framework, runnable code, and the numbers checked.",
  "No noise — no news roundup, no links list.",
  "Read it in one sitting, or keep it for the weekend.",
];

export default function NewsletterPage() {
  const issues = getIssues(getPublishedBlogs(blogs)).slice().reverse();
  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 text-dark dark:text-light">
      {/* Hero */}
      <section className="max-w-3xl">
        <h1 className="font-mr font-semibold text-[40px] leading-[1.08] tracking-[-0.015em]">
          The Signal
        </h1>
        <p className="mt-3 text-lg text-ink-soft leading-relaxed max-w-2xl">
          One essay a week, on Sundays. Free.
        </p>
        <div className="mt-8 max-w-md">
          <NewsletterForm variant="band" buttonText="Subscribe" placeholder="you@company.com" />
          <p className="text-sm text-muted-foreground mt-3">
            Join senior engineers who ship production code. Unsubscribe anytime. No spam, ever.
          </p>
        </div>
      </section>

      {/* Benefits: three plain rows, neutral square markers */}
      <section className="mt-16 border-t border-border pt-8" aria-label="What you get">
        <div className="flex flex-col gap-4 max-w-3xl">
          {benefits.map((benefit) => (
            <p key={benefit} className="flex items-start gap-3 text-base text-ink-soft leading-relaxed">
              <span className="mt-2 inline-block h-2 w-2 shrink-0 bg-ink-muted" aria-hidden="true" />
              <span>{benefit}</span>
            </p>
          ))}
        </div>
      </section>

      {/* Past issues: all issues as ruled rows, computed from frontmatter */}
      <section className="mt-16" aria-label="Past issues">
        <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight border-b border-border pb-4 mb-6">
          Past issues
        </h2>
        <p className="text-base text-ink-soft mb-2 max-w-2xl">
          Every issue so far — the kind of depth you can expect every week.
        </p>
        <IssueIndex issues={issues} />
      </section>

      {/* Testimonial */}
      <section className="mt-16 border-t border-border pt-10 max-w-2xl" aria-label="What readers say">
        <div className="flex items-center gap-1 mb-6" aria-label="Five out of five">
          {[...Array(5)].map((_, i) => (
            <svg
              key={i}
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="text-ink-soft"
              aria-hidden="true"
            >
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
          ))}
        </div>
        <blockquote className="font-mr text-xl sm:text-2xl leading-snug text-dark dark:text-light">
          &ldquo;The only newsletter I actually read every week. Hitesh goes deeper than anyone else on AI agent architecture.&rdquo;
        </blockquote>
        <p className="text-sm text-muted-foreground mt-4">
          — Senior Engineer at a Fortune 500 company
        </p>
      </section>
    </div>
  );
}
