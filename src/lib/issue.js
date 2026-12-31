// The issue model (Phase 12, "The Current Issue" spec §2).
//
// An issue is one publication week (Monday–Sunday). Everything is
// computed at build time from frontmatter — never hand-typed per week —
// so the numbers below stay true as essays publish:
//
//   issueNumber = ordinal of the publication week among all weeks with
//                 ≥1 published essay, ordered chronologically.
//   issueWeek   = Monday–Sunday of the lead essay's publication week.
//   coverDate   = the Sunday of that week.
//   contents    = the issue week's essays first, then the newest essays
//                 from earlier weeks, until 6 rows. Thin-week fallback
//                 (mandatory): a week with 1 essay still yields 6 rows —
//                 rows 02–06 are the 5 newest earlier essays.
//   backIssues  = the 4 most recent earlier issues.
//
// Grounded values on 31 Dec 2026: 38 distinct publication weeks (first
// essay 20 Jul 2024, latest 24 Jul 2026), so the current issue is Nº 38,
// week of 20–26 Jul 2026, cover date Sunday 26 Jul 2026.
//
// All date math is UTC: `publishedAt` is an ISO string with an offset,
// and a week boundary must not move with the build machine's timezone.
//
// A 0-new-essay week cannot arise in this model — the issue week is
// defined by the newest essay's week, so the current issue always has
// ≥1 essay. The "no new essay this week" line in the spec therefore has
// no trigger from frontmatter alone; it is not faked here.

const MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTHS_LONG = ["JANUARY", "FEBRUARY", "MARCH", "APRIL", "MAY", "JUNE", "JULY", "AUGUST", "SEPTEMBER", "OCTOBER", "NOVEMBER", "DECEMBER"];
const DAYS_LONG = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];

function toUTCDate(value) {
  return value instanceof Date ? value : new Date(value);
}

// Monday (UTC, YYYY-MM-DD) of the week containing `date`.
export function mondayOfWeekUTC(date) {
  const d = toUTCDate(date);
  const day = d.getUTCDay(); // 0 = Sunday
  const monday = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((day + 6) % 7)));
  return monday.toISOString().slice(0, 10);
}

// Sunday (UTC, YYYY-MM-DD) of the week starting on `monday` (YYYY-MM-DD).
export function sundayOfWeekUTC(monday) {
  const [y, m, day] = monday.split("-").map(Number);
  const sunday = new Date(Date.UTC(y, m - 1, day + 6));
  return sunday.toISOString().slice(0, 10);
}

// "26 JUL 2026" from an ISO date (UTC).
export function formatIssueDate(iso) {
  const d = toUTCDate(iso);
  return `${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// "SUNDAY 26 JULY 2026" from an ISO date (UTC).
export function formatIssueDateLong(iso) {
  const d = toUTCDate(iso);
  return `${DAYS_LONG[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS_LONG[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

// "26 JULY 2026" (long month, no weekday) — back-issue strip labels.
export function formatIssueDateLongNoWeekday(iso) {
  const d = toUTCDate(iso);
  return `${d.getUTCDate()} ${MONTHS_LONG[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

function sortNewestFirst(blogs) {
  return [...blogs].sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
}

// All issues, chronological: [{ number, weekStart, coverDate, lead, essays, count }]
export function getIssues(publishedBlogs) {
  const byWeek = new Map();
  for (const blog of publishedBlogs || []) {
    const week = mondayOfWeekUTC(blog.publishedAt);
    if (!byWeek.has(week)) byWeek.set(week, []);
    byWeek.get(week).push(blog);
  }
  const weeks = [...byWeek.keys()].sort();
  return weeks.map((weekStart, i) => {
    const essays = sortNewestFirst(byWeek.get(weekStart));
    return {
      number: i + 1,
      weekStart,
      coverDate: sundayOfWeekUTC(weekStart),
      lead: essays[0],
      essays,
      count: essays.length,
    };
  });
}

// The current issue: the newest week. `lead` is the getLeadBlog essay
// (featured pin or newest); the issue week is the lead's week.
export function getCurrentIssue(publishedBlogs, lead) {
  const issues = getIssues(publishedBlogs);
  if (issues.length === 0 || !lead) return null;
  const sorted = sortNewestFirst(publishedBlogs);
  const leadWeek = mondayOfWeekUTC(lead.publishedAt);
  const issue = issues.find((entry) => entry.weekStart === leadWeek) || issues[issues.length - 1];
  const issueEssays = sortNewestFirst(issue.essays);
  // Contents: the issue week's essays first, then the newest earlier
  // essays, until 6 rows. Thin-week fallback: a 1-essay week still
  // yields 6 rows (rows 02–06 from the archive).
  const earlier = sorted.filter((b) => mondayOfWeekUTC(b.publishedAt) !== issue.weekStart);
  const contents = [...issueEssays, ...earlier].slice(0, 6);
  const backIssues = issues
    .filter((entry) => entry.number < issue.number)
    .slice(-4)
    .reverse();
  return {
    number: issue.number,
    weekStart: issue.weekStart,
    coverDate: issue.coverDate,
    lead,
    issueEssays,
    contents,
    isThinWeek: issueEssays.length === 1,
    backIssues,
    totalIssues: issues.length,
    totalEssays: publishedBlogs.length,
  };
}

// The issue an essay was published in (its publication week).
export function getIssueForBlog(publishedBlogs, blog) {
  if (!blog) return null;
  const issues = getIssues(publishedBlogs);
  const week = mondayOfWeekUTC(blog.publishedAt);
  return issues.find((entry) => entry.weekStart === week) || null;
}

// Issue-relative prev/next for an article page. Within the same issue
// week first; when the essay is alone in its week, fall back to
// chronological prev/next (labelled "Previous essay" / "Next essay").
// Returns { prev, next, inIssue } — either may be null at the ends.
export function getIssueNeighbours(publishedBlogs, blog) {
  if (!blog) return { prev: null, next: null, inIssue: false };
  const issue = getIssueForBlog(publishedBlogs, blog);
  const sorted = sortNewestFirst(publishedBlogs);
  const idx = sorted.findIndex((b) => b.slug === blog.slug);
  if (idx === -1) return { prev: null, next: null, inIssue: false };
  // Chronological neighbours: sorted is newest-first, so "previous"
  // (older) is idx + 1 and "next" (newer) is idx - 1.
  const chronologicalPrev = idx + 1 < sorted.length ? sorted[idx + 1] : null;
  const chronologicalNext = idx > 0 ? sorted[idx - 1] : null;
  if (!issue || issue.essays.length <= 1) {
    return { prev: chronologicalPrev, next: chronologicalNext, inIssue: false };
  }
  // In a multi-essay week the neighbours are within the issue week
  // only — no chronological spillover at the issue boundary (spec
  // §4: the chronological fallback applies only when the essay is
  // alone in its week).
  const inIssue = sortNewestFirst(issue.essays);
  const inIdx = inIssue.findIndex((b) => b.slug === blog.slug);
  return {
    prev: inIdx + 1 < inIssue.length ? inIssue[inIdx + 1] : null,
    next: inIdx > 0 ? inIssue[inIdx - 1] : null,
    inIssue: true,
  };
}
