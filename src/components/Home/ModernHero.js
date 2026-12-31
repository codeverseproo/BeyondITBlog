"use client";
import { useNewsletter } from "@/src/hooks/useNewsletter";
import { format } from "date-fns";
import Link from "next/link";

// Hero (spec 03 §3.4 H1): kinetic Newsreader display type, volt on ONE
// word only. Bento layout: the headline + capture on the left, an
// "Inside this issue" numbered index on the right — the lead essay plus
// the next two, passed in from the homepage (server). No hero image
// (the H1 is the LCP element — text, not an image), no gradient blobs,
// no pill form, no all-caps kicker.
const ModernHero = ({ issue = [], stats }) => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();
  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-10 border-b border-border">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        <div className="lg:col-span-7">
          <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground mb-5">
            <span className="inline-block w-2 h-2 bg-primary" aria-hidden="true" />
            Signal for senior builders
          </p>
          <h1 className="font-mr font-semibold text-[clamp(44px,6.5vw,76px)] leading-[1.02] tracking-[-0.02em] text-dark dark:text-light">
            Deep Technical{" "}
            {/* Volt is a highlight marker only: a 6px underline, not a
                neon background block. The old bg-volt block was the
                single loudest "dumb theme" element on the page. */}
            <em className="not-italic underline decoration-volt decoration-[6px] underline-offset-[10px]">Clarity.</em>
          </h1>
          <p className="mt-6 max-w-xl text-lg sm:text-xl text-ink-soft leading-relaxed">
            Essays on AI agents, systems architecture, and web performance. Written for engineers who ship production code, not tutorial followers.
          </p>

          {isSuccess ? (
            <p className="mt-8 text-base font-medium text-dark dark:text-light border border-border bg-card rounded-lg px-5 py-4 max-w-md" aria-live="polite">
              {message || "You are in. The next issue arrives on Sunday."}
            </p>
          ) : (
            <form
              onSubmit={(e) => subscribe(e, { utm_source: "beyondit.blog", utm_medium: "hero_inline" })}
              className="mt-8 w-full max-w-md flex flex-col sm:flex-row gap-2.5"
            >
              <label htmlFor="hero-email" className="sr-only">Email address</label>
              <input
                id="hero-email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-grow min-h-12 px-5 py-3 rounded-lg bg-card text-dark dark:text-light placeholder:text-dark/60 dark:placeholder:text-light/60 border border-border focus:outline-none focus:ring-2 focus:ring-cobalt-text text-sm disabled:opacity-60"
                required
                disabled={isLoading}
                aria-describedby={isError ? "hero-email-error" : undefined}
              />
              <button
                type="submit"
                disabled={isLoading}
                className="min-h-12 px-6 py-3 rounded-lg bg-primary text-white font-semibold text-sm hover:bg-primaryDark transition-colors duration-150 whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-cobalt-text focus:ring-offset-2"
              >
                {isLoading ? "Subscribing…" : "Get The Signal — Sundays"}
              </button>
            </form>
          )}
          {isError && (
            <p id="hero-email-error" className="text-sm text-red-600 dark:text-red-400 font-medium mt-4">{message}</p>
          )}

          <p className="mt-4 text-sm text-dark/60 dark:text-light/60">
            Join senior engineers who ship production code. Unsubscribe in one click. No spam, ever.
          </p>

          {/* Real content stats (from the build, not hand-typed): essay
              count, topic count, cadence. No subscriber count anywhere. */}
          {stats && (
            <dl className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <div className="flex items-baseline gap-2">
                <dt className="sr-only">Published essays</dt>
                <dd className="font-mr font-semibold text-xl text-foreground">{stats.publishedPosts}</dd>
                <dd className="text-muted-foreground">essays</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="sr-only">Topics</dt>
                <dd className="font-mr font-semibold text-xl text-foreground">{stats.tags}</dd>
                <dd className="text-muted-foreground">topics</dd>
              </div>
              <div className="flex items-baseline gap-2">
                <dt className="sr-only">Cadence</dt>
                <dd className="font-mr font-semibold text-xl text-foreground">Weekly</dd>
                <dd className="text-muted-foreground">new essay every Sunday</dd>
              </div>
            </dl>
          )}
        </div>

        {issue.length > 0 && (
          <nav className="lg:col-span-5 lg:pt-2" aria-label="Inside this issue">
            <p className="text-sm font-medium text-muted-foreground pb-3 border-b border-border">
              Inside this issue
            </p>
            <ol>
              {issue.slice(0, 3).map((blog, i) => (
                <li key={blog.slug} className="border-b border-border">
                  <Link href={blog.url} prefetch={false} className="group flex items-baseline gap-4 py-4">
                    <span className="font-mr font-semibold text-lg text-cobalt-text shrink-0" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="min-w-0">
                      <span className="title-sweep block font-mr font-semibold text-lg sm:text-xl leading-snug text-dark dark:text-light">
                        {blog.title}
                      </span>
                      {/* Inshorts-style scannability: one line of what the
                          essay actually says, not just a title + date. */}
                      <span className="mt-1 block text-sm text-ink-soft line-clamp-2 leading-relaxed">
                        {blog.inShort || blog.description}
                      </span>
                      <span className="mt-1 block text-sm text-muted-foreground">
                        {format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
                      </span>
                    </span>
                    <span className="ml-auto shrink-0 text-cobalt-text transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true">
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <Link href="/categories/all" className="link-sweep mt-4 inline-block text-sm font-medium text-cobalt-text">
              See all essays →
            </Link>
          </nav>
        )}
      </div>
    </section>
  );
};

export default ModernHero;
