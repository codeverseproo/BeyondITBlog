import { blogs as allBlogs } from "@/.velite/generated";
import YearIndex from "@/src/components/Home/YearIndex";
import Categories from "@/src/components/Blog/Categories";
import { slug } from "@/src/utils/slug";
import { sortBlogs, getPublishedBlogs } from "@/src/utils";
import { getContentStats } from "@/src/lib/content";
import FirstPartyData from "@/src/components/ads/FirstPartyData";
import HeaderAd from "@/src/components/ads/HeaderAd";
import OptimizedImage from "@/src/components/Blog/OptimizedImage";
import Link from "next/link";

export async function generateStaticParams() {
  const categories = new Set(["all"]);
  allBlogs.forEach((blog) => {
    if (blog.isPublished) {
      blog.tags.forEach((tag) => categories.add(slug(tag)));
    }
  });

  return [...categories].map((slugified) => ({ slug: slugified }));
}

const ACRONYMS = new Set(["ai", "mcp", "llm", "api", "css", "dsa", "seo", "cdn", "sql", "aws", "gcp", "ui", "ux", "ci", "cd", "html", "js", "ts"]);
const SMALL_WORDS = new Set(["and", "or", "of", "for", "the", "vs", "to", "in"]);

export function prettyLabel(slugParam) {
  if (slugParam === "all") return "All essays";
  return slugParam
    .split("-")
    .map((word, i) => {
      const lower = word.toLowerCase();
      if (ACRONYMS.has(lower)) return lower.toUpperCase();
      if (i > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

function sentenceLabel(slugParam) {
  return prettyLabel(slugParam)
    .split(" ")
    .map((w, i) => (i === 0 || ACRONYMS.has(w.toLowerCase()) ? w : w.toLowerCase()))
    .join(" ");
}

// Department blurbs (Phase 12 spec §5.2): the three pillars carry a
// blurb; every other tag falls back to the generic line.
const PILLAR_BLURBS = {
  "ai-and-agents": "Agents that do the work — and how to check their work.",
  architecture: "Systems that hold up under real load.",
  "web-dev": "The web platform, done properly.",
};

export async function generateMetadata({ params }) {
  const { slug: slugParam } = await params;
  const label = prettyLabel(slugParam);
  return {
    // The layout title template appends " | BeyondIT".
    title: label,
    description: slugParam === "all"
      ? "Every BeyondIT essay, newest first — AI agents, systems architecture, and web performance."
      : `BeyondIT essays about ${sentenceLabel(slugParam)}.`,
    alternates: {
      canonical: `/categories/${slugParam}`,
    },
  };
}

// Hub cover (Phase 12 spec §5.2): the department's newest essay as a
// mini-cover — banner 16:9 + title panel overlapping by
// --cover-overlap at smaller scale. H1 = department name (40px),
// deck = department blurb.
function HubCover({ lead, title, blurb }) {
  if (!lead) return null;
  return (
    <div className="w-full mt-8">
      {lead.image?.src ? (
        <div className="relative w-full overflow-hidden bg-[#1B1A17]">
          {/* Phase 13: prebuilt AVIF/WebP cover from the manifest — the
              hub page's only priority image. */}
          <OptimizedImage
            blog={lead}
            variant="cover"
            alt={lead.imageAlt || lead.title}
            className="aspect-[16/10] sm:aspect-[16/9] w-full object-cover object-center"
            sizes="(max-width: 1024px) 100vw, 1200px"
            priority
          />
        </div>
      ) : (
        <div className="relative w-full aspect-[16/10] sm:aspect-[16/9] bg-[#1B1A17]" aria-hidden="true" />
      )}
      <div
        className="relative z-10 mx-auto max-w-[880px] bg-card border border-border px-5 py-5 sm:p-8"
        style={{ marginTop: "calc(-1 * var(--cover-overlap))" }}
      >
        <h1 className="font-mr font-semibold text-[40px] leading-[1.08] tracking-[-0.015em] text-dark dark:text-light">
          {title}
        </h1>
        <p className="mt-3 text-lg text-ink-soft leading-relaxed max-w-2xl">{blurb}</p>
        <p className="mt-4 text-sm text-muted-foreground">
          Newest in this department:{" "}
          <Link href={lead.url} prefetch={false} className="link-sweep font-medium text-accent">
            {lead.title}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default async function CategoryPage({ params }) {
  const { slug: currentSlug } = await params;

  const allCategories = ["all"];
  getPublishedBlogs(allBlogs).forEach((blog) => {
    blog.tags.forEach((tag) => {
      const tagSlug = slug(tag);
      if (!allCategories.includes(tagSlug)) {
        allCategories.push(tagSlug);
      }
    });
  });
  const labels = Object.fromEntries(allCategories.map((cat) => [cat, prettyLabel(cat)]));

  const blogs = getPublishedBlogs(allBlogs).filter((blog) =>
    currentSlug === "all"
      ? true
      : blog.tags.some((tag) => slug(tag) === currentSlug)
  );

  const sortedBlogs = sortBlogs(blogs);
  const isHub = currentSlug !== "all";
  const hubLead = isHub ? sortedBlogs[0] : null;
  const hubBlurb = isHub
    ? (PILLAR_BLURBS[currentSlug] || `Essays about ${sentenceLabel(currentSlug)}.`)
    : null;
  const stats = getContentStats();

  return (
    <>
      <FirstPartyData tags={[currentSlug]} slug={currentSlug} />
      {/* Essays index / hub (Phase 12 spec §5): one 1200px container.
          The "all" index is a year-grouped ruled index of every essay,
          newest first, with an ad slot after the first 10 rows. A hub
          opens with a mini-cover (newest essay's banner + overlapping
          title panel), then the same year-grouped ruled index filtered
          to the tag. No pillar cards. No grid. */}
      <article className="flex flex-col w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 text-dark dark:text-light">
        {isHub ? (
          <HubCover lead={hubLead} title={prettyLabel(currentSlug)} blurb={hubBlurb} />
        ) : (
          <div className="flex flex-col items-start justify-center mb-6 border-b border-border pb-6">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground mb-2">
              {stats.publishedPosts} {stats.publishedPosts === 1 ? "ESSAY" : "ESSAYS"} — NEWEST FIRST
            </p>
            <h1 className="font-mr font-semibold text-[40px] leading-[1.08] tracking-[-0.015em]">
              All essays
            </h1>
            <p className="mt-3 text-lg text-ink-soft max-w-[720px] leading-relaxed">
              Every BeyondIT essay, newest first — AI agents, systems architecture, and web performance.
            </p>
          </div>
        )}

        {isHub && (
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground mt-8 mb-2">
            {sortedBlogs.length} {sortedBlogs.length === 1 ? "ESSAY" : "ESSAYS"} — NEWEST FIRST
          </p>
        )}

        <Categories categories={allCategories} labels={labels} currentSlug={currentSlug} />

        {isHub && <HeaderAd />}

        <div className="w-full mt-8">
          <YearIndex blogs={sortedBlogs} adAfter={isHub ? undefined : 10} />
        </div>
      </article>
    </>
  );
}
