import { blogs as allBlogs } from "@/.velite/generated";
import BlogLayoutThree from "@/src/components/Blog/BlogLayoutThree";
import Categories from "@/src/components/Blog/Categories";
import { slug } from "@/src/utils/slug";
import { sortBlogs } from "@/src/utils";
import FirstPartyData from "@/src/components/ads/FirstPartyData";

export async function generateStaticParams() {
  const categories = new Set();
  allBlogs.forEach((blog) => {
    if (blog.isPublished) {
      blog.tags.forEach((tag) => categories.add(slug(tag)));
    }
  });

  return [...categories].map((slugified) => ({ slug: slugified }));
}

export async function generateMetadata({ params }) {
  const { slug: slugParam } = await params;
  return {
    title: `${slugParam.replaceAll("-", " ")} Blogs`,
    description: `Explore blogs about ${slugParam}`,
    alternates: {
      canonical: `/categories/${slugParam}`,
    },
  };
}

export default async function CategoryPage({ params }) {
  const { slug: currentSlug } = await params;

  const allCategories = ["all"];
  allBlogs.forEach((blog) => {
    blog.tags.forEach((tag) => {
      const tagSlug = slug(tag);
      if (!allCategories.includes(tagSlug)) {
        allCategories.push(tagSlug);
      }
    });
  });

  const blogs = allBlogs.filter((blog) =>
    currentSlug === "all"
      ? true
      : blog.tags.some((tag) => slug(tag) === currentSlug)
  );

  const sortedBlogs = sortBlogs(blogs);

  return (
    <>
      <FirstPartyData tags={[currentSlug]} slug={currentSlug} />
      <article className="mt-12 flex flex-col w-full max-w-[1000px] mx-auto px-4 sm:px-6 lg:px-8 text-dark dark:text-light">
      <div className="flex flex-col items-center justify-center mb-10 text-center">
        <h1 className="mt-6 font-bold text-3xl md:text-4xl lg:text-5xl capitalize">
          {currentSlug}
        </h1>
        <span className="mt-4 text-dark/60 dark:text-light/60 font-medium">Discover stories and insights on {currentSlug}.</span>
      </div>

      <Categories categories={allCategories} currentSlug={currentSlug} />

      <div className="flex flex-col w-full mt-10">
        {sortedBlogs.map((blog, index) => (
          <BlogLayoutThree key={index} blog={blog} priority={index < 3} />
        ))}
      </div>
    </article>
    </>
  );
}

