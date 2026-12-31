import { format } from "date-fns";
import Link from 'next/link';

// Previous / next essay — ruled rows, not cards (Phase 12 spec §4).
// Issue-relative: within the same issue week first, falling back to
// chronological prev/next when the essay is alone in its week
// (labelled "Previous essay" / "Next essay" in that case). The page
// computes the neighbours via lib/issue.js and passes them in — this
// component renders rows only (titles + dates).
const PrevNextNav = ({ prev, next, inIssue = false }) => {
  if (!prev && !next) return null;
  const prevLabel = inIssue ? "← Previous in this issue" : "← Previous essay";
  const nextLabel = inIssue ? "Next in this issue →" : "Next essay →";

  return (
    <nav aria-label="Previous and next essays" className="w-full mt-12">
      {prev && (
        <Link href={`/blogs/${prev.slug}`} className="group flex items-baseline gap-4 py-5 border-t border-border">
          <span className="text-sm font-medium text-muted-foreground shrink-0">{prevLabel}</span>
          <span className="min-w-0">
            <span className="title-sweep font-mr font-semibold text-lg leading-snug text-dark dark:text-light line-clamp-2">
              {prev.title}
            </span>
            <span className="mt-1 block font-mono text-xs text-muted-foreground">
              {format(new Date(prev.publishedAt), "d MMM yyyy").toUpperCase()}
            </span>
          </span>
        </Link>
      )}
      {next && (
        <Link href={`/blogs/${next.slug}`} className="group flex items-baseline gap-4 py-5 border-t border-b border-border">
          <span className="text-sm font-medium text-muted-foreground shrink-0">{nextLabel}</span>
          <span className="min-w-0">
            <span className="title-sweep font-mr font-semibold text-lg leading-snug text-dark dark:text-light line-clamp-2">
              {next.title}
            </span>
            <span className="mt-1 block font-mono text-xs text-muted-foreground">
              {format(new Date(next.publishedAt), "d MMM yyyy").toUpperCase()}
            </span>
          </span>
        </Link>
      )}
    </nav>
  );
};

export default PrevNextNav;
