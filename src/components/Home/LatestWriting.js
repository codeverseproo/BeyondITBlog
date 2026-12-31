import React from "react";
import EssayCard from "./EssayCard";
import SectionHeader from "./SectionHeader";

// Latest Essays grid (2026 platform spec §2.3): the essays passed in
// are already the published list minus the lead, newest first. 3-col
// grid of 6 EssayCards, equal height (items-stretch, cards h-full).
const LatestWriting = ({ blogs }) => {
  const latest = (blogs || []).slice(0, 6);
  if (latest.length === 0) return null;
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Latest essays">
      <SectionHeader index="01" title="Latest Essays" href="/categories/all" linkLabel="See all essays" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {latest.map((blog) => (
          <EssayCard key={blog.slug} blog={blog} />
        ))}
      </div>
    </section>
  );
};

export default LatestWriting;
