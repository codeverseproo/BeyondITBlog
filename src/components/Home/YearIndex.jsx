import React from "react";
import { ContentsRow } from "./ContentsList";
import HeaderAd from "@/src/components/ads/HeaderAd";

// Year-grouped ruled index (Phase 12 spec §5.1): "2026" then "2025"
// then "2024" as Newsreader H2 24px subheads with a hairline; under
// each year, contents-format rows with a mono date column instead of a
// number. Every essay appears with its own banner thumbnail. Not a
// grid. `adAfter` inserts the existing ad slot after that many rows
// (essays index only — the existing placement rule, kept).
const YearIndex = ({ blogs, adAfter }) => {
  const list = blogs || [];
  if (list.length === 0) return null;
  const byYear = new Map();
  for (const blog of list) {
    const year = new Date(blog.publishedAt).getUTCFullYear();
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(blog);
  }
  const years = [...byYear.keys()].sort((a, b) => b - a);
  let rowCount = 0;
  return (
    <div>
      {years.map((year) => (
        <div key={year}>
          <h2 className="font-mr font-semibold text-2xl leading-tight text-dark dark:text-light mt-10 first:mt-0 border-b border-border pb-3">
            {year}
          </h2>
          <div>
            {byYear.get(year).map((blog) => {
              rowCount += 1;
              const row = <ContentsRow key={blog.slug} blog={blog} layout="date" />;
              if (adAfter != null && rowCount === adAfter) {
                return (
                  <React.Fragment key={blog.slug}>
                    {row}
                    <div className="py-6 flex justify-center">
                      <HeaderAd />
                    </div>
                  </React.Fragment>
                );
              }
              return row;
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default YearIndex;
