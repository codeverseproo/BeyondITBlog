import { blogs as allBlogs } from "@/.velite/generated";
import EssayCard from "@/src/components/Home/EssayCard";
import LeadStory from "@/src/components/Home/LeadStory";
import Categories from "@/src/components/Blog/Categories";
import { slug } from "@/src/utils/slug";
import { sortBlogs, getPublishedBlogs } from "@/src/utils";
import FirstPartyData from "@/src/components/ads/FirstPartyData";
import HeaderAd from "@/src/components/ads/HeaderAd";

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

function prettyLabel(slugParam) {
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

  const blogs = getPublishedBlogs(allBlogs).filter((blog) =>
    currentSlug === "all"
      ? true
      : blog.tags.some((tag) => slug(tag) === currentSlug)
  );

  const sortedBlogs = sortBlogs(blogs);
  const isHub = currentSlug !== "all";
  const hubLead = isHub ? sortedBlogs[0] : null;
  const gridBlogs = isHub ? sortedBlogs.slice(1) : sortedBlogs;

  return (
    <>
      <FirstPartyData tags={[currentSlug]} slug={currentSlug} />
      {/* Essays index / hub (2026 platform spec §4): one 1200px
          container, hub hero (title, blurb, count) + lead feature card
          + 3-col thumbnail grid of EssayCards. The "all" index skips
          the lead card and grids every essay, newest first. */}
      <article className="flex flex-col w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 text-dark dark:text-light">
      <div className="flex flex-col items-start justify-center mb-6 border-b-2 border-dark dark:border-light pb-6">
        <p className="text-sm font-medium text-muted-foreground mb-2">
          {sortedBlogs.length} {sortedBlogs.length === 1 ? "essay" : "essays"}
        </p>
        <h1 className="font-mr font-semibold text-[clamp(36px,5vw,54px)] leading-[1.08] tracking-[-0.015em]">
          {prettyLabel(currentSlug)}
        </h1>
        <p className="mt-3 text-lg text-ink-soft max-w-2xl leading-relaxed">
          {currentSlug === "all"
            ? "Every BeyondIT essay, newest first."
            : `Essays about ${sentenceLabel(currentSlug)}.`}
        </p>
      </div>

      <Categories categories={allCategories} currentSlug={currentSlug} />

      <HeaderAd />

      {hubLead && (
        <div className="w-full mt-8">
          <LeadStory blog={hubLead} headingLevel="h2" size="standard" />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch w-full mt-8">
        {gridBlogs.map((blog) => (
          <EssayCard key={blog.slug} blog={blog} />
        ))}
      </div>
    </article>
    </>
  );
}

