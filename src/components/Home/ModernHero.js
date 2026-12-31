import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import LeadStory from "./LeadStory";

// Hero (Phase 10 Ink & Signal): one row, no dead space. 12-col grid,
// items-start so each column ends where its content ends. Left (8
// cols): the lead essay as a feature card (LeadStory, its headline is
// the page's single H1). Right (4 cols): "The latest" — a dated
// changelog-style strip: the next 3 essays as thumbnail rows (64×48
// thumb, title clamp-2, date + read time) stacked in a compact column
// with one consistent gap between rows. The column is never stretched
// to match the lead card's height. Below the grid, one stats line
// (essays · topics · Weekly) — no subscriber count anywhere.
// The old hero (fixed H1 copy + email capture + text-only numbered
// index) is gone: the capture lives in the newsletter panel only.
const IssueRow = ({ blog }) => (
  <Link href={blog.url} prefetch={false} className="group flex items-center gap-3 py-2 first:pt-0 last:pb-0">
    {blog.image?.src ? (
      <span className="relative block w-16 h-12 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image
          src={blog.image.src}
          placeholder="blur"
          blurDataURL={blog.image.blurDataURL}
          alt=""
          width={64}
          height={48}
          className="w-full h-full object-cover"
          sizes="64px"
        />
      </span>
    ) : (
      <span className="block w-16 h-12 shrink-0 rounded-md bg-accent" aria-hidden="true" />
    )}
    <span className="min-w-0">
      <span className="title-sweep block text-[15px] font-semibold leading-snug text-dark dark:text-light line-clamp-2">
        {blog.title}
      </span>
      <span className="mt-1 block text-xs text-muted-foreground">
        {format(new Date(blog.publishedAt), "d MMM yyyy")} · {blog.readingTime?.text || ""}
      </span>
    </span>
  </Link>
);

const ModernHero = ({ lead, issue = [], stats }) => {
  const nextEssays = (issue || []).filter((b) => !lead || b.slug !== lead.slug).slice(0, 3);
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Latest essay">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-8">
          <LeadStory blog={lead} headingLevel="h1" size="hero" />
        </div>

        {nextEssays.length > 0 && (
          <nav className="lg:col-span-4 flex flex-col" aria-label="Inside this issue">
            <p className="font-mono text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground pb-3 border-b border-border">
              The latest
            </p>
            {/* Compact stack: one consistent gap between rows. Never
                stretched to the lead card's height — no flex-1, no
                justify-between here. */}
            <div className="flex flex-col gap-4 pt-4">
              {nextEssays.map((blog) => (
                <IssueRow key={blog.slug} blog={blog} />
              ))}
            </div>
            <Link href="/categories/all" className="link-sweep mt-4 inline-block self-start text-sm font-medium text-accent">
              See all essays →
            </Link>
          </nav>
        )}
      </div>

      {/* Real content stats (from the build, not hand-typed): essay
          count, topic count, cadence. Sits directly under the hero
          with one consistent gap. No subscriber count anywhere. */}
      {stats && (
        <p className="mt-6 text-sm text-muted-foreground">
          {stats.publishedPosts} essays · {stats.tags} topics · Weekly
        </p>
      )}
    </section>
  );
};

export default ModernHero;
