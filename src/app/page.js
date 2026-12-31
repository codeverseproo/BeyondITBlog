import { blogs } from "@/.velite/generated";
import { sortBlogs, getPublishedBlogs, getLeadBlog, getLatestEssays } from "@/src/utils";
import { getContentStats } from "@/src/lib/content";

import ModernHero from "../components/Home/ModernHero";
import LeadStory from "../components/Home/LeadStory";
import FrameworkPanel from "../components/Home/FrameworkPanel";
import LatestWriting from '../components/Home/LatestWriting';
import StartHere from "../components/Home/StartHere";
import CategoryPosts from '../components/Home/CategoryPosts';
import LeadMagnet from "../components/Home/LeadMagnet";
import SectionHeader from "../components/Home/SectionHeader";
import Reveal from "../components/Reveal";
import FirstPartyData from "@/src/components/ads/FirstPartyData";
import HeaderAd from "@/src/components/ads/HeaderAd";

export const metadata = {
  alternates: {
    canonical: '/',
  },
};

// Homepage = slots (spec 03). Publishing = one article file; the build
// re-generates this page from frontmatter. Nothing here is hand-typed
// per article. H1 hero (with an "Inside this issue" index of the lead
// + next two) → H2 lead → H4 framework → H3 Latest Essays (next 6
// after the lead) → H5 Start Here → H6 pillars → H7 newsletter.
// No subscriber count anywhere. Pillars are ruled index columns, not
// a three-card grid: serif title, blurb, numbered rows.
// Below-fold sections reveal on scroll (Reveal); the hero and lead
// never animate — they are the LCP elements.
const PILLARS = [
  { tag: "ai-and-agents", title: "AI Agents", blurb: "Agents that do the work — and how to check their work." },
  { tag: "architecture", title: "Architecture", blurb: "Systems that hold up under real load." },
  { tag: "web-dev", title: "Web Development", blurb: "The web platform, done properly." },
];

export default function Home() {
  const publishedBlogs = getPublishedBlogs(blogs);
  const sortedBlogs = sortBlogs(publishedBlogs);
  const lead = getLeadBlog(publishedBlogs);
  const latestEssays = getLatestEssays(publishedBlogs, lead, 6);
  const issue = [lead, ...latestEssays.slice(0, 2)].filter(Boolean);
  const stats = getContentStats();

  return (
    <main className="flex flex-col items-center justify-center bg-light dark:bg-dark transition-colors duration-150">
      <FirstPartyData tags={[]} slug="home" iabCategory="599" />
      {/* H1 — Hero: fixed copy + email capture + issue index */}
      <ModernHero issue={issue} stats={stats} />

      {/* H2 — Lead story: newest signature essay (or featured pin) */}
      <LeadStory blog={lead} />

      {/* Homepage ad slot — was zero ad slots on the homepage. */}
      <HeaderAd />

      {/* H4 — Framework from the latest essay (omitted if the lead has none) */}
      <Reveal>
        <FrameworkPanel blog={lead} />
      </Reveal>

      {/* H3 — Latest Essays grid (lead excluded) */}
      <Reveal>
        <LatestWriting blogs={latestEssays} />
      </Reveal>

      {/* H5 — Start Here: fixed curation, numbered ruled index */}
      <Reveal>
        <StartHere blogs={sortedBlogs} />
      </Reveal>

      {/* H6 — The three pillars: ruled index columns, lead excluded */}
      <Reveal>
        <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10" aria-label="Pillars">
          <SectionHeader index="03" title="Pillars" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 lg:gap-8">
            {PILLARS.map((pillar) => (
              <div key={pillar.tag} className="border-t-2 border-dark dark:border-light pt-5">
                <h3 className="font-mr font-semibold text-2xl tracking-tight text-dark dark:text-light">{pillar.title}</h3>
                <p className="text-base text-ink-soft mt-1 mb-5">{pillar.blurb}</p>
                <CategoryPosts blogs={publishedBlogs} tag={pillar.tag} title="" limit={3} exclude={lead ? [lead.url] : []} compact />
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* H7 — The Signal (newsletter panel) */}
      <Reveal>
        <div id="newsletter" className="w-full">
          <LeadMagnet />
        </div>
      </Reveal>
    </main>
  );
}
