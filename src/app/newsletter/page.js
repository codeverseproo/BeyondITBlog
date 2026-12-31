import siteMetadata from "@/src/utils/siteMetaData";
import { blogs } from "@/.velite/generated";
import NewsletterForm from "@/src/components/Newsletter/NewsletterForm";
import Logo from "@/src/components/Header/Logo";

export const metadata = {
  title: "The BeyondIT Newsletter — Deep Technical Signals for Builders",
  description:
    "Senior developers and AI engineers getting weekly deep-dives on systems architecture, AI agents, and web performance. No fluff. Pure signal.",
  openGraph: {
    title: "The BeyondIT Newsletter",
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

const sampleIssues = [
  {
    title: "MCP in Production: Security, Token Overhead & Deployment Patterns",
    tag: "AI Agents",
    date: "May 2026",
  },
  {
    title: "Next.js 16 Middleware Migration: The Complete Runbook",
    tag: "Next.js",
    date: "Apr 2026",
  },
  {
    title: "React 19 Fiber Deadlock: A Post-Mortem",
    tag: "React",
    date: "Mar 2026",
  },
  {
    title: "The Hidden Cost of Poor CRP Strategy",
    tag: "Performance",
    date: "Feb 2026",
  },
  {
    title: "Agentic Engine Optimization: Beyond Traditional SEO",
    tag: "AEO",
    date: "Jan 2026",
  },
];

const benefits = [
  {
    title: "Weekly Deep-Dives",
    desc: "One long-form technical essay every week. No listicles. No regurgitated docs.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
    ),
  },
  {
    title: "Production-Ready Code",
    desc: "Every post includes working code, architecture diagrams, and real-world tradeoffs.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    title: "No AI Slop",
    desc: "Every word is researched, tested, and written by a senior engineer. Zero LLM-generated filler.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
  },
  {
    title: "Early Access",
    desc: "Newsletter subscribers get posts 48 hours before they go public on the blog.",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
];

export default function NewsletterPage() {
  return (
    <div className="w-full">
      {/* Hero */}
      <section className="w-full px-4 sm:px-6 lg:px-8 pt-16 pb-20">
        <div className="max-w-3xl mx-auto text-center">
          {/* The newsletter had no logo — the wordmark is the brand mark. */}
          <div className="flex justify-center mb-8">
            <Logo />
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-accent/10 dark:bg-accentDark/10 text-cobalt-text dark:text-cobalt-text text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-lg bg-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-accent"></span>
            </span>
            Free weekly newsletter
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-dark dark:text-light tracking-tight leading-[1.1] mb-6">
            Signal for{" "}
            <span className="text-cobalt-text">
              Senior Builders
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground dark:text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Deep technical essays on systems architecture, AI agents, and web performance.
            No fluff. No AI slop. Just signal.
          </p>

          <div className="max-w-md mx-auto">
            <NewsletterForm
              buttonText="Join the Newsletter"
              placeholder="you@company.com"
            />
            <p className="text-xs text-muted-foreground dark:text-gray-500 mt-3">
              Join senior engineers who ship production code. Unsubscribe anytime. No spam, ever.
            </p>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-16 border-y border-dark/10 dark:border-light/10">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {benefits.map((b) => (
              <div key={b.title} className="flex flex-col items-start">
                <div className="w-10 h-10 rounded-lg bg-accent/10 dark:bg-accentDark/10 text-cobalt-text dark:text-cobalt-text flex items-center justify-center mb-4">
                  {b.icon}
                </div>
                <h3 className="text-base font-semibold text-dark dark:text-light mb-2">
                  {b.title}
                </h3>
                <p className="text-sm text-muted-foreground dark:text-gray-400 leading-relaxed">
                  {b.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Issues */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-dark dark:text-light text-center mb-4">
            Recent Issues
          </h2>
          <p className="text-muted-foreground dark:text-gray-400 text-center mb-12">
            The kind of depth you can expect every week.
          </p>

          <div className="space-y-4">
            {sampleIssues.map((issue, i) => (
              <div
                key={i}
                className="flex items-start gap-4 p-4 rounded-xl border border-dark/10 dark:border-light/10 bg-light/50 dark:bg-dark/50 hover:border-accent/30 dark:hover:border-accentDark/30 transition-colors"
              >
                <span className="text-xs font-mono text-muted-foreground dark:text-gray-500 mt-1 shrink-0 w-16">
                  {issue.date}
                </span>
                <div className="flex-grow min-w-0">
                  <h3 className="text-base font-medium text-dark dark:text-light leading-snug mb-1">
                    {issue.title}
                  </h3>
                  <span className="inline-block text-xs font-medium px-2 py-0.5 rounded-lg bg-accent/10 dark:bg-accentDark/10 text-cobalt-text dark:text-cobalt-text">
                    {issue.tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof / CTA */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-20">
        <div className="max-w-2xl mx-auto text-center">
          <div className="flex items-center justify-center gap-1 mb-6">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="text-yellow-500"
              >
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
              </svg>
            ))}
          </div>
          <blockquote className="text-lg sm:text-xl text-dark dark:text-light font-medium italic mb-4 leading-relaxed">
            &quot;The only newsletter I actually read every week. Hitesh goes deeper than anyone else on AI agent architecture.&quot;
          </blockquote>
          <p className="text-sm text-muted-foreground dark:text-gray-400 mb-10">
            — Senior Engineer at a Fortune 500 company
          </p>

          <div className="max-w-md mx-auto">
            <NewsletterForm
              buttonText="Get the Newsletter"
              placeholder="you@company.com"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
