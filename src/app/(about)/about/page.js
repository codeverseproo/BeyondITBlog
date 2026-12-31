import AboutCoverSection from "@/src/components/About/AboutCoverSection";
import Skills from "@/src/components/About/Skills";
import AuthorBox from "@/src/components/Blog/AuthorBox";
import SubscribeBand from "@/src/components/Home/SubscribeBand";
import { blogs } from "@/.velite/generated";
import { getPublishedBlogs } from "@/src/utils";
import { getIssues } from "@/src/lib/issue";
import { getAuthor } from "@/src/lib/author";

// About page author facts come from the central author source
// (src/lib/author.js), never from per-article frontmatter.
const author = getAuthor();

export const metadata = {
  title: "About Us",
  description: `BeyondIT is written by ${author.name} for senior engineers who ship production code — essays on AI agents, systems architecture, and web performance.`,
  alternates: {
    canonical: "/about",
  },
};

export default function About() {
  // "The publication" block (Phase 12 spec §8): the issue model in
  // one paragraph — computed from frontmatter, not hand-typed.
  const publishedBlogs = getPublishedBlogs(blogs);
  const totalIssues = getIssues(publishedBlogs).length;
  const totalEssays = publishedBlogs.length;
  return (
    <>
      <AboutCoverSection />
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <AuthorBox variant="full" />
      </div>
      <Skills />
      <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="The publication">
        <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light border-b border-border pb-4 mb-6">
          The publication
        </h2>
        <p className="text-lg text-ink-soft leading-relaxed max-w-[720px]">
          BeyondIT is a weekly journal, not a blog index. One issue every Sunday — a cover essay, a numbered
          contents list, and the framework that essay leaves behind. {totalIssues} issues and {totalEssays} essays
          so far, each one long, evidence-led, and written to be used the same day.
        </p>
      </section>
      <SubscribeBand />
    </>
  );
}
