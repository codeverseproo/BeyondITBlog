import { blogs } from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";

import ModernHero from "../components/Home/ModernHero";
import NewsletterStats from "../components/Home/NewsletterStats";
import LeadMagnet from "../components/Home/LeadMagnet";
import FeaturedPosts from "../components/Home/FeaturedPosts";
import LatestWriting from "../components/Home/LatestWriting";
import Testimonials from "../components/Home/Testimonials";
import NewsletterValueProp from "../components/Home/NewsletterValueProp";
import CategoryPosts from "../components/Home/CategoryPosts";
import FirstPartyData from "@/src/components/ads/FirstPartyData";
import SidebarAd from "@/src/components/ads/SidebarAd";

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

export default function Home() {
  const sortedBlogs = sortBlogs(blogs);

  return (
    <main
      id="main-content"
      className="flex flex-col items-center justify-center bg-light dark:bg-dark transition-colors duration-300"
    >
      <FirstPartyData tags={[]} slug="home" iabCategory="599" />

      <ModernHero />
      <NewsletterStats />

      <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4">
        <div className="w-full flex items-center justify-between border-b pb-3 border-dark/10 dark:border-light/10 mb-6">
          <h2 className="font-bold capitalize text-lg md:text-xl text-dark dark:text-light">
            Featured
          </h2>
        </div>
        <FeaturedPosts blogs={sortedBlogs} />
      </section>

      <div className="w-full content-visibility-auto">
        <Testimonials />
      </div>

      <div className="w-full content-visibility-auto">
        <NewsletterValueProp />
      </div>

      <section
        id="latest-content"
        className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-4 content-visibility-auto"
      >
        <div className="text-center mb-8">
          <p className="text-xs font-semibold tracking-widest uppercase text-primary dark:text-accentDark mb-2">
            The Archive
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-dark dark:text-light tracking-tight font-mr">
            Explore
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-y-8 lg:gap-12">
          <div className="col-span-1 lg:col-span-8 flex flex-col space-y-8">
            <LatestWriting blogs={sortedBlogs} />

            <CategoryPosts blogs={sortedBlogs} tag="AI & Agents" title="AI & Agents" limit={3} />
            <CategoryPosts blogs={sortedBlogs} tag="Web Dev" title="Frontend & Web Dev" limit={3} />
            <CategoryPosts blogs={sortedBlogs} tag="Backend Systems" title="Systems & Backend" limit={3} />
            <CategoryPosts blogs={sortedBlogs} tag="Software Engineering" title="Engineering Deep Dives" limit={3} />
          </div>

          <aside className="hidden lg:block lg:col-span-4 relative">
            <div className="sticky top-24 flex flex-col w-full gap-6">
              <SidebarAd />
            </div>
          </aside>
        </div>
      </section>

      <div id="newsletter" className="w-full content-visibility-auto">
        <LeadMagnet />
      </div>
    </main>
  );
}
