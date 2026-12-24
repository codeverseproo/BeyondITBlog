import Link from 'next/link';
import { blogs } from '@/.velite/generated';
import { getPublishedBlogs } from '@/src/utils';

const PrevNextNav = ({ slug }) => {
  const sorted = [...getPublishedBlogs(blogs)].sort((a, b) => new Date(a.publishedAt) - new Date(b.publishedAt));
  const idx = sorted.findIndex((b) => b.slug === slug);

  if (idx === -1) return null;

  const prev = idx > 0 ? sorted[idx - 1] : null;
  const next = idx < sorted.length - 1 ? sorted[idx + 1] : null;

  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Previous and next posts"
      className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 my-12"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {prev ? (
          <Link
            href={`/blogs/${prev.slug}`}
            className="group flex flex-col p-4 rounded-lg border border-border hover:border-primary/40 transition-colors"
          >
            <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              ← Previous
            </span>
            <span className="text-sm font-medium group-hover:text-primary transition-colors line-clamp-2">
              {prev.title}
            </span>
          </Link>
        ) : (
          <div />
        )}

        {next ? (
          <Link
            href={`/blogs/${next.slug}`}
            className="group flex flex-col p-4 rounded-lg border border-border hover:border-primary/40 transition-colors text-right sm:text-left"
          >
            <span className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
              Next →
            </span>
            <span className="text-sm font-medium group-hover:text-primary transition-colors line-clamp-2">
              {next.title}
            </span>
          </Link>
        ) : (
          <div />
        )}
      </div>
    </nav>
  );
};

export default PrevNextNav;