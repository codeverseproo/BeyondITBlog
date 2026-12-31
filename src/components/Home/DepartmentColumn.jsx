import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import React from "react";
import { slug } from "@/src/utils/slug";

// One department column (Phase 12 spec §3.5): name + blurb + post
// count + the 3 newest essays as thumbnail rows + footer link.
// Columns are independent — content-height only, bottoms need not
// align, never stretched to match a neighbour (Phase 11 lesson). A department is the pillar tag: an essay belongs to the
// department named by its FIRST tag (the repo's pillar convention —
// `tags[0]` is the pillar everywhere else), so the count and the rows
// agree. Grounded counts: AI Agents 26, Architecture 9, Web
// Development 26 — computed here, not copied.
const DepartmentColumn = ({ pillar, blogs }) => {
  const deptBlogs = (blogs || [])
    .filter((b) => b.isPublished !== false)
    .filter((b) => slug(b.tags?.[0] || "") === slug(pillar.tag))
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  const rows = deptBlogs.slice(0, 3);
  if (rows.length === 0) return null;
  return (
    <div>
      <h3 className="font-mr font-semibold text-[22px] leading-tight text-dark dark:text-light">
        <Link href={`/categories/${slug(pillar.tag)}`} prefetch={false} className="title-sweep">
          {pillar.title}
        </Link>
      </h3>
      <p className="mt-1 text-[15px] text-ink-soft line-clamp-1 leading-relaxed">{pillar.blurb}</p>
      <p className="mt-1 font-mono text-xs text-muted-foreground">
        {deptBlogs.length} {deptBlogs.length === 1 ? "ESSAY" : "ESSAYS"}
      </p>
      <div className="mt-4 flex flex-col gap-3">
        {rows.map((blog) => (
          <Link key={blog.slug} href={blog.url} prefetch={false} className="group flex items-center gap-3">
            {blog.image?.src ? (
              <span className="relative block w-12 h-9 shrink-0 overflow-hidden rounded bg-muted">
                <Image
                  src={blog.image.src}
                  placeholder="blur"
                  blurDataURL={blog.image.blurDataURL}
                  alt=""
                  width={48}
                  height={36}
                  className="w-full h-full object-cover"
                  sizes="48px"
                />
              </span>
            ) : (
              <span className="flex w-12 h-9 shrink-0 items-center justify-center rounded bg-accent font-mr text-xs font-semibold text-on-accent" aria-hidden="true">
                {(blog.title || "B").slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="min-w-0">
              <span className="title-sweep block text-[15px] font-semibold leading-[1.4] text-dark dark:text-light line-clamp-2">
                {blog.title}
              </span>
              <span className="mt-0.5 block font-mono text-xs text-muted-foreground">
                {format(new Date(blog.publishedAt), "d MMM yyyy").toUpperCase()}
              </span>
            </span>
          </Link>
        ))}
      </div>
      <p className="mt-4">
        <Link href={`/categories/${slug(pillar.tag)}`} className="link-sweep font-mono text-xs font-medium text-accent">
          All {pillar.title} essays →
        </Link>
      </p>
    </div>
  );
};

export default DepartmentColumn;
