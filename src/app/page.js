import { blogs } from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";

import ModernHero from "../components/Home/ModernHero";
import SocialProof from "../components/Home/SocialProof";
import AboutSection from "../components/Home/AboutSection";
import KeyFeatures from "../components/Home/KeyFeatures";
import LeadMagnet from "../components/Home/LeadMagnet";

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
    <main className="flex flex-col items-center justify-center bg-light dark:bg-dark transition-colors duration-300">
      <ModernHero />
      
      <SocialProof />
      
      <AboutSection />
      
      <KeyFeatures />
      
      {/* Content Section based on existing layout */}
      <section id="latest-content" className="w-full max-w-[1200px] mx-auto mt-16 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold text-dark dark:text-light tracking-tight font-mr">
            The <span className="text-primary dark:text-accent">Signal</span>
          </h2>
          <p className="mt-4 text-dark/70 dark:text-light/70 font-in text-lg max-w-2xl mx-auto">
            Deep technical clarity on AI, systems, and performance optimization.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-16">
          {/* Left Column: Feeds */}
          <div className="col-span-1 lg:col-span-8 flex flex-col space-y-16">
            <FeaturedPosts blogs={blogs} />
            <RecentPosts blogs={blogs} />

            <CategoryPosts blogs={blogs} tag="technology" title="Technology Posts" limit={3} exclude={excludedUrls} />
            <CategoryPosts blogs={blogs} tag="dsa" title="Learn DSA" limit={3} exclude={excludedUrls} />
            <CategoryPosts blogs={blogs} tag="Productivity" title="Productivity Posts" limit={3} exclude={excludedUrls} />
          </div>

          {/* Right Column: Discover Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 relative">
            <div className="sticky top-24 flex flex-col w-full bg-dark/5 dark:bg-light/5 p-8 rounded-3xl border border-dark/10 dark:border-light/10 shadow-premium">
              <div className="w-full pb-4 border-b border-dark/10 dark:border-light/10 mb-6">
                <h3 className="font-bold text-xl text-dark dark:text-light">Discover more of what matters</h3>
              </div>

              <div className="flex flex-wrap gap-3">
                {allCategories.map((cat, index) => (
                  <Category
                    key={index}
                    link={`/categories/${slug(cat)}`}
                    name={cat}
                    className="!m-0 !py-2 !px-4 bg-light dark:bg-dark border border-dark/10 dark:border-light/10 hover:border-accent dark:hover:border-accentDark hover:text-accent transition-all text-sm rounded-full shadow-sm"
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
      </section>

      <LeadMagnet />

    </main>
  );
}
