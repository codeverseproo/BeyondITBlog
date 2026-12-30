import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import SidebarAd from '@/src/components/ads/SidebarAd';
import { adsConfig } from '@/src/config/ads.config';

// The kept SidebarAd is config-driven, not standalone:
// - It has no mobile/desktop split: one ad unit path and one size list from
//   adsConfig.slots.sidebar, and a slot id `div-gpt-ad-sidebar-<useId>`.
// - It hands the slot to mountGptSlot (gptQueue), which queues the GPT
//   define/display work on googletag.cmd and refreshes via a 60ms coalesced
//   batch — refresh is NOT immediate after display. It passes NO
//   sizeMappingBuilder, so no responsive size mapping is applied.
// - It renders null when adsConfig.enabled or slots.sidebar.enabled is false.
vi.useFakeTimers();

describe('SidebarAd', () => {
  let mockPubads;
  let mockAdSlot;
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

  beforeEach(() => {
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    origEnabled = adsConfig.enabled;
    origSlotEnabled = adsConfig.slots.sidebar.enabled;
    origLabel = adsConfig.slots.sidebar.label;

    delete window.__beyonditGptState;

    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      defineSizeMapping: vi.fn(),
      getSlotElementId: vi.fn(() => 'div-gpt-ad-sidebar-test123'),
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
    adsConfig.enabled = origEnabled;
    adsConfig.slots.sidebar.enabled = origSlotEnabled;
    adsConfig.slots.sidebar.label = origLabel;
    delete window.__beyonditGptState;
    delete window.googletag;
  });

  describe('Initial rendering', () => {
    it('should render an aside labelled Advertisement with the config label', () => {
      const { container } = render(<SidebarAd />);

      const aside = screen.getByRole('complementary', { name: 'Advertisement' });
      expect(aside).toBeInTheDocument();
      expect(aside.tagName).toBe('ASIDE');
      expect(screen.getByText('Advertisement')).toBeInTheDocument();
      expect(aside).toHaveClass('w-full', 'flex', 'flex-col', 'items-center');
      expect(container.firstChild).toBe(aside);
    });

    it('should render the slot div with the configured reserved dimensions', () => {
      const { container } = render(<SidebarAd />);

      const slotDiv = container.querySelector('div[id^="div-gpt-ad-sidebar-"]');
      expect(slotDiv).toBeInTheDocument();
      expect(slotDiv).toHaveStyle({ minWidth: '300px', minHeight: '250px' });
      expect(slotDiv.style.minHeight).toBe(
        `${adsConfig.slots.sidebar.reservedMinHeightPx}px`
      );
    });

    it('should assign a slot id to the slot div', () => {
      const { container } = render(<SidebarAd />);

      const slotDiv = container.querySelector('div[id^="div-gpt-ad-sidebar-"]');
      expect(slotDiv).toBeInTheDocument();
      expect(slotDiv.id).toMatch(/^div-gpt-ad-sidebar-.+$/);
    });

    it('should not render the label when the config label is empty', () => {
      adsConfig.slots.sidebar.label = '';

      render(<SidebarAd />);

      expect(screen.getByRole('complementary', { name: 'Advertisement' })).toBeInTheDocument();
      expect(screen.queryByText('Advertisement')).not.toBeInTheDocument();
    });

    it('should render nothing when the master kill-switch is off', () => {
      adsConfig.enabled = false;

      const { container } = render(<SidebarAd />);

      expect(container).toBeEmptyDOMElement();
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
      expect(window.googletag.cmd).toHaveLength(0);
    });

    it('should render nothing when the sidebar slot is disabled in config', () => {
      adsConfig.slots.sidebar.enabled = false;

      const { container } = render(<SidebarAd />);

      expect(container).toBeEmptyDOMElement();
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
      expect(window.googletag.cmd).toHaveLength(0);
    });
  });

  describe('Unique ID generation', () => {
    it('should generate unique slot IDs for each instance', () => {
      const { unmount: unmount1 } = render(<SidebarAd />);
      flushGPTCommands();
      const slotId1 = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      unmount1();
      flushGPTCommands();

      render(<SidebarAd />);
      flushGPTCommands();
      const slotId2 = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      expect(slotId1).toMatch(/^div-gpt-ad-sidebar-.+$/);
      expect(slotId2).toMatch(/^div-gpt-ad-sidebar-.+$/);
      expect(slotId1).not.toBe(slotId2);
    });

    it('should keep a stable slot ID across re-renders of the same instance', () => {
      const { rerender } = render(<SidebarAd />);
      flushGPTCommands();

      const slotIdBefore = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);

      rerender(<SidebarAd />);
      flushGPTCommands();

      const slotIdAfter = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;
      expect(slotIdAfter).toBe(slotIdBefore);
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
    });
  });

  describe('Google Publisher Tag integration', () => {
    it('should initialize googletag.cmd if it does not exist', () => {
      delete window.googletag;

      render(<SidebarAd />);

      expect(window.googletag).toBeDefined();
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
      expect(window.googletag.cmd.length).toBeGreaterThan(0);
    });

    it('should queue the slot work on googletag.cmd instead of calling GPT synchronously', () => {
      render(<SidebarAd />);

      expect(window.googletag.cmd.length).toBeGreaterThan(0);
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
    });

    it('should define the slot with the config ad unit path and sizes', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(1);
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/Sidebar',
        [[300, 600], [300, 250], [160, 600]],
        expect.stringMatching(/^div-gpt-ad-sidebar-.+$/)
      );
    });

    it('should use the ad unit path and sizes from ads.config', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      const [path, sizes] = window.googletag.defineSlot.mock.calls[0];
      expect(path).toBe(adsConfig.slots.sidebar.adUnitPath);
      expect(sizes).toEqual(adsConfig.slots.sidebar.sizes);
    });

    it('should support the medium rectangle size (300x250)', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot.mock.calls[0][1]).toContainEqual([300, 250]);
    });

    it('should support the half-page size (300x600)', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot.mock.calls[0][1]).toContainEqual([300, 600]);
    });

    it('should support the wide skyscraper size (160x600)', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.defineSlot.mock.calls[0][1]).toContainEqual([160, 600]);
    });

    it('should NOT apply a size mapping (sidebar passes no sizeMappingBuilder)', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.sizeMapping).not.toHaveBeenCalled();
      expect(mockAdSlot.defineSizeMapping).not.toHaveBeenCalled();
    });

    it('should add the pubads service to the slot', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
    });

    it('should call display with the slot ID', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(window.googletag.display).toHaveBeenCalledWith(slotId);
    });

    it('should NOT refresh immediately after display — refresh comes from the 60ms batch', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(mockPubads.refresh).not.toHaveBeenCalled();

      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
      expect(mockPubads.refresh).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should check for a stale slot occupying the same id before defining', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      expect(mockPubads.getSlots).toHaveBeenCalled();
    });
  });

  describe('Slot cleanup on existing slots', () => {
    it('should destroy a stale slot with the same id before defining the new one', () => {
      const staleSlot = { getSlotElementId: vi.fn() };

      render(<SidebarAd />);
      const slotId = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;
      staleSlot.getSlotElementId.mockReturnValue(slotId);
      mockPubads.getSlots.mockReturnValue([staleSlot]);

      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([staleSlot]);
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should not destroy slots whose id does not match', () => {
      const otherSlot = { getSlotElementId: vi.fn(() => 'different-slot-id') };
      mockPubads.getSlots.mockReturnValue([otherSlot]);

      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should handle an empty slots array gracefully', () => {
      mockPubads.getSlots = vi.fn(() => []);

      render(<SidebarAd />);
      flushGPTCommands();

      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });
  });

  describe('Component unmounting cleanup', () => {
    it('should destroy the ad slot on unmount', () => {
      const { unmount } = render(<SidebarAd />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should not refresh a slot that was unmounted before the batch fired', () => {
      const { unmount } = render(<SidebarAd />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).not.toHaveBeenCalled();
    });

    it('should handle unmount when googletag is undefined', () => {
      const { unmount } = render(<SidebarAd />);
      flushGPTCommands();

      delete window.googletag;

      expect(() => unmount()).not.toThrow();
    });

    it('should handle unmount when the slot was never defined', () => {
      window.googletag.defineSlot = vi.fn(() => null);
      const { unmount } = render(<SidebarAd />);
      flushGPTCommands();

      expect(() => {
        unmount();
        flushGPTCommands();
      }).not.toThrow();
      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
    });

    it('should handle multiple rapid mount/unmount cycles', () => {
      const { unmount: unmount1 } = render(<SidebarAd />);
      flushGPTCommands();
      unmount1();
      flushGPTCommands();

      const { unmount: unmount2 } = render(<SidebarAd />);
      flushGPTCommands();
      unmount2();
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalledTimes(2);
    });
  });

  describe('Edge cases', () => {
    it('should handle defineSlot returning null', () => {
      window.googletag.defineSlot = vi.fn(() => null);

      render(<SidebarAd />);

      expect(() => flushGPTCommands()).not.toThrow();
      expect(window.googletag.display).not.toHaveBeenCalled();
      expect(mockPubads.refresh).not.toHaveBeenCalled();

      flushBatchRefresh();
      expect(mockPubads.refresh).not.toHaveBeenCalled();
    });

    it('should not call GPT before the component mounts', () => {
      render(<SidebarAd />);

      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
    });

    it('should not throw during render when defineSlot throws', () => {
      window.googletag.defineSlot = vi.fn(() => {
        throw new Error('GPT error');
      });

      expect(() => render(<SidebarAd />)).not.toThrow();
      // mountGptSlot does not catch errors from the GPT calls it queues;
      // they surface when the queued command executes.
      expect(() => flushGPTCommands()).toThrow('GPT error');
    });
  });

  describe('Console.log security verification', () => {
    it('should NOT call console.log during rendering', () => {
      render(<SidebarAd />);
      flushGPTCommands();
      flushBatchRefresh();

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should NOT call console.log during unmount', () => {
      const { unmount } = render(<SidebarAd />);
      flushGPTCommands();

      unmount();
      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should expose the ad as a complementary landmark named Advertisement', () => {
      render(<SidebarAd />);

      expect(
        screen.getByRole('complementary', { name: 'Advertisement' })
      ).toBeInTheDocument();
    });

    it('should not mark the ad container aria-hidden', () => {
      const { container } = render(<SidebarAd />);

      expect(container.querySelector('[aria-hidden="true"]')).not.toBeInTheDocument();
    });
  });

  describe('Multiple instances', () => {
    it('should create different slot IDs for multiple instances', () => {
      render(
        <>
          <SidebarAd />
          <SidebarAd />
        </>
      );
      flushGPTCommands();

      const slots = document.querySelectorAll('[id^="div-gpt-ad-sidebar-"]');
      const ids = Array.from(slots).map((s) => s.id);

      expect(ids).toHaveLength(2);
      expect(new Set(ids).size).toBe(2);
    });

    it('should call defineSlot twice for multiple instances', () => {
      render(
        <>
          <SidebarAd />
          <SidebarAd />
        </>
      );
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(2);
    });

    it('should coalesce the initial refresh of two slots into a single refresh call', () => {
      render(
        <>
          <SidebarAd />
          <SidebarAd />
        </>
      );
      flushGPTCommands();
      flushBatchRefresh();

      expect(mockPubads.refresh).toHaveBeenCalledTimes(1);
      expect(mockPubads.refresh.mock.calls[0][0]).toHaveLength(2);
    });
  });

  describe('Re-rendering behavior', () => {
    it('should maintain a consistent slot ID on re-render', () => {
      const { rerender } = render(<SidebarAd />);
      flushGPTCommands();

      const slotIdBefore = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      rerender(<SidebarAd />);
      flushGPTCommands();

      const slotIdAfter = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;
      expect(slotIdBefore).toBe(slotIdAfter);
    });
  });

  describe('Ad unit configuration', () => {
    it('should use the correct ad unit path for Sidebar', () => {
      render(<SidebarAd />);
      flushGPTCommands();

      const adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toBe('/22883051288/ca-pub-1469539638475845-tag/Sidebar');
    });
  });
});
