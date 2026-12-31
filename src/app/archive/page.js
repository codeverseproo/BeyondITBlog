import { blogs } from "@/.velite/generated";
import { getPublishedBlogs } from "@/src/utils";
import { getIssues } from "@/src/lib/issue";
import IssueIndex from "@/src/components/Home/IssueIndex";

export const metadata = {
  title: "Archive",
  description:
    "Every issue of BeyondIT, newest first — one issue per publication week, with the lead essay and essay count for each.",
  alternates: {
    canonical: "/archive",
  },
};

// Archive (Phase 12 spec §8): the back-issues index — all issues as
// ruled rows (Nº, Sunday date, lead title + thumb, essay count),
// newest first, with a year subhead per year. Organised by *issue*;
// the Essays index (/categories/all) is organised by *essay*.
export default function ArchivePage() {
  const issues = getIssues(getPublishedBlogs(blogs)).slice().reverse();
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 text-dark dark:text-light">
      <div className="flex flex-col items-start justify-center mb-6 border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-muted-foreground mb-2">
          {issues.length} {issues.length === 1 ? "ISSUE" : "ISSUES"} — NEWEST FIRST
        </p>
        <h1 className="font-mr font-semibold text-[40px] leading-[1.08] tracking-[-0.015em]">
          Archive
        </h1>
        <p className="mt-3 text-lg text-ink-soft max-w-[720px] leading-relaxed">
          One issue per publication week, newest first. Each issue names its lead essay and how many essays that week published.
        </p>
      </div>
      <IssueIndex issues={issues} withThumbs />
    </main>
  );
}
