import Image from "next/image";
import Link from "next/link";
import React from "react";
import { formatIssueDate } from "@/src/lib/issue";
import { essayInitials } from "./ContentsList";

// The back-issues index (Phase 12 spec §8 Archive, §7 Newsletter):
// all issues as ruled rows — Nº, Sunday date, lead title, essay
// count — newest first, with a year subhead per year. Distinct from
// the Essays index: Archive is organised by *issue*, Essays by
// *essay*. `withThumbs` adds the lead's banner thumb (Archive); the
// newsletter past-issues list is text-only rows. Each row links to
// the issue lead's essay page (no dedicated issue route yet).
const IssueIndex = ({ issues, withThumbs = false }) => {
  const list = issues || [];
  if (list.length === 0) return null;
  const byYear = new Map();
  for (const issue of list) {
    const year = new Date(issue.coverDate).getUTCFullYear();
    if (!byYear.has(year)) byYear.set(year, []);
    byYear.get(year).push(issue);
  }
  const years = [...byYear.keys()].sort((a, b) => b - a);
  return (
    <div>
      {years.map((year) => (
        <div key={year}>
          <h2 className="font-mr font-semibold text-2xl leading-tight text-dark dark:text-light mt-10 first:mt-0 border-b border-border pb-3">
            {year}
          </h2>
          <div>
            {byYear.get(year).map((issue) => (
              <Link
                key={issue.number}
                href={issue.lead.url}
                prefetch={false}
                id={`issue-${issue.number}`}
                className="group grid grid-cols-[64px_minmax(0,1fr)] sm:grid-cols-[96px_minmax(0,1fr)] gap-4 items-start border-t border-border py-4 last:border-b"
              >
                <span className="font-mono text-xs pt-1 text-muted-foreground">
                  Nº {issue.number}
                  <span className="block mt-1">{formatIssueDate(issue.coverDate)}</span>
                </span>
                <span className="min-w-0 flex items-start gap-4">
                  {withThumbs && (
                    issue.lead.image?.src ? (
                      <span className="relative hidden sm:block w-24 h-[72px] shrink-0 overflow-hidden rounded bg-muted">
                        <Image
                          src={issue.lead.image.src}
                          placeholder="blur"
                          blurDataURL={issue.lead.image.blurDataURL}
                          alt=""
                          width={96}
                          height={72}
                          className="w-full h-full object-cover"
                          sizes="96px"
                        />
                      </span>
                    ) : (
                      <span className="hidden sm:flex w-24 h-[72px] shrink-0 items-center justify-center rounded bg-accent font-mr text-lg font-semibold text-on-accent" aria-hidden="true">
                        {essayInitials(issue.lead.title)}
                      </span>
                    )
                  )}
                  <span className="min-w-0">
                    <span className="title-sweep block font-mr font-semibold text-xl leading-[1.3] text-dark dark:text-light line-clamp-2">
                      {issue.lead.title}
                    </span>
                    <span className="mt-1 block font-mono text-xs text-muted-foreground">
                      SUNDAY {formatIssueDate(issue.coverDate)} · {issue.count} {issue.count === 1 ? "ESSAY" : "ESSAYS"}
                    </span>
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default IssueIndex;
