import { blogs as allBlogs } from "@/.velite/generated";
import BlogLayoutThree from "@/src/components/Blog/BlogLayoutThree";
import Categories from "@/src/components/Blog/Categories";
import { slug } from "github-slugger";
import { sortBlogs } from "@/src/utils";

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
    <article className="mt-12 flex flex-col text-dark dark:text-light">
      <div className="px-5 sm:px-10 md:px-24 sxl:px-32 flex flex-col">
        <h1 className="mt-6 font-semibold text-2xl md:text-4xl lg:text-5xl">
          #{currentSlug}
        </h1>
        <span className="mt-2">Discover more categories and expand your knowledge!</span>
      </div>

      <Categories categories={allCategories} currentSlug={currentSlug} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-16 mt-10 px-5 sm:px-10 md:px-24 sxl:px-32">
        {sortedBlogs.map((blog, index) => (
          <article key={index} className="col-span-1 row-span-1 relative">
            <BlogLayoutThree blog={blog} />
          </article>
        ))}
      </div>
    </article>
  );
}

