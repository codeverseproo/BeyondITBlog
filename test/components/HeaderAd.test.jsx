import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import HeaderAd from '@/src/components/ads/HeaderAd';
import { adsConfig } from '@/src/config/ads.config';

// The kept HeaderAd is config-driven, not standalone:
// - It reads window.innerWidth ONCE at mount and picks the desktop or mobile
//   ad unit path / sizes from adsConfig.slots.header (breakpoint 768px).
//   It never uses matchMedia and has no resize listener.
// - It assigns a generated slot id (`div-gpt-ad-header-{d|m}-<useId>`) to its
//   container div and hands the slot to mountGptSlot (gptQueue), which queues
//   the GPT define/display work on googletag.cmd, applies a responsive size
//   mapping, and refreshes via a 60ms coalesced batch — refresh is NOT
//   immediate after display.
// - It renders null when adsConfig.enabled or slots.header.enabled is false.
vi.useFakeTimers();

describe('HeaderAd', () => {
  let mockPubads;
  let mockAdSlot;
  let sizeMappingBuilder;
  let consoleSpy;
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
    origEnabled = adsConfig.enabled;
    origSlotEnabled = adsConfig.slots.header.enabled;
    origLabel = adsConfig.slots.header.label;

    delete window.__beyonditGptState;
    setViewportWidth(1024);

    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      defineSizeMapping: vi.fn(),
      getSlotElementId: vi.fn(() => 'div-gpt-ad-header-d-test123'),
    };

    mockPubads = {
      setTargeting: vi.fn(),
      clearTargeting: vi.fn(),
      refresh: vi.fn(),
      getSlots: vi.fn(() => []),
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
    consoleSpy.mockRestore();
    adsConfig.enabled = origEnabled;
    adsConfig.slots.header.enabled = origSlotEnabled;
    adsConfig.slots.header.label = origLabel;
    delete window.__beyonditGptState;
    delete window.googletag;
    setViewportWidth(1024);
  });

  describe('Initial render', () => {
    it('should render an aside labelled Advertisement with the config label', () => {
      const { container } = render(<HeaderAd />);

      const aside = screen.getByRole('complementary', { name: 'Advertisement' });
      expect(aside).toBeInTheDocument();
      expect(aside.tagName).toBe('ASIDE');
      expect(screen.getByText('Advertisement')).toBeInTheDocument();
      expect(aside).toHaveClass('w-full', 'flex', 'flex-col', 'items-center', 'my-4');
      expect(container.firstChild).toBe(aside);
    });

    it('should reserve vertical space to prevent CLS', () => {
      const { container } = render(<HeaderAd />);

      // Reserved height is responsive via classes (100px mobile, 90px desktop),
      // not an inline style — the old code always reserved the mobile height.
      const reserved = container.querySelector('aside > div');
      expect(reserved).toBeInTheDocument();
      expect(reserved).toHaveClass('min-h-[100px]', 'md:min-h-[90px]');
      expect(reserved).toHaveClass('max-w-[970px]');
    });

    it('should render the slot container with the min-height classes', () => {
      const { container } = render(<HeaderAd />);

      const slotDiv = container.querySelector('div[id^="div-gpt-ad-header-"]');
      expect(slotDiv).toBeInTheDocument();
      expect(slotDiv).toHaveClass('min-h-[100px]', 'md:min-h-[90px]');
    });

    it('should not render the label when the config label is empty', () => {
      adsConfig.slots.header.label = '';

      render(<HeaderAd />);

      expect(screen.getByRole('complementary', { name: 'Advertisement' })).toBeInTheDocument();
      expect(screen.queryByText('Advertisement')).not.toBeInTheDocument();
    });

    it('should render nothing when the master kill-switch is off', () => {
      adsConfig.enabled = false;

      const { container } = render(<HeaderAd />);

      expect(container).toBeEmptyDOMElement();
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
      expect(window.googletag.cmd).toHaveLength(0);
    });

    it('should render nothing when the header slot is disabled in config', () => {
      adsConfig.slots.header.enabled = false;

      const { container } = render(<HeaderAd />);

      expect(container).toBeEmptyDOMElement();
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
      expect(window.googletag.cmd).toHaveLength(0);
    });
  });

  describe('Desktop ad rendering', () => {
    it('should assign a desktop slot id to the slot div', () => {
      const { container } = render(<HeaderAd />);

      const slotDiv = container.querySelector('div[id^="div-gpt-ad-header-d-"]');
      expect(slotDiv).toBeInTheDocument();
      expect(slotDiv.id).toMatch(/^div-gpt-ad-header-d-.+$/);
    });

    it('should define the desktop slot with the config ad unit path and sizes', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/Header',
        [[970, 90], [728, 90]],
        expect.stringMatching(/^div-gpt-ad-header-d-.+$/)
      );
    });

    it('should use the desktop ad unit path and sizes from ads.config', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      const [path, sizes] = window.googletag.defineSlot.mock.calls[0];
      expect(path).toBe(adsConfig.slots.header.desktopAdUnitPath);
      expect(sizes).toEqual(adsConfig.slots.header.desktopSizes);
    });

    it('should treat exactly 768px as desktop (breakpoint is innerWidth < 768)', () => {
      setViewportWidth(768);

      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.stringContaining('Header'),
        expect.any(Array),
        expect.stringMatching(/^div-gpt-ad-header-d-.+$/)
      );
    });

    it('should build the desktop responsive size mapping', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.sizeMapping).toHaveBeenCalled();
      expect(sizeMappingBuilder.addSize).toHaveBeenCalledWith(
        [1024, 0],
        [[970, 90], [728, 90]]
      );
      expect(sizeMappingBuilder.addSize).toHaveBeenCalledWith([768, 0], [[728, 90]]);
      expect(sizeMappingBuilder.addSize).toHaveBeenCalledWith([0, 0], []);
      expect(sizeMappingBuilder.build).toHaveBeenCalled();
      expect(mockAdSlot.defineSizeMapping).toHaveBeenCalledWith('mock-size-mapping');
    });
  });

  describe('Mobile ad rendering', () => {
    beforeEach(() => {
      setViewportWidth(500);
    });

    it('should assign a mobile slot id to the slot div', () => {
      const { container } = render(<HeaderAd />);

      const slotDiv = container.querySelector('div[id^="div-gpt-ad-header-m-"]');
      expect(slotDiv).toBeInTheDocument();
      expect(slotDiv.id).toMatch(/^div-gpt-ad-header-m-.+$/);
    });

    it('should define the mobile slot with the config ad unit path and sizes', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/HeaderSmall',
        [[320, 100], [320, 50]],
        expect.stringMatching(/^div-gpt-ad-header-m-.+$/)
      );
    });

    it('should use the mobile ad unit path and sizes from ads.config', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      const [path, sizes] = window.googletag.defineSlot.mock.calls[0];
      expect(path).toBe(adsConfig.slots.header.mobileAdUnitPath);
      expect(sizes).toEqual(adsConfig.slots.header.mobileSizes);
    });

    it('should build the mobile size mapping with a single [0, 0] rule', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(sizeMappingBuilder.addSize).toHaveBeenCalledTimes(1);
      expect(sizeMappingBuilder.addSize).toHaveBeenCalledWith(
        [0, 0],
        [[320, 100], [320, 50]]
      );
      expect(mockAdSlot.defineSizeMapping).toHaveBeenCalledWith('mock-size-mapping');
    });

    it('should still reserve the mobile min-height on mobile', () => {
      const { container } = render(<HeaderAd />);

      const reserved = container.querySelector('aside > div');
      expect(reserved).toHaveClass('min-h-[100px]', 'md:min-h-[90px]');
    });
  });

  describe('Unique ID generation', () => {
    it('should generate unique slot IDs for each instance', () => {
      render(<HeaderAd />);
      flushGPTCommands();
      const firstSlotId = window.googletag.defineSlot.mock.calls[0][2];

      render(<HeaderAd />);
      flushGPTCommands();
      const secondSlotId = window.googletag.defineSlot.mock.calls[1][2];

      expect(firstSlotId).toMatch(/^div-gpt-ad-header-d-.+$/);
      expect(secondSlotId).toMatch(/^div-gpt-ad-header-d-.+$/);
      expect(firstSlotId).not.toBe(secondSlotId);
    });

    it('should keep the same slot ID across re-renders of the same instance', () => {
      const { container, rerender } = render(<HeaderAd />);
      flushGPTCommands();

      const slotIdBefore = container.querySelector('div[id^="div-gpt-ad-header-"]').id;
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);

      rerender(<HeaderAd />);
      flushGPTCommands();

      const slotIdAfter = container.querySelector('div[id^="div-gpt-ad-header-"]').id;
      expect(slotIdAfter).toBe(slotIdBefore);
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
    });
  });

  describe('GPT (Google Publisher Tags) integration', () => {
    it('should initialize googletag.cmd if it does not exist', () => {
      delete window.googletag;

      render(<HeaderAd />);

      expect(window.googletag).toBeDefined();
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
      expect(window.googletag.cmd.length).toBeGreaterThan(0);
    });

    it('should queue the slot work on googletag.cmd instead of calling GPT synchronously', () => {
      render(<HeaderAd />);

      expect(window.googletag.cmd.length).toBeGreaterThan(0);
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
    });

    it('should define, add the pubads service to, and display the slot', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalled();
      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(window.googletag.display).toHaveBeenCalledWith(slotId);
    });

    it('should check for a stale slot occupying the same id before defining', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(mockPubads.getSlots).toHaveBeenCalled();
    });

    it('should destroy a stale slot with the same id before defining the new one', () => {
      const staleSlot = { getSlotElementId: vi.fn() };

      render(<HeaderAd />);
      // The id is assigned to the element synchronously by the effect.
      const slotId = document.querySelector('div[id^="div-gpt-ad-header-"]').id;
      staleSlot.getSlotElementId.mockReturnValue(slotId);
      mockPubads.getSlots.mockReturnValue([staleSlot]);

      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([staleSlot]);
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should not destroy slots whose id does not match', () => {
      const otherSlot = { getSlotElementId: vi.fn(() => 'div-gpt-ad-someone-else') };
      mockPubads.getSlots.mockReturnValue([otherSlot]);

      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should NOT refresh immediately after display — refresh comes from the 60ms batch', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(mockPubads.refresh).not.toHaveBeenCalled();

      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
      expect(mockPubads.refresh).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should refresh only once even if more time passes', () => {
      render(<HeaderAd />);
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);

      flushBatchRefresh();
      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
    });

    it('should handle defineSlot returning null gracefully', () => {
      window.googletag.defineSlot = vi.fn(() => null);

      render(<HeaderAd />);
      expect(() => flushGPTCommands()).not.toThrow();

      expect(window.googletag.display).not.toHaveBeenCalled();
      expect(mockAdSlot.addService).not.toHaveBeenCalled();

      flushBatchRefresh();
      expect(mockPubads.refresh).not.toHaveBeenCalled();
    });
  });

  describe('Viewport behaviour', () => {
    it('should read the viewport once at mount and not use matchMedia', () => {
      render(<HeaderAd />);
      flushGPTCommands();

      expect(window.matchMedia).not.toHaveBeenCalled();
    });

    it('should NOT re-create the slot when the viewport changes after mount', () => {
      const { rerender } = render(<HeaderAd />);
      flushGPTCommands();
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);

      // Resize to mobile and force a re-render: the component has no
      // resize listener, so nothing should happen.
      setViewportWidth(500);
      rerender(<HeaderAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      const slotDiv = document.querySelector('div[id^="div-gpt-ad-header-"]');
      expect(slotDiv.id).toMatch(/^div-gpt-ad-header-d-/);
    });
  });

  describe('Cleanup on unmount', () => {
    it('should destroy the ad slot on unmount', () => {
      const { unmount } = render(<HeaderAd />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should not refresh a slot that was unmounted before the batch fired', () => {
      const { unmount } = render(<HeaderAd />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).not.toHaveBeenCalled();
    });

    it('should handle unmount when googletag is undefined', () => {
      const { unmount } = render(<HeaderAd />);
      flushGPTCommands();

      delete window.googletag;

      expect(() => unmount()).not.toThrow();
    });

    it('should handle unmount when the slot was never defined', () => {
      window.googletag.defineSlot = vi.fn(() => null);
      const { unmount } = render(<HeaderAd />);
      flushGPTCommands();

      expect(() => {
        unmount();
        flushGPTCommands();
      }).not.toThrow();
      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
    });
  });

  describe('Console.log security verification', () => {
    it('should NEVER call console.log during render, GPT work, or unmount', () => {
      const { unmount } = render(<HeaderAd />);
      flushGPTCommands();
      flushBatchRefresh();
      unmount();
      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should expose the ad as a complementary landmark named Advertisement', () => {
      render(<HeaderAd />);

      expect(
        screen.getByRole('complementary', { name: 'Advertisement' })
      ).toBeInTheDocument();
    });

    it('should not mark the ad container aria-hidden', () => {
      const { container } = render(<HeaderAd />);

      expect(container.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
    });
  });

  describe('Error handling', () => {
    it('should not throw during render when defineSlot throws', () => {
      window.googletag.defineSlot = vi.fn(() => {
        throw new Error('GPT error');
      });

      expect(() => render(<HeaderAd />)).not.toThrow();
    });

    it('should NOT surface the error when the queued GPT command runs', () => {
      window.googletag.defineSlot = vi.fn(() => {
        throw new Error('GPT error');
      });

      render(<HeaderAd />);

      // Phase 5: mountGptSlot catches GPT errors so a failing ad never
      // breaks the page; the queued command must not throw.
      expect(() => flushGPTCommands()).not.toThrow();
    });

    it('should not throw during render when pubads throws', () => {
      window.googletag.pubads = vi.fn(() => {
        throw new Error('pubads error');
      });

      expect(() => render(<HeaderAd />)).not.toThrow();
      expect(() => flushGPTCommands()).not.toThrow();
    });
  });

  describe('Multiple instances', () => {
    it('should maintain separate slot IDs and define two slots', () => {
      render(
        <>
          <HeaderAd />
          <HeaderAd />
        </>
      );
      flushGPTCommands();

      const slotDivs = document.querySelectorAll('div[id^="div-gpt-ad-header-"]');
      expect(slotDivs).toHaveLength(2);
      expect(slotDivs[0].id).not.toBe(slotDivs[1].id);
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(2);
    });

    it('should coalesce the initial refresh of two slots into a single refresh call', () => {
      render(
        <>
          <HeaderAd />
          <HeaderAd />
        </>
      );
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
      expect(mockPubads.refresh.mock.calls[0][0]).toHaveLength(2);
    });
  });
});
