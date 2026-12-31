import { blogs } from "@/.velite/generated";
import { sortBlogs, getPublishedBlogs, getLeadBlog } from "@/src/utils";
import { getCurrentIssue } from "@/src/lib/issue";

import IssueCover from "../components/Home/IssueCover";
import ContentsList from "../components/Home/ContentsList";
import StartHereLine from "../components/Home/StartHereLine";
import FrameworkSpread from "../components/Home/FrameworkSpread";
import DepartmentColumn from "../components/Home/DepartmentColumn";
import BackIssues from "../components/Home/BackIssues";
import ToolkitTable from "../components/Home/ToolkitTable";
import SubscribeBand from "../components/Home/SubscribeBand";
import SectionHeader from "../components/Home/SectionHeader";
import Reveal from "../components/Reveal";
import FirstPartyData from "@/src/components/ads/FirstPartyData";
import HeaderAd from "@/src/components/ads/HeaderAd";

export const metadata = {
  alternates: {
    canonical: '/',
  },
};

// Homepage = the current issue (Phase 12, "The Current Issue" spec §3).
// One issue per Sunday: cover (the lead essay as the cover story) →
// numbered contents → Start Here line → centre-spread framework →
// departments → back issues → toolkits (omitted until a post ships
// one) → the flat subscribe band. Every block is a slot driven by
// frontmatter/site data; nothing is hand-typed per article. There is
// NO lead-card-plus-sidebar pairing and NO card grid anywhere on this
// page — the two structures rejected in Phases 6–11. No subscriber
// count anywhere. Below-fold sections reveal on scroll (Reveal); the
// cover never animates — it is the LCP element.
const PILLARS = [
  { tag: "ai-and-agents", title: "AI Agents", blurb: "Agents that do the work — and how to check their work." },
  { tag: "architecture", title: "Architecture", blurb: "Systems that hold up under real load." },
  { tag: "web-dev", title: "Web Development", blurb: "The web platform, done properly." },
];

export default function Home() {
  const publishedBlogs = getPublishedBlogs(blogs);
  const sortedBlogs = sortBlogs(publishedBlogs);
  const lead = getLeadBlog(publishedBlogs);
  const issue = getCurrentIssue(publishedBlogs, lead);

  return (
    <main className="flex flex-col items-center justify-center bg-light dark:bg-dark transition-colors duration-150">
      <FirstPartyData tags={[]} slug="home" iabCategory="599" />
      {/* Cover: the lead essay as the cover story (the page's H1) */}
      <IssueCover issue={issue} lead={lead} />

      {/* Homepage ad slot */}
      <HeaderAd />

      {/* In this issue: the numbered contents list */}
      <section id="contents" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="In this issue">
        <SectionHeader index="01" title="In this issue" href="/categories/all" linkLabel={`All ${issue?.totalEssays ?? publishedBlogs.length} essays`} />
        <ContentsList contents={issue?.contents} totalEssays={issue?.totalEssays} isThinWeek={issue?.isThinWeek} />
      </section>

      {/* Start Here: one ruled line, not a section */}
      <Reveal>
        <StartHereLine blogs={sortedBlogs} />
      </Reveal>

      {/* Centre spread: the framework from the feature (omitted if the lead has none) */}
      <Reveal>
        <FrameworkSpread blog={lead} />
      </Reveal>

      {/* Departments: 3 independent columns, bottoms not aligned */}
      <Reveal>
        <section id="departments" className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Departments">
          <SectionHeader
            index="02"
            title="Departments"
            blurb="Three beats, one standard: every essay leaves you able to do something the same day."
          />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            {PILLARS.map((pillar) => (
              <DepartmentColumn key={pillar.tag} pillar={pillar} blogs={publishedBlogs} />
            ))}
          </div>
        </section>
      </Reveal>

      {/* Back issues: the 4 most recent earlier issues */}
      <Reveal>
        <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Back issues">
          <SectionHeader index="03" title="Back issues" href="/archive" linkLabel="Archive" />
          <BackIssues issues={issue?.backIssues} />
        </section>
      </Reveal>

      {/* Toolkits (omitted until a post ships a toolkit) */}
      <Reveal>
        <ToolkitTable blogs={publishedBlogs} />
      </Reveal>

      {/* The Signal (flat subscribe band) */}
      <Reveal>
        <div id="newsletter" className="w-full">
          <SubscribeBand />
        </div>
      </Reveal>
    </main>
  );
}
