import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, act } from '@testing-library/react';

// Phase 14 regression tests (PageSpeed Insights, 1 Jan 2027):
// - server-rendered in-article ads (no AdInjector),
// - ad slots keep their reserved space on no-fill,
// - the mid-article newsletter card heading is an H2,
// - TOC links use full-strength muted text (contrast),
// - the Idea 02 toolkit links use descriptive text.
vi.mock('next/dynamic', () => ({
  default: (loader) => {
    const Lazy = React.lazy(loader);
    return (props) => (
      <React.Suspense fallback={null}>
        <Lazy {...props} />
      </React.Suspense>
    );
  },
}));
vi.mock('next/image', () => ({
  default: ({ src, alt, ...props }) => {
    const resolved = typeof src === 'string' ? src : src?.src || '';
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={resolved} alt={alt || ''} {...props} />;
  },
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...props }) => (
    <a href={typeof href === 'string' ? href : href?.pathname || '#'} {...props}>
      {children}
    </a>
  ),
}));

vi.useFakeTimers();

import HeaderAd from '@/src/components/ads/HeaderAd';
import InArticleAd from '@/src/components/ads/InArticleAd';
import SidebarAd from '@/src/components/ads/SidebarAd';
import { adsConfig } from '@/src/config/ads.config';
import NewsletterCta from '@/src/components/MDX/NewsletterCta';
import TableOfContents from '@/src/components/Blog/TableOfContents';
import { interleaveInArticleAds } from '@/src/components/Blog/interleaveAds';

describe('Phase 14 — server-rendered in-article ads', () => {
  const injection = {
    enabled: true,
    minParagraphs: 6,
    paragraphInterval: 6,
    maxSlotsPerArticle: 2,
  };

  it('inserts one ad after the 6th and 12th top-level paragraphs, max 2', () => {
    const kids = Array.from({ length: 14 }, (_, i) => (
      <p key={i}>Paragraph {i + 1}</p>
    ));
    const out = interleaveInArticleAds(kids, injection);
    const adPositions = out
      .map((el, i) => (React.isValidElement(el) && el.type === InArticleAd ? i : -1))
      .filter((i) => i >= 0);
    expect(adPositions).toEqual([6, 13]);
    expect(out).toHaveLength(16);
  });

  it('inserts nothing when the body has fewer than minParagraphs paragraphs', () => {
    const kids = Array.from({ length: 5 }, (_, i) => (
      <p key={i}>Paragraph {i + 1}</p>
    ));
    expect(interleaveInArticleAds(kids, injection)).toHaveLength(5);
  });

  it('inserts nothing when injection is disabled', () => {
    const kids = Array.from({ length: 14 }, (_, i) => (
      <p key={i}>Paragraph {i + 1}</p>
    ));
    expect(
      interleaveInArticleAds(kids, { ...injection, enabled: false })
    ).toHaveLength(14);
  });

  it('counts only top-level <p> elements, not headings or lists', () => {
    const kids = [
      <h2 key="h">Heading</h2>,
      <p key="p1">One</p>,
      <ul key="u">
        <li>item</li>
      </ul>,
      <p key="p2">Two</p>,
      <p key="p3">Three</p>,
      <p key="p4">Four</p>,
      <p key="p5">Five</p>,
      <p key="p6">Six</p>,
    ];
    const out = interleaveInArticleAds(kids, injection);
    const ads = out.filter(
      (el) => React.isValidElement(el) && el.type === InArticleAd
    );
    expect(ads).toHaveLength(1);
  });
});

