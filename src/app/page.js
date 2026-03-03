import { blogs } from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";
import HomeCoverSection from "../components/Home/HomeCoverSection";
import FeaturedPosts from "../components/Home/FeaturedPosts";
import RecentPosts from "../components/Home/RecentPosts";
import CategoryPosts from '../components/Home/CategoryPosts';
import Category from '../components/Blog/Category';
import { slug } from 'github-slugger';




export const metadata = {
  alternates: {
    canonical: '/',
  },
};

export default function Home() {
  const sortedBlogs = sortBlogs(blogs);

  const excludedUrls = sortedBlogs.slice(0, 10).map(blog => blog.url);

  // Extract all unique categories/tags
  const allCategories = Array.from(
    new Set(sortedBlogs.flatMap((blog) => blog.tags))
  );

  return (
    <main className="flex flex-col items-center justify-center">
      {/* Home Cover spans full width of its inner max-w container */}
      <HomeCoverSection blogs={blogs} />

      {/* 2-Column Desktop Layout for Feeds and Sidebar */}
      <div className="w-full max-w-[1200px] mx-auto mt-8 px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-16">

        {/* Left Column: Feeds */}
        <div className="col-span-1 lg:col-span-8 flex flex-col">
          <FeaturedPosts blogs={blogs} />
          <RecentPosts blogs={blogs} />

          <CategoryPosts blogs={blogs} tag="technology" title="Technology Posts" limit={3} exclude={excludedUrls} />
          <CategoryPosts blogs={blogs} tag="dsa" title="Learn DSA" limit={3} exclude={excludedUrls} />
          <CategoryPosts blogs={blogs} tag="Productivity" title="Productivity Posts" limit={3} exclude={excludedUrls} />
        </div>

        {/* Right Column: Discover Sidebar */}
        <aside className="hidden lg:block lg:col-span-4 relative mt-24">
          <div className="sticky top-24 flex flex-col w-full">
            <div className="w-full pb-4 border-b border-dark/10 dark:border-light/10 mb-6">
              <h3 className="font-semibold text-lg text-dark dark:text-light">Discover more of what matters to you</h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {allCategories.map((cat, index) => (
                <Category
                  key={index}
                  link={`/categories/${slug(cat)}`}
                  name={cat}
                  className="!m-0 !py-2 !px-4 bg-dark/5 dark:bg-light/10 !border-none hover:bg-dark/10 dark:hover:bg-light/20 transition-all text-sm"
                />
              ))}
            </div>

            <div className="mt-8 border-b border-dark/10 dark:border-light/10 w-full" />

            {/* Optional Sidebar Ad Space */}
            <div className="mt-8 w-full flex justify-center text-sm text-dark/40 dark:text-light/40">
              <p>Advertisement</p>
            </div>
          </div>
        </aside>
      </div>

    </main>
  );
}
