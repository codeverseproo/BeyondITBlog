import React from "react";
import EssayCard from "./EssayCard";
import SectionHeader from "./SectionHeader";

// Latest Essays grid (spec 03 §3.4 H3): the essays passed in are already
// the published list minus the lead, newest first. Renders up to 6 in a
// 2-column grid, numbered 01–06 in reading order.
const LatestWriting = ({ blogs }) => {
  const latest = (blogs || []).slice(0, 6);
  if (latest.length === 0) return null;
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10" aria-label="Latest essays">
      <SectionHeader index="01" title="Latest Essays" href="/categories/all" linkLabel="See all essays" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {latest.map((blog, i) => (
          <EssayCard key={blog.slug} blog={blog} index={i} />
        ))}
      </div>
    </section>
  );
};

export default LatestWriting;