describe('Phase 14 — ad slots keep their reserved space on no-fill', () => {
  let mockPubads;
  let mockAdSlot;
  let sizeMappingBuilder;
  let slotRenderEndedHandler;
  let origInArticleLabel;
  let origSidebarLabel;

  const flushGPTCommands = () => {
    const gpt = window.googletag;
    if (gpt && gpt.cmd && gpt.cmd.length > 0) {
      const commands = [...gpt.cmd];
      gpt.cmd.length = 0;
      commands.forEach((cmd) => cmd());
    }
  };

  const setViewportWidth = (width) => {
    Object.defineProperty(window, 'innerWidth', {
      value: width,
      configurable: true,
    });
  };

  beforeEach(() => {
    origInArticleLabel = adsConfig.slots.inArticle.label;
    origSidebarLabel = adsConfig.slots.sidebar.label;
    delete window.__beyonditGptState;
    setViewportWidth(1024);
    slotRenderEndedHandler = null;

    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      defineSizeMapping: vi.fn(),
      getSlotElementId: vi.fn(() => 'div-gpt-ad-test'),
    };

    mockPubads = {
      setTargeting: vi.fn(),
      clearTargeting: vi.fn(),
      refresh: vi.fn(),
      getSlots: vi.fn(() => []),
      addEventListener: vi.fn((event, handler) => {
        if (event === 'slotRenderEnded') slotRenderEndedHandler = handler;
      }),
    };

    sizeMappingBuilder = {
      addSize: vi.fn(() => sizeMappingBuilder),
      build: vi.fn(() => 'mock-size-mapping'),
    };

    window.googletag = {
      cmd: [],
      pubads: vi.fn(() => mockPubads),
      defineSlot: vi.fn(() => mockAdSlot),
      display: vi.fn(),
      destroySlots: vi.fn(),
      sizeMapping: vi.fn(() => sizeMappingBuilder),
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
    adsConfig.slots.inArticle.label = origInArticleLabel;
    adsConfig.slots.sidebar.label = origSidebarLabel;
    delete window.__beyonditGptState;
    delete window.googletag;
    setViewportWidth(1024);
  });

  const fireEmptyRender = () => {
    flushGPTCommands();
    expect(slotRenderEndedHandler).toBeTypeOf('function');
    act(() => {
      slotRenderEndedHandler({ slot: mockAdSlot, isEmpty: true });
    });
  };

  it('InArticleAd reserves its height on the aside (GPT collapse cannot remove it)', () => {
    const { container } = render(<InArticleAd index={101} />);
    const aside = screen.getByRole('complementary', { name: 'Advertisement' });
    // 250px slot + 22px label line.
    expect(aside.style.minHeight).toBe('272px');
    const slotDiv = container.querySelector('div[id^="div-gpt-ad-article-"]');
    expect(slotDiv.style.minHeight).toBe('250px');
  });

  it('InArticleAd stays rendered on an empty GPT render (label hidden, space kept)', () => {
    render(<InArticleAd index={101} />);
    fireEmptyRender();

    const aside = screen.getByRole('complementary', { name: 'Advertisement' });
    expect(aside).toBeInTheDocument();
    expect(aside.style.minHeight).toBe('272px');
    expect(screen.getByText('Advertisement')).toHaveClass('invisible');
  });

  it('HeaderAd stays rendered on an empty GPT render (no collapse, no shift)', () => {
    render(<HeaderAd />);
    fireEmptyRender();

    expect(
      screen.getByRole('complementary', { name: 'Advertisement' })
    ).toBeInTheDocument();
    expect(screen.getByText('Advertisement')).toHaveClass('invisible');
    const reserved = document.querySelector('aside > div');
    expect(reserved).toHaveClass('min-h-[100px]', 'md:min-h-[90px]');
  });

  it('SidebarAd reserves its height on the aside and stays rendered on empty', () => {
    render(<SidebarAd />);
    const aside = screen.getByRole('complementary', { name: 'Advertisement' });
    expect(aside.style.minHeight).toBe('272px');
    fireEmptyRender();
    expect(aside).toBeInTheDocument();
    expect(screen.getByText('Advertisement')).toHaveClass('invisible');
  });
});

describe('Phase 14 — newsletter card heading order', () => {
  it('renders "Enjoying this article?" as an H2 (never skipping H1 -> H3)', () => {
    render(<NewsletterCta />);
    const heading = screen.getByRole('heading', { name: 'Enjoying this article?' });
    expect(heading.tagName).toBe('H2');
    expect(document.querySelector('aside h3')).toBeNull();
  });
});

describe('Phase 14 — TOC contrast', () => {
  it('inactive TOC links use full-strength muted text (no /70 opacity)', () => {
    const { container } = render(
      <TableOfContents
        headings={[
          { id: 'one', text: 'One', level: 2 },
          { id: 'two', text: 'Two', level: 3 },
        ]}
      />
    );
    const links = container.querySelectorAll('a');
    expect(links.length).toBe(2);
    links.forEach((link) => {
      expect(link.className).toContain('text-muted-foreground');
      expect(link.className).not.toContain('text-muted-foreground/70');
    });
  });
});

describe('Phase 14 — descriptive toolkit link text (Idea 02)', () => {
  it('the toolkit table links by description, not by raw URL', async () => {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const mdx = fs.readFileSync(
      path.resolve(
        'content/blogs/113-web-developers-ai-specialists-wef-2027/index.mdx'
      ),
      'utf8'
    );
    expect(mdx).toContain(
      '[Role Exposure Audit on GitHub](https://github.com/codeverseproo/role-exposure-audit)'
    );
    expect(mdx).toContain(
      '[Implementation Checklist (PDF)](https://beyondit.blog/toolkits/role-exposure-audit/checklist.pdf)'
    );
    // No raw URL as link text anywhere in the post.
    expect(mdx).not.toMatch(/\[[^\]]*https?:\/\/[^\]]*\]\(/);
  });
});
