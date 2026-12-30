import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import InArticleAd from '@/src/components/ads/InArticleAd';
import { adsConfig } from '@/src/config/ads.config';

// The kept InArticleAd is config-driven, not standalone:
// - It resolves its index from `index ?? slotNumber ?? 0` (non-numeric -> 0)
//   and builds the slot id `div-gpt-ad-article-{d|m}-<index>-<useId>`.
// - It reads window.innerWidth ONCE at mount and picks the desktop or mobile
//   ad unit path / sizes from adsConfig.slots.inArticle (breakpoint 768px).
//   It never uses matchMedia and has no resize listener, and it passes NO
//   sizeMappingBuilder to mountGptSlot.
// - mountGptSlot (gptQueue) queues the GPT define/display work on
//   googletag.cmd and refreshes via a 60ms coalesced batch — refresh is NOT
//   immediate after display.
// - It renders null when adsConfig.enabled or slots.inArticle.enabled is false.
vi.useFakeTimers();

describe('InArticleAd', () => {
  let mockPubads;
  let mockAdSlot;
  let consoleSpy;
  let consoleErrorSpy;
  let origEnabled;
  let origSlotEnabled;
  let origLabel;

  // Execute every command currently queued on googletag.cmd.
  const flushGPTCommands = () => {
    const gpt = window.googletag;
    if (gpt && gpt.cmd && gpt.cmd.length > 0) {
      const commands = [...gpt.cmd];
      gpt.cmd.length = 0;
      commands.forEach((cmd) => cmd());
    }
  };

  // Fire the 60ms coalesced initial-refresh batch, then run the command it queues.
  const flushBatchRefresh = () => {
    act(() => {
      vi.advanceTimersByTime(60);
    });
    flushGPTCommands();
  };

  const setViewportWidth = (width) => {
    Object.defineProperty(window, 'innerWidth', {
      value: width,
      configurable: true,
    });
  };

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    origEnabled = adsConfig.enabled;
    origSlotEnabled = adsConfig.slots.inArticle.enabled;
    origLabel = adsConfig.slots.inArticle.label;

    delete window.__beyonditGptState;
    setViewportWidth(1024);

    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      defineSizeMapping: vi.fn(),
      getSlotElementId: vi.fn(() => 'div-gpt-ad-article-d-0-test123'),
    };

    mockPubads = {
      setTargeting: vi.fn(),
      clearTargeting: vi.fn(),
      refresh: vi.fn(),
      getSlots: vi.fn(() => []),
    };

    window.googletag = {
      cmd: [],
      pubads: vi.fn(() => mockPubads),
      defineSlot: vi.fn(() => mockAdSlot),
      display: vi.fn(),
      destroySlots: vi.fn(),
      sizeMapping: vi.fn(),
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
    consoleSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    adsConfig.enabled = origEnabled;
    adsConfig.slots.inArticle.enabled = origSlotEnabled;
    adsConfig.slots.inArticle.label = origLabel;
    delete window.__beyonditGptState;
    delete window.googletag;
    setViewportWidth(1024);
  });

  describe('Initial rendering', () => {
    it('should render an aside labelled Advertisement with the config label', () => {
      const { container } = render(<InArticleAd index={0} />);

      const aside = screen.getByRole('complementary', { name: 'Advertisement' });
      expect(aside).toBeInTheDocument();
      expect(aside.tagName).toBe('ASIDE');
      expect(screen.getByText('Advertisement')).toBeInTheDocument();
      expect(aside).toHaveClass('not-prose', 'w-full', 'flex', 'flex-col', 'my-8');
      expect(container.firstChild).toBe(aside);
    });

    it('should reserve vertical space on the slot div to prevent CLS', () => {
      const { container } = render(<InArticleAd index={0} />);

      const slotDiv = container.querySelector('div[id^="div-gpt-ad-article-"]');
      expect(slotDiv).toBeInTheDocument();
      expect(slotDiv.style.minHeight).toBe(
        `${adsConfig.slots.inArticle.reservedMinHeightPx}px`
      );
      expect(slotDiv.style.minHeight).toBe('250px');
    });

    it('should apply a custom className to the aside', () => {
      const { container } = render(
        <InArticleAd index={0} className="custom-class another-class" />
      );

      const aside = container.firstChild;
      expect(aside).toHaveClass('custom-class', 'another-class');
    });

    it('should not render the label when the config label is empty', () => {
      adsConfig.slots.inArticle.label = '';

      render(<InArticleAd index={0} />);

      expect(screen.getByRole('complementary', { name: 'Advertisement' })).toBeInTheDocument();
      expect(screen.queryByText('Advertisement')).not.toBeInTheDocument();
    });

    it('should render nothing when the master kill-switch is off', () => {
      adsConfig.enabled = false;

      const { container } = render(<InArticleAd index={0} />);

      expect(container).toBeEmptyDOMElement();
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
      expect(window.googletag.cmd).toHaveLength(0);
    });

    it('should render nothing when the in-article slot is disabled in config', () => {
      adsConfig.slots.inArticle.enabled = false;

      const { container } = render(<InArticleAd index={0} />);

      expect(container).toBeEmptyDOMElement();
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
      expect(window.googletag.cmd).toHaveLength(0);
    });
  });

  describe('Index resolution and unique ID generation', () => {
    it('should default the index to 0 when no index or slotNumber is provided', () => {
      render(<InArticleAd />);
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-0-.+$/);
    });

    it('should include the index in the slot ID', () => {
      render(<InArticleAd index={5} />);
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-5-.+$/);
    });

    it('should accept the legacy slotNumber prop', () => {
      render(<InArticleAd slotNumber={2} />);
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-2-.+$/);
    });

    it('should prefer index over slotNumber when both are given', () => {
      render(<InArticleAd index={1} slotNumber={2} />);
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-1-.+$/);
    });

    it('should resolve a non-numeric index to 0', () => {
      render(<InArticleAd index={'abc'} />);
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-0-.+$/);
    });

    it('should generate unique slot IDs for each component instance', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();
      const firstSlotId = window.googletag.defineSlot.mock.calls[0][2];

      render(<InArticleAd index={0} />);
      flushGPTCommands();
      const secondSlotId = window.googletag.defineSlot.mock.calls[1][2];

      expect(firstSlotId).toMatch(/^div-gpt-ad-article-d-0-.+$/);
      expect(secondSlotId).toMatch(/^div-gpt-ad-article-d-0-.+$/);
      expect(firstSlotId).not.toBe(secondSlotId);
    });

    it('should keep a stable slot ID across re-renders with the same index', () => {
      const { container, rerender } = render(<InArticleAd index={0} />);
      flushGPTCommands();

      const slotIdBefore = container.querySelector('div[id^="div-gpt-ad-article-"]').id;
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);

      rerender(<InArticleAd index={0} />);
      flushGPTCommands();

      const slotIdAfter = container.querySelector('div[id^="div-gpt-ad-article-"]').id;
      expect(slotIdAfter).toBe(slotIdBefore);
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
    });

    it('should destroy the old slot and define a new one when the index changes', () => {
      const { rerender } = render(<InArticleAd index={0} />);
      flushGPTCommands();
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);

      rerender(<InArticleAd index={1} />);
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([mockAdSlot]);
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(2);
      const newSlotId = window.googletag.defineSlot.mock.calls[1][2];
      expect(newSlotId).toMatch(/^div-gpt-ad-article-d-1-.+$/);
    });
  });

  describe('Desktop ad configuration', () => {
    it('should define the desktop slot with the config ad unit path and sizes', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/In-Article',
        ['fluid', [336, 280], [300, 250]],
        expect.stringMatching(/^div-gpt-ad-article-d-0-.+$/)
      );
    });

    it('should use the desktop ad unit path and sizes from ads.config', () => {
      render(<InArticleAd index={3} />);
      flushGPTCommands();

      const [path, sizes] = window.googletag.defineSlot.mock.calls[0];
      expect(path).toBe(adsConfig.slots.inArticle.desktopAdUnitPath);
      expect(sizes).toEqual(adsConfig.slots.inArticle.desktopSizes);
      expect(sizes).toContainEqual('fluid');
      expect(sizes).toContainEqual([336, 280]);
      expect(sizes).toContainEqual([300, 250]);
    });

    it('should NOT apply a size mapping (in-article passes no sizeMappingBuilder)', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.googletag.sizeMapping).not.toHaveBeenCalled();
      expect(mockAdSlot.defineSizeMapping).not.toHaveBeenCalled();
    });
  });

  describe('Mobile ad configuration', () => {
    beforeEach(() => {
      setViewportWidth(500);
    });

    it('should define the mobile slot with the config ad unit path and sizes', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile',
        ['fluid', [300, 250]],
        expect.stringMatching(/^div-gpt-ad-article-m-0-.+$/)
      );
    });

    it('should use the mobile ad unit path and sizes from ads.config', () => {
      render(<InArticleAd index={2} />);
      flushGPTCommands();

      const [path, sizes] = window.googletag.defineSlot.mock.calls[0];
      expect(path).toBe(adsConfig.slots.inArticle.mobileAdUnitPath);
      expect(sizes).toEqual(adsConfig.slots.inArticle.mobileSizes);
      expect(sizes).toContainEqual('fluid');
      expect(sizes).toContainEqual([300, 250]);
      expect(sizes).not.toContainEqual([336, 280]);
    });

    it('should treat exactly 768px as desktop (breakpoint is innerWidth < 768)', () => {
      setViewportWidth(768);

      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.stringContaining('In-Article'),
        expect.any(Array),
        expect.stringMatching(/^div-gpt-ad-article-d-0-.+$/)
      );
    });
  });

  describe('GPT integration', () => {
    it('should initialize googletag.cmd if it does not exist', () => {
      delete window.googletag;

      render(<InArticleAd index={0} />);

      expect(window.googletag).toBeDefined();
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
      expect(window.googletag.cmd.length).toBeGreaterThan(0);
    });

    it('should queue the slot work on googletag.cmd instead of calling GPT synchronously', () => {
      render(<InArticleAd index={0} />);

      expect(window.googletag.cmd.length).toBeGreaterThan(0);
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
    });

    it('should define, add the pubads service to, and display the slot', () => {
      render(<InArticleAd index={1} />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Array),
        expect.stringMatching(/^div-gpt-ad-article-d-1-.+$/)
      );
      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(window.googletag.display).toHaveBeenCalledWith(slotId);
    });

    it('should check for a stale slot occupying the same id before defining', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(mockPubads.getSlots).toHaveBeenCalled();
    });

    it('should destroy a stale slot with the same id before defining the new one', () => {
      const staleSlot = { getSlotElementId: vi.fn() };

      render(<InArticleAd index={0} />);
      const slotId = document.querySelector('div[id^="div-gpt-ad-article-"]').id;
      staleSlot.getSlotElementId.mockReturnValue(slotId);
      mockPubads.getSlots.mockReturnValue([staleSlot]);

      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([staleSlot]);
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should not destroy slots whose id does not match', () => {
      const otherSlot = { getSlotElementId: vi.fn(() => 'different-slot-id') };
      mockPubads.getSlots.mockReturnValue([otherSlot]);

      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should NOT refresh immediately after display — refresh comes from the 60ms batch', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(mockPubads.refresh).not.toHaveBeenCalled();

      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
      expect(mockPubads.refresh).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should handle defineSlot returning null gracefully', () => {
      window.googletag.defineSlot = vi.fn(() => null);

      render(<InArticleAd index={0} />);
      expect(() => flushGPTCommands()).not.toThrow();

      expect(window.googletag.display).not.toHaveBeenCalled();
      expect(mockAdSlot.addService).not.toHaveBeenCalled();

      flushBatchRefresh();
      expect(mockPubads.refresh).not.toHaveBeenCalled();
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('Viewport behaviour', () => {
    it('should read the viewport once at mount and not use matchMedia', () => {
      render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.matchMedia).not.toHaveBeenCalled();
    });

    it('should NOT re-create the slot when the viewport changes after mount', () => {
      const { rerender } = render(<InArticleAd index={0} />);
      flushGPTCommands();
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);

      // Resize to mobile and force a re-render: the component has no
      // resize listener, so nothing should happen.
      setViewportWidth(500);
      rerender(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      const slotDiv = document.querySelector('div[id^="div-gpt-ad-article-"]');
      expect(slotDiv.id).toMatch(/^div-gpt-ad-article-d-0-/);
    });
  });

  describe('Cleanup on unmount', () => {
    it('should destroy the ad slot on unmount', () => {
      const { unmount } = render(<InArticleAd index={0} />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should not refresh a slot that was unmounted before the batch fired', () => {
      const { unmount } = render(<InArticleAd index={0} />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).not.toHaveBeenCalled();
    });

    it('should handle unmount when googletag is undefined', () => {
      const { unmount } = render(<InArticleAd index={0} />);
      flushGPTCommands();

      delete window.googletag;

      expect(() => unmount()).not.toThrow();
    });

    it('should handle unmount when the slot was never defined', () => {
      window.googletag.defineSlot = vi.fn(() => null);
      const { unmount } = render(<InArticleAd index={0} />);
      flushGPTCommands();

      expect(() => {
        unmount();
        flushGPTCommands();
      }).not.toThrow();
      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
    });
  });

  describe('Error handling and edge cases', () => {
    it('should not throw during render when googletag is missing', () => {
      delete window.googletag;

      expect(() => render(<InArticleAd index={0} />)).not.toThrow();
      expect(window.googletag).toBeDefined();
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
    });

    it('should handle multiple rapid index changes without throwing', () => {
      const { rerender } = render(<InArticleAd index={0} />);
      flushGPTCommands();

      rerender(<InArticleAd index={1} />);
      rerender(<InArticleAd index={2} />);
      rerender(<InArticleAd index={3} />);
      flushGPTCommands();

      expect(consoleErrorSpy).not.toHaveBeenCalled();
      const lastSlotId =
        window.googletag.defineSlot.mock.calls[
          window.googletag.defineSlot.mock.calls.length - 1
        ][2];
      expect(lastSlotId).toMatch(/^div-gpt-ad-article-d-3-.+$/);
    });

    it('should not throw during render when defineSlot throws', () => {
      window.googletag.defineSlot = vi.fn(() => {
        throw new Error('GPT error');
      });

      expect(() => render(<InArticleAd index={0} />)).not.toThrow();
      // mountGptSlot does not catch errors from the GPT calls it queues;
      // they surface when the queued command executes.
      expect(() => flushGPTCommands()).toThrow('GPT error');
    });
  });

  describe('Accessibility', () => {
    it('should expose the ad as a complementary landmark named Advertisement', () => {
      render(<InArticleAd index={0} />);

      expect(
        screen.getByRole('complementary', { name: 'Advertisement' })
      ).toBeInTheDocument();
    });

    it('should not mark the ad container aria-hidden', () => {
      const { container } = render(<InArticleAd index={0} />);

      expect(container.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
    });
  });

  describe('Console.log security verification', () => {
    it('should NEVER call console.log during render, GPT work, or unmount', () => {
      const { unmount } = render(<InArticleAd index={0} />);
      flushGPTCommands();
      flushBatchRefresh();
      unmount();
      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('Multiple instances', () => {
    it('should create one slot per instance when three are rendered', () => {
      render(
        <div>
          <InArticleAd index={0} />
          <InArticleAd index={1} />
          <InArticleAd index={2} />
        </div>
      );
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(3);
      const slotIds = window.googletag.defineSlot.mock.calls.map((call) => call[2]);
      expect(new Set(slotIds).size).toBe(3);
    });

    it('should give same-index instances unique slot IDs', () => {
      render(
        <>
          <InArticleAd index={0} />
          <InArticleAd index={0} />
          <InArticleAd index={0} />
        </>
      );
      flushGPTCommands();

      const slotIds = window.googletag.defineSlot.mock.calls.map((call) => call[2]);
      expect(new Set(slotIds).size).toBe(3);
      slotIds.forEach((id) => expect(id).toMatch(/^div-gpt-ad-article-d-0-.+$/));
    });

    it('should clean up only the removed instance when one of two is removed', () => {
      const { rerender } = render(
        <div>
          <InArticleAd index={0} key="ad-0" />
          <InArticleAd index={1} key="ad-1" />
        </div>
      );
      flushGPTCommands();

      rerender(
        <div>
          <InArticleAd index={0} key="ad-0" />
        </div>
      );
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([mockAdSlot]);
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('should coalesce the initial refresh of multiple slots into a single refresh call', () => {
      render(
        <>
          <InArticleAd index={0} />
          <InArticleAd index={1} />
        </>
      );
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
      expect(mockPubads.refresh.mock.calls[0][0]).toHaveLength(2);
    });
  });
});
