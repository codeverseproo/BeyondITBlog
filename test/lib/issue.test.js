import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  mondayOfWeekUTC,
  sundayOfWeekUTC,
  formatIssueDate,
  formatIssueDateLong,
  getIssues,
  getCurrentIssue,
  getIssueForBlog,
  getIssueNeighbours,
} from '@/src/lib/issue';

// Minimal fixture blogs: two weeks, one thin (1 essay) and one with 3.
const fixture = [
  { slug: 'week2-lead', title: 'Week 2 Lead', publishedAt: '2026-07-24T10:00:00.000Z', tags: ['ai-security'], readingTime: { text: '8 min read' }, image: { src: '/blogs/banner-a.jpg' }, url: '/blogs/week2-lead' },
  { slug: 'week1-c', title: 'Week 1 C', publishedAt: '2026-03-31T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '5 min read' }, image: { src: '/blogs/banner-c.jpg' }, url: '/blogs/week1-c' },
  { slug: 'week1-b', title: 'Week 1 B', publishedAt: '2026-03-30T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '4 min read' }, image: { src: '/blogs/banner-b.jpg' }, url: '/blogs/week1-b' },
  { slug: 'week1-a', title: 'Week 1 A', publishedAt: '2026-03-30T08:00:00.000Z', tags: ['architecture'], readingTime: { text: '6 min read' }, image: { src: '/blogs/banner-a2.jpg' }, url: '/blogs/week1-a' },
];

describe('issue model (Phase 12 spec §2)', () => {
  it('weeks start Monday and cover dates are the Sunday (UTC)', () => {
    expect(mondayOfWeekUTC('2026-07-24T10:00:00.000Z')).toBe('2026-07-20');
    expect(mondayOfWeekUTC('2026-03-31T10:00:00.000Z')).toBe('2026-03-30');
    expect(mondayOfWeekUTC('2026-03-29T10:00:00.000Z')).toBe('2026-03-23');
    expect(sundayOfWeekUTC('2026-07-20')).toBe('2026-07-26');
    expect(formatIssueDate('2026-07-26T00:00:00.000Z')).toBe('26 JUL 2026');
    expect(formatIssueDateLong('2026-07-26T00:00:00.000Z')).toBe('SUNDAY 26 JULY 2026');
  });

  it('numbers issues chronologically from the first publication week', () => {
    const issues = getIssues(fixture);
    expect(issues).toHaveLength(2);
    expect(issues[0].number).toBe(1);
    expect(issues[0].weekStart).toBe('2026-03-30');
    expect(issues[0].count).toBe(3);
    expect(issues[0].lead.slug).toBe('week1-c');
    expect(issues[1].number).toBe(2);
    expect(issues[1].coverDate).toBe('2026-07-26');
  });

  it('thin-week fallback: a 1-essay week still yields 6 contents rows from the archive', () => {
    // All five in the same earlier week (Mon 2026-03-02), so the
    // fixture has 3 issues total.
    const extra = [
      { slug: 'w0-e', title: 'W0 E', publishedAt: '2026-03-06T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '3 min read' }, image: { src: '/blogs/e.jpg' }, url: '/blogs/w0-e' },
      { slug: 'w0-d', title: 'W0 D', publishedAt: '2026-03-05T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '3 min read' }, image: { src: '/blogs/d.jpg' }, url: '/blogs/w0-d' },
      { slug: 'w0-c', title: 'W0 C', publishedAt: '2026-03-04T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '3 min read' }, image: { src: '/blogs/c.jpg' }, url: '/blogs/w0-c' },
      { slug: 'w0-b', title: 'W0 B', publishedAt: '2026-03-03T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '3 min read' }, image: { src: '/blogs/b.jpg' }, url: '/blogs/w0-b' },
      { slug: 'w0-a', title: 'W0 A', publishedAt: '2026-03-02T10:00:00.000Z', tags: ['web-dev'], readingTime: { text: '3 min read' }, image: { src: '/blogs/a.jpg' }, url: '/blogs/w0-a' },
    ];
    const issue = getCurrentIssue([...fixture, ...extra], fixture[0]);
    expect(issue.number).toBe(3);
    expect(issue.isThinWeek).toBe(true);
    expect(issue.contents).toHaveLength(6);
    expect(issue.contents[0].slug).toBe('week2-lead');
    expect(issue.contents[1].slug).toBe('week1-c');
    expect(issue.backIssues).toHaveLength(2);
    expect(issue.backIssues[0].number).toBe(2);
  });

  it('issue neighbours stay inside the issue week, falling back to chronological', () => {
    // week1-c is in a 3-essay week: neighbours are the other two, in-issue.
    const inIssue = getIssueNeighbours(fixture, fixture[1]);
    expect(inIssue.inIssue).toBe(true);
    expect(inIssue.prev.slug).toBe('week1-b');
    expect(inIssue.next).toBe(null);
    // week2-lead is alone in its week: chronological fallback.
    const alone = getIssueNeighbours(fixture, fixture[0]);
    expect(alone.inIssue).toBe(false);
    expect(alone.prev.slug).toBe('week1-c');
    expect(alone.next).toBe(null);
  });

  it('finds the issue an essay was published in', () => {
    const issue = getIssueForBlog(fixture, fixture[2]);
    expect(issue.number).toBe(1);
    expect(issue.coverDate).toBe('2026-04-05');
  });
});

// Guard 5 (spec §11): issueNumber equals the count of distinct
// publication weeks in the built content; contents is 6 whenever
// ≥6 essays exist. Read against the real generated corpus.
describe('issue model against the real corpus', () => {
  const blogs = JSON.parse(readFileSync(resolve(process.cwd(), '.velite/generated/blogs.json'), 'utf8'));
  const published = blogs.filter((b) => b.isPublished !== false);

  it('current issue is Nº 39, week of 28 Dec 2026–3 Jan 2027, lead is the Idea 02 essay', () => {
    const lead = published.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))[0];
    const issue = getCurrentIssue(published, lead);
    expect(issue.number).toBe(39);
    expect(issue.totalIssues).toBe(39);
    expect(issue.weekStart).toBe('2026-12-28');
    expect(issue.coverDate).toBe('2027-01-03');
    expect(issue.lead.slug).toBe('web-developers-minus-22-ai-specialists-plus-38-wef-future-of-jobs-2027');
    expect(issue.isThinWeek).toBe(true);
    expect(issue.contents).toHaveLength(6);
    expect(issue.contents.map((b) => b.slug)).toEqual([
      'web-developers-minus-22-ai-specialists-plus-38-wef-future-of-jobs-2027',
      'ai-security-guardrail-vulnerability',
      'ai-agent-backpressure-guide',
      'ingress-nginx-open-source-sustainability',
      '7-reasons-top-engineering-teams-are-ditching-mcp',
      '7-signs-youre-in-the-ai-career-trap',
    ]);
    expect(issue.backIssues.map((i) => i.number)).toEqual([38, 37, 36, 35]);
    expect(issue.backIssues[0].lead.slug).toBe('ai-security-guardrail-vulnerability');
    expect(issue.backIssues[0].count).toBe(1);
    expect(issue.backIssues[2].count).toBe(1);
  });

  it('department counts are the first-tag counts (27 / 9 / 26)', () => {
    const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    const count = (tag) => published.filter((b) => slugify(b.tags?.[0] || '') === tag).length;
    expect(count('ai-and-agents')).toBe(27);
    expect(count('architecture')).toBe(9);
    expect(count('web-dev')).toBe(26);
  });
});
