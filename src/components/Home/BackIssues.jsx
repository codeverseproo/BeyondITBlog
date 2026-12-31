import Image from "next/image";
import Link from "next/link";
import React from "react";
import { formatIssueDateLong } from "@/src/lib/issue";
import { essayInitials } from "./ContentsList";

// Back issues (Phase 12 spec §3.6): the 4 most recent earlier issues
// as a strip — cover thumb (the issue lead's banner, 16:10), issue Nº
// + Sunday cover date, lead title, essay count that week. Counts are
// computed at build time, never copied. Each block links to the issue
// lead's essay page (no dedicated issue route yet — spec §12).
// Title height is a fixed 2-line clamp (bounded alignment floor,
// allowed by the Phase 11 rule). Columns are independent (items-start),
// bottoms need not align.
const BackIssues = ({ issues }) => {
  const list = (issues || []).slice(0, 4);
  if (list.length === 0) return null;
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 items-start">
      {list.map((issue) => (
        <Link key={issue.number} href={issue.lead.url} prefetch={false} className="group block">
          {issue.lead.image?.src ? (
            <span className="relative block aspect-[16/10] overflow-hidden rounded bg-muted">
              <Image
                src={issue.lead.image.src}
                placeholder="blur"
                blurDataURL={issue.lead.image.blurDataURL}
                alt=""
                width={480}
                height={300}
                className="w-full h-full object-cover"
                sizes="(max-width: 1024px) 50vw, 300px"
              />
            </span>
          ) : (
            <span className="flex aspect-[16/10] items-center justify-center rounded bg-accent px-4" aria-hidden="true">
              <span className="font-mr text-xl font-semibold text-on-accent line-clamp-2 text-center">
                {essayInitials(issue.lead.title)}
              </span>
            </span>
          )}
          <span className="mt-3 block font-mono text-xs text-muted-foreground">
            ISSUE Nº {issue.number} — {formatIssueDateLong(issue.coverDate)}
          </span>
          <span className="title-sweep mt-1 block font-mr font-semibold text-lg leading-[1.3] text-dark dark:text-light line-clamp-2 min-h-[47px]">
            {issue.lead.title}
          </span>
          <span className="mt-1 block font-mono text-xs text-muted-foreground">
            {issue.count} {issue.count === 1 ? "ESSAY" : "ESSAYS"}
          </span>
        </Link>
      ))}
    </div>
  );
};

export default BackIssues;
