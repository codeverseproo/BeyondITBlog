import { blogs } from "@/.velite/generated";
import { getPublishedBlogs } from "@/src/utils";
import ToolkitTable from "@/src/components/Home/ToolkitTable";

export const metadata = {
  title: "Toolkits",
  description:
    "Runnable code that ships with a BeyondIT essay — tests passing, or it doesn't ship.",
  alternates: {
    canonical: "/tools",
  },
};

// Toolkits (Phase 12 spec §8): the §3.7 table at full width. Empty
// state (no shipped toolkit): one line — never an empty table.
// The old "Tools I Use" affiliate list that lived at this route moved
// to /uses; this route is the toolkits index the top bar links to.
export default function ToolkitsPage() {
  const publishedBlogs = getPublishedBlogs(blogs);
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 text-dark dark:text-light">
      <div className="flex flex-col items-start justify-center mb-6 border-b border-border pb-6">
        <h1 className="font-mr font-semibold text-[40px] leading-[1.08] tracking-[-0.015em]">
          Toolkits
        </h1>
        <p className="mt-3 text-lg text-ink-soft max-w-[720px] leading-relaxed">
          Runnable code that ships with an essay — tests passing, or it doesn&rsquo;t ship.
        </p>
      </div>
      <ToolkitTable blogs={publishedBlogs} showEmptyState />
    </main>
  );
}
