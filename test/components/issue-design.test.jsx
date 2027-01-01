import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

// next/image and next/link render real <img>/<a> in these tests so
// the thumbnail and cover contracts can be asserted on the DOM.
vi.mock('next/image', () => ({
  default: ({ src, alt, width, height, className }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} className={className} />
  ),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }) => (
    <a href={href} {...props}>{children}</a>
  ),
}));

import IssueCover from '@/src/components/Home/IssueCover';
import { ContentsList } from '@/src/components/Home/ContentsList';
import BackIssues from '@/src/components/Home/BackIssues';

const lead = {
  slug: 'ai-security-guardrail-vulnerability',
  title: 'The Guardrail Gap: When Safety Blocks Defenders',
  description: 'A Hugging Face breach showed the paradox.',
  inShort: 'Defenders’ hosted AI models refused to analyse the attack.',
  publishedAt: '2026-07-24T10:00:00.000Z',
  tags: ['ai-security', 'machine-learning'],
  readingTime: { text: '8 min read' },
  image: { src: '/blogs/banner-1d4e86a7.jpg', width: 1200, height: 675, blurDataURL: 'data:image/jpeg;base64,x' },
  url: '/blogs/ai-security-guardrail-vulnerability',
};

const row = (slug, title, date) => ({
  slug,
  title,
  description: `${title} — deck.`,
  publishedAt: date,
  tags: ['ai-and-agents'],
  readingTime: { text: '15 min read' },
  image: { src: `/blogs/${slug}.jpg`, width: 800, height: 500, blurDataURL: 'data:image/jpeg;base64,x' },
  url: `/blogs/${slug}`,
});

const issue = {
  number: 38,
  weekStart: '2026-07-20',
  coverDate: '2026-07-26',
  lead,
  contents: [
    lead,
    row('ai-agent-backpressure-guide', 'AI Agent Backpressure for Code Review Bottlenecks', '2026-06-01T10:00:00.000Z'),
    row('ingress-nginx-open-source-sustainability', 'Ingress-NGINX Went Dark', '2026-04-17T10:00:00.000Z'),
    row('ditching-mcp', 'Why Top Engineering Teams Are Ditching MCP', '2026-03-31T10:00:00.000Z'),
    row('career-trap', '7 Signs You Are in the AI Career Trap', '2026-03-31T10:00:00.000Z'),
    row('claude-md', 'Why CLAUDE.md Rules Get Ignored (And the Fix)', '2026-03-31T10:00:00.000Z'),
  ],
  isThinWeek: true,
  backIssues: [],
  totalIssues: 38,
  totalEssays: 157,
};

describe('cover contract (Phase 12 spec §11 guard 2)', () => {
  it('renders one H1, the lead banner at cover scale, and the title panel overlapping by --cover-overlap', () => {
    const { container } = render(<IssueCover issue={issue} lead={lead} />);
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent('The Guardrail Gap: When Safety Blocks Defenders');
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    // Phase 13: the cover is a prebuilt derivative from the manifest,
    // not the Velite JPEG — AVIF/WebP srcset, true dimensions.
    expect(img.getAttribute('src')).toBe('/_media/aa4b9b8c16e9/aa4b9b8c16e9-1200.webp');
    expect(img.getAttribute('width')).toBe('1376');
    expect(img.getAttribute('height')).toBe('768');
    const avif = container.querySelector('source[type="image/avif"]');
    expect(avif).not.toBeNull();
    expect(avif.getAttribute('srcset')).toContain('aa4b9b8c16e9-1200.avif');
    expect(img.className).toContain('aspect-[16/9]');
    const panel = container.querySelector('[data-cover-panel]');
    expect(panel).not.toBeNull();
    expect(panel.style.marginTop).toBe('calc(-1 * var(--cover-overlap))');
    // No gradient / scrim anywhere in the cover.
    expect(container.innerHTML).not.toMatch(/gradient|scrim|bg-gradient/);
    expect(screen.getByText(/THE FEATURE — ISSUE Nº 38/i)).toBeInTheDocument();
    expect(screen.getByText(/Issue Nº 38 contains 6 essays/)).toBeInTheDocument();
  });

  it('renders a solid ink panel with the title when the lead has no banner', () => {
    const noBanner = { ...lead, image: null };
    const { container } = render(<IssueCover issue={issue} lead={noBanner} />);
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(lead.title);
  });
});

describe('thumbnail contract (Phase 12 spec §11 guard 3)', () => {
  it('every contents row renders an <img> with the post’s own banner URL', () => {
    const { container } = render(<ContentsList contents={issue.contents} totalEssays={157} isThinWeek />);
    const imgs = [...container.querySelectorAll('img')];
    expect(imgs).toHaveLength(6);
    // Phase 13: real slugs resolve to prebuilt /_media/ derivatives;
    // fictional fixture slugs (not in the manifest) fall back to the
    // legacy Velite JPEG. Either way every row has a real <img> with
    // a truthy src, never an empty box.
    for (const img of imgs) {
      expect(img.getAttribute('src')).toBeTruthy();
      expect(img.getAttribute('src')).toMatch(/^\/(blogs|_media)\//);
    }
    // First three rows are real posts: derivatives, not JPEGs.
    for (const img of imgs.slice(0, 3)) {
      expect(img.getAttribute('src')).toMatch(/^\/_media\//);
    }
    // Last three rows are fictional fixture slugs: legacy fallback.
    for (const img of imgs.slice(3)) {
      expect(img.getAttribute('src')).toMatch(/^\/blogs\//);
    }
    expect(screen.getByText(/ROWS 02–06 ARE FROM THE ARCHIVE/)).toBeInTheDocument();
    expect(screen.getByText(/COVER STORY/i)).toBeInTheDocument();
  });

  it('a row with no banner renders the accent fallback block, never an empty src', () => {
    const noBanner = { ...row('no-banner-post', 'Post Without A Banner', '2026-03-01T10:00:00.000Z'), image: null };
    const { container } = render(<ContentsList contents={[lead, noBanner]} totalEssays={157} />);
    const imgs = [...container.querySelectorAll('img')];
    expect(imgs).toHaveLength(1);
    expect(container.querySelector('.bg-accent')).not.toBeNull();
    expect(container.innerHTML).not.toMatch(/src=""/);
  });

  it('every back-issue block renders the issue lead’s banner', () => {
    const backIssues = [
      { number: 37, coverDate: '2026-06-07', lead: row('ai-agent-backpressure-guide', 'AI Agent Backpressure for Code Review Bottlenecks', '2026-06-01T10:00:00.000Z'), count: 1 },
      { number: 36, coverDate: '2026-04-19', lead: row('ingress-nginx-open-source-sustainability', 'Ingress-NGINX Went Dark', '2026-04-17T10:00:00.000Z'), count: 1 },
    ];
    const { container } = render(<BackIssues issues={backIssues} />);
    const imgs = [...container.querySelectorAll('img')];
    expect(imgs).toHaveLength(2);
    // Phase 13: both leads are real posts, so both render prebuilt
    // /_media/ card images, not Velite JPEGs.
    for (const img of imgs) {
      expect(img.getAttribute('src')).toMatch(/^\/_media\//);
    }
    expect(screen.getByText(/ISSUE Nº 37 — SUNDAY 7 JUNE 2026/)).toBeInTheDocument();
    expect(screen.getAllByText(/1 ESSAY/)).toHaveLength(2);
  });
});
