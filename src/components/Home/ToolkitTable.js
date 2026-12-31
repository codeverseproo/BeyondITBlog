import React from "react";
import Link from "next/link";

// Toolkits (Phase 12 spec §3.7): a hairline table — toolkit name +
// owning essay (linked), what it does, tests passing, link. No card,
// no panel chrome beyond a 1px hairline table. Data contract: a
// published post carries `toolkitRepo` (link), `toolkitName` (name),
// `toolkitWhat` (one line) and `toolkitTests` (e.g. "12/12") in
// frontmatter. Today no published post carries any of these fields,
// so the section renders nothing on the homepage — a toolkit table
// with invented names or test counts would be fabrication. The
// Toolkits page (/tools) passes `showEmptyState` and renders the one
// honest line instead: "No toolkit has shipped with a published essay
// yet." — never an empty table.
const ToolkitTable = ({ blogs, showEmptyState = false }) => {
  const toolkits = (blogs || [])
    .filter((b) => b.isPublished !== false && b.toolkitRepo)
    .slice(0, 4);
  if (toolkits.length === 0) {
    if (!showEmptyState) return null;
    return (
      <p className="text-base text-ink-soft leading-relaxed">
        No toolkit has shipped with a published essay yet.
      </p>
    );
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-base border-t border-border">
        <thead>
          <tr className="text-sm text-muted-foreground border-b border-border">
            <th scope="col" className="py-3 pr-4 font-semibold">Toolkit</th>
            <th scope="col" className="py-3 pr-4 font-semibold">What it does</th>
            <th scope="col" className="py-3 pr-4 font-semibold">Tests</th>
            <th scope="col" className="py-3 font-semibold">Get it</th>
          </tr>
        </thead>
        <tbody>
          {toolkits.map((b) => (
            <tr key={b.slug} className="border-b border-border align-top">
              <td className="py-4 pr-4">
                <span className="font-semibold text-dark dark:text-light">{b.toolkitName || b.framework || b.title}</span>
                <span className="mt-1 block text-sm text-muted-foreground">
                  <Link href={b.url} prefetch={false} className="link-sweep">
                    {b.title}
                  </Link>
                </span>
              </td>
              <td className="py-4 pr-4 text-ink-soft">{b.toolkitWhat || b.frameworkShort || b.description}</td>
              <td className="py-4 pr-4 font-mono text-sm text-ink-soft whitespace-nowrap">
                {b.toolkitTests ? `${b.toolkitTests} PASS` : "—"}
              </td>
              <td className="py-4 whitespace-nowrap">
                <a href={b.toolkitRepo} target="_blank" rel="noopener noreferrer" className="link-sweep text-accent font-semibold text-sm">
                  Get the toolkit
                </a>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ToolkitTable;
