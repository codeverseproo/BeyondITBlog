import { blogs as allBlogs } from "@/.velite/generated";
import BlogLayoutThree from "@/src/components/Blog/BlogLayoutThree";
import Categories from "@/src/components/Blog/Categories";
import { slug } from "@/src/utils/slug";
import { getPublishedBlogs, sortBlogs } from "@/src/utils";
import FirstPartyData from "@/src/components/ads/FirstPartyData";

export async function generateStaticParams() {
  const categories = new Set(["all"]);
  getPublishedBlogs(allBlogs).forEach((blog) => {
    blog.tags.forEach((tag) => categories.add(slug(tag)));
  });

  return [...categories].map((slugified) => ({ slug: slugified }));
}

export async function generateMetadata({ params }) {
  const { slug: slugParam } = await params;
  const label =
    slugParam === "all"
      ? "All Articles"
      : slugParam.replaceAll("-", " ").replace(/\b\w/g, (c) => c.toUpperCase());

  return {
    title: `${label} Blogs`,
    description:
      slugParam === "all"
        ? "Browse all technical essays, systems guides, and AI engineering articles on BeyondIT."
        : `Explore in-depth articles and engineering guides about ${label} on BeyondIT.`,
    alternates: {
      canonical: `/categories/${slugParam}`,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug: currentSlug } = await params;
  const published = getPublishedBlogs(allBlogs);

  const allCategories = ["all"];
  published.forEach((blog) => {
    blog.tags.forEach((tag) => {
      const tagSlug = slug(tag);
      if (!allCategories.includes(tagSlug)) {
        allCategories.push(tagSlug);
      }
    });
  });

  const filtered = published.filter((blog) =>
    currentSlug === "all"
      ? true
      : blog.tags.some((tag) => slug(tag) === currentSlug)
  );

  const sortedBlogs = sortBlogs(filtered);
  const heading =
    currentSlug === "all" ? "All Articles" : currentSlug.replaceAll("-", " ");

  return (
    <>
      <FirstPartyData tags={[currentSlug]} slug={currentSlug} />
      <main
        id="main-content"
        className="mt-12 flex flex-col w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 text-dark dark:text-light"
      >
        <div className="flex flex-col items-center justify-center mb-10 text-center">
          <h1 className="mt-6 font-bold text-3xl md:text-4xl lg:text-5xl capitalize font-mr">
            {heading}
          </h1>
          <p className="mt-4 text-muted-foreground font-medium">
            {currentSlug === "all"
              ? `Explore all ${sortedBlogs.length} engineering essays and deep dives.`
              : `Discover ${sortedBlogs.length} stories and insights on ${heading}.`}
          </p>
        </div>

        <Categories categories={allCategories} currentSlug={currentSlug} />

        <div className="flex flex-col w-full mt-10">
          {sortedBlogs.map((blog, index) => (
            <BlogLayoutThree key={blog.slug} blog={blog} priority={index === 0} />
          ))}
        </div>
      </main>
    </>
  );
}
