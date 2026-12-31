import { blogs } from "@/.velite/generated";
import { sortBlogs, getPublishedBlogs, getLeadBlog, getLatestEssays } from "@/src/utils";
import { getContentStats } from "@/src/lib/content";

import ModernHero from "../components/Home/ModernHero";
import FrameworkPanel from "../components/Home/FrameworkPanel";
import LatestWriting from '../components/Home/LatestWriting';
import StartHere from "../components/Home/StartHere";
import BestOf from "../components/Home/BestOf";
import PillarCard from "../components/Home/PillarCard";
import ToolkitTable from "../components/Home/ToolkitTable";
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

// Homepage = slots (2026 platform spec §2). Publishing = one article
// file; the build re-generates this page from frontmatter. Nothing here
// is hand-typed per article. Order: hero (lead feature card + The
// latest dated strip + stats line) → Latest Essays (next 6 after the
// lead) → Start Here (3 thumbnail cards + naming line) → Best of
// (evergreen dated thumbnail rows) → Pillars (3 aligned thumbnail
// cards) → Framework (omitted if the lead has none) → Toolkits
// (omitted until a post ships a toolkit) → newsletter panel.
// No subscriber count anywhere. Below-fold sections reveal on scroll
// (Reveal); the hero never animates — it is the LCP element.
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
  const issue = [lead, ...latestEssays.slice(0, 3)].filter(Boolean);
  const stats = getContentStats();

  return (
    <main className="flex flex-col items-center justify-center bg-light dark:bg-dark transition-colors duration-150">
      <FirstPartyData tags={[]} slug="home" iabCategory="599" />
      {/* Hero: lead feature card + Inside this issue + stats line */}
      <ModernHero lead={lead} issue={issue} stats={stats} />

      {/* Homepage ad slot */}
      <HeaderAd />

      {/* Latest Essays grid (lead excluded) */}
      <Reveal>
        <LatestWriting blogs={latestEssays} />
      </Reveal>

      {/* Start Here: fixed curation, 3 thumbnail cards */}
      <Reveal>
        <StartHere blogs={sortedBlogs} />
      </Reveal>

      {/* Best of: evergreen best-of row (dated thumbnail rows) */}
      <Reveal>
        <BestOf blogs={sortedBlogs} />
      </Reveal>

      {/* Pillars: 3 aligned thumbnail cards with essay rows */}
      <Reveal>
        <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Pillars">
          <SectionHeader index="03" title="Pillars" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PILLARS.map((pillar) => (
              <PillarCard key={pillar.tag} pillar={pillar} blogs={publishedBlogs} leadUrl={lead?.url} />
            ))}
          </div>
        </section>
      </Reveal>

      {/* Framework from the latest essay (omitted if the lead has none) */}
      <Reveal>
        <FrameworkPanel blog={lead} />
      </Reveal>

      {/* Toolkits (omitted until a post ships a toolkit) */}
      <Reveal>
        <ToolkitTable blogs={publishedBlogs} />
      </Reveal>

      {/* The Signal (newsletter panel) */}
      <Reveal>
        <div id="newsletter" className="w-full">
          <LeadMagnet />
        </div>
      </Reveal>
    </main>
  );
}
