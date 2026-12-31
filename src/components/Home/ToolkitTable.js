import React from "react";

// Toolkits (2026 platform spec §2.7): compact table — toolkit name,
// what it does, tests passing, link. 3–4 rows max on the homepage.
// Data contract: a published post carries `toolkitRepo` (link),
// `toolkitName` (name), `toolkitWhat` (one line) and `toolkitTests`
// (e.g. "12/12") in frontmatter. Today no published post carries any
// of these fields, so the section renders nothing — a toolkit table
// with invented names or test counts would be fabrication, and a
// table with no rows would be dead space. Once a post ships a
// toolkit, this renders it with no other change.
const ToolkitTable = ({ blogs }) => {
  const toolkits = (blogs || [])
    .filter((b) => b.isPublished !== false && b.toolkitRepo)
    .slice(0, 4);
  if (toolkits.length === 0) return null;
  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10" aria-label="Toolkits">
      <div className="border-b-2 border-dark dark:border-light pb-4 mb-6">
        <h2 className="font-mr font-semibold text-[28px] leading-[1.15] tracking-tight text-dark dark:text-light">
          Toolkits
        </h2>
      </div>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-left text-base">
          <thead>
            <tr className="bg-muted text-sm text-muted-foreground">
              <th scope="col" className="px-4 py-3 font-semibold">Toolkit</th>
              <th scope="col" className="px-4 py-3 font-semibold">What it does</th>
              <th scope="col" className="px-4 py-3 font-semibold">Tests</th>
              <th scope="col" className="px-4 py-3 font-semibold">Link</th>
            </tr>
          </thead>
          <tbody>
            {toolkits.map((b) => (
              <tr key={b.slug} className="border-t border-border">
                <td className="px-4 py-3 font-semibold text-dark dark:text-light">{b.toolkitName || b.framework || b.title}</td>
                <td className="px-4 py-3 text-ink-soft">{b.toolkitWhat || b.frameworkShort || b.description}</td>
                <td className="px-4 py-3 text-ink-soft whitespace-nowrap">{b.toolkitTests || "—"}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <a href={b.toolkitRepo} target="_blank" rel="noopener noreferrer" className="link-sweep text-cobalt-text font-semibold text-sm">
                    Get the toolkit
                  </a>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ToolkitTable;
