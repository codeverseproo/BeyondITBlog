import Link from 'next/link';
import { blogs } from '@/.velite/generated';
import { getPublishedBlogs } from "@/src/utils";

// Previous / next essay — ruled rows, not cards. Published posts only
// (the old version read the raw Velite list, so drafts could appear
// here). Server component: the corpus import stays server-side.
const PrevNextNav = ({ slug }) => {
  const sorted = [...getPublishedBlogs(blogs)].sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
  const idx = sorted.findIndex((b) => b.slug === slug);

  if (idx === -1) return null;

  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx < sorted.length - 1 ? sorted[idx + 1] : null;

  if (!prev && !next) return null;

  return (
    <nav aria-label="Previous and next essays" className="w-full mt-12">
      {prev && (
        <Link href={`/blogs/${prev.slug}`} className="group flex items-baseline gap-4 py-5 border-t border-border">
          <span className="text-sm font-medium text-muted-foreground shrink-0">← Previous essay</span>
          <span className="title-sweep font-mr font-semibold text-lg leading-snug text-dark dark:text-light line-clamp-2">
            {prev.title}
          </span>
        </Link>
      )}
      {next && (
        <Link href={`/blogs/${next.slug}`} className="group flex items-baseline gap-4 py-5 border-t border-b border-border">
          <span className="text-sm font-medium text-muted-foreground shrink-0">Next essay →</span>
          <span className="title-sweep font-mr font-semibold text-lg leading-snug text-dark dark:text-light line-clamp-2">
            {next.title}
          </span>
        </Link>
      )}
    </nav>
  );
};

export default PrevNextNav;
