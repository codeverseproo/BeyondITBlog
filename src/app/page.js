import { blogs } from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";

import ModernHero from "../components/Home/ModernHero";
import NewsletterStats from "../components/Home/NewsletterStats";
import LeadMagnet from "../components/Home/LeadMagnet";
import FeaturedPosts from "../components/Home/FeaturedPosts";
import LatestWriting from '../components/Home/LatestWriting';
import Testimonials from '../components/Home/Testimonials';
import NewsletterValueProp from '../components/Home/NewsletterValueProp';
import CategoryPosts from '../components/Home/CategoryPosts';
import FirstPartyData from "@/src/components/ads/FirstPartyData";

export const metadata = {
  alternates: {
    canonical: '/',
  },
};

export default function Home() {
  const sortedBlogs = sortBlogs(blogs);

  return (
    <main className="flex flex-col items-center justify-center bg-light dark:bg-dark transition-colors duration-300">
      <FirstPartyData tags={[]} slug="home" iabCategory="599" />
      {/* 1. Hero: Value prop + email capture */}
      <ModernHero />

      <NewsletterStats />

      {/* 2. Featured Content: Show best posts immediately */}
      <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="w-full flex items-center justify-between border-b pb-3 border-dark/10 dark:border-light/10 mb-6">
          <h2 className="font-bold capitalize text-lg md:text-xl text-dark dark:text-light">
            Featured
          </h2>
        </div>
        <FeaturedPosts blogs={blogs} />
      </section>

      {/* 3. Social Proof: What readers say */}
      <div className="content-visibility-auto">
        <Testimonials />
      </div>

      {/* 4. Newsletter Value Prop: Why subscribe */}
      <div className="content-visibility-auto">
        <NewsletterValueProp />
      </div>

      {/* 5. Content Feed: Latest Writing + Categories */}
      <section id="latest-content" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 content-visibility-auto">
        <div className="text-center mb-8">
          <p className="text-xs font-semibold tracking-widest uppercase text-primary dark:text-accentDark mb-2">
            The Archive
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-dark dark:text-light tracking-tight font-mr">
            Explore
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-12">
          {/* Left Column: Latest Writing + Tech Categories */}
          <div className="col-span-1 lg:col-span-8 flex flex-col space-y-8">
            <LatestWriting blogs={blogs} />

            {/* Tech Category Sections */}
            <CategoryPosts blogs={blogs} tag="AI" title="AI & Agents" limit={3} />
            <CategoryPosts blogs={blogs} tag="Frontend" title="Frontend Engineering" limit={3} />
            <CategoryPosts blogs={blogs} tag="Systems" title="Systems & Architecture" limit={3} />
            <CategoryPosts blogs={blogs} tag="Engineering" title="Engineering Deep Dives" limit={3} />
          </div>

          {/* Right Column: Discover Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 relative">
            <div className="sticky top-24 flex flex-col w-full gap-6">
              {/* Sidebar Ad Space */}
              <div className="w-full flex justify-center text-sm text-dark/40 dark:text-light/40 py-6 bg-dark/5 dark:bg-light/5 rounded-3xl border border-dark/10 dark:border-light/10">
                <p>Advertisement</p>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 6. Final CTA */}
      <div id="newsletter" className="w-full content-visibility-auto">
        <LeadMagnet />
      </div>

    </main>
  );
}
