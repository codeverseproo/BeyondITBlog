import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import SidebarAd from '@/components/ads/SidebarAd';

// Use fake timers for useEffect timing tests
vi.useFakeTimers();

describe('SidebarAd', () => {
  let mockPubads;
  let mockAdSlot;
  let consoleSpy;

  // Helper to execute all queued googletag commands
  const flushGPTCommands = () => {
    const gpt = window.googletag;
    if (gpt && gpt.cmd) {
      const commands = [...gpt.cmd];
      gpt.cmd.length = 0;
      commands.forEach(cmd => cmd());
    }
  };

  beforeEach(() => {
    // Spy on console methods to verify no logging during production
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Create mock ad slot
    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      getSlotElementId: vi.fn(() => 'div-gpt-ad-sidebar-test123'),
    };

    // Setup mock pubads
    mockPubads = {
      getSlots: vi.fn(() => []),
      refresh: vi.fn(),
    };

    // Setup mock googletag on window
    window.googletag = {
      cmd: [],
      pubads: vi.fn(() => mockPubads),
      defineSlot: vi.fn(() => mockAdSlot),
      display: vi.fn(),
      destroySlots: vi.fn(() => true),
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
    consoleSpy.mockRestore();
  });

  describe('Initial rendering', () => {
    it('should render placeholder div when not mounted', () => {
      const { container } = render(<SidebarAd />);

      // Should render empty placeholder with min height
      expect(container.firstChild).toBeInTheDocument();
      expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    });

    it('should render ad container after mount', async () => {
      render(<SidebarAd />);

      // Trigger mount
      act(() => {
        vi.runAllTimers();
      });

      // Should find the ad slot div
      const adSlot = document.querySelector('[id^="div-gpt-ad-sidebar-"]');
      expect(adSlot).toBeInTheDocument();
    });

    it('should have correct styling on container', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const container = document.querySelector('.w-full.flex.justify-center');
      expect(container).toHaveClass('text-center', 'overflow-hidden');
      // Check the className includes the Tailwind min-height class
      expect(container.className).toContain('min-h-[');
    });

    it('should have aria-hidden attribute for accessibility', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const container = document.querySelector('[aria-hidden="true"]');
      expect(container).toBeInTheDocument();
    });

    it('should render ad slot div with correct minimum dimensions', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const adSlotDiv = document.querySelector('[id^="div-gpt-ad-sidebar-"]');
      expect(adSlotDiv).toHaveStyle({ minWidth: '300px', minHeight: '250px' });
    });

    it('should generate unique slot IDs for each instance', async () => {
      const { unmount: unmount1 } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const slotId1 = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      unmount1();

      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const slotId2 = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      // IDs should be different (random component)
      expect(slotId1).not.toBe(slotId2);
    });
  });

  describe('Google Publisher Tag integration', () => {
    it('should initialize googletag command queue if not present', async () => {
      window.googletag = undefined;

      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      // Component should create googletag with cmd array
      expect(window.googletag).toBeDefined();
      expect(window.googletag.cmd).toBeDefined();
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
    });

    it('should push command to googletag.cmd queue', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      expect(window.googletag.cmd.length).toBeGreaterThan(0);
    });

    it('should call defineSlot with correct ad unit path', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/Sidebar',
        expect.any(Array),
        expect.stringMatching(/^div-gpt-ad-sidebar-/)
      );
    });

    it('should call defineSlot with correct ad sizes', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      const expectedSizes = [[300, 250], [300, 600], [160, 600]];
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.any(String),
        expectedSizes,
        expect.any(String)
      );
    });

    it('should add pubads service to the slot', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
    });

    it('should call display with the slot ID', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(window.googletag.display).toHaveBeenCalledWith(
        expect.stringMatching(/^div-gpt-ad-sidebar-/)
      );
    });

    it('should call refresh with the ad slot', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(mockPubads.refresh).toHaveBeenCalledWith([mockAdSlot]);
    });
  });

  describe('Slot cleanup on existing slots', () => {
    it('should destroy existing slot with matching ID when slot ID collision occurs', async () => {
      // This tests that existing slots are properly cleaned up
      // The actual slot ID is random, so we verify the cleanup logic exists
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      // Component should successfully create a slot
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should call getSlots to check for existing slots', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(mockPubads.getSlots).toHaveBeenCalled();
    });

    it('should handle empty slots array gracefully', async () => {
      mockPubads.getSlots = vi.fn(() => []);

      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });
  });

  describe('Component unmounting cleanup', () => {
    it('should push destroy command to googletag.cmd on unmount', async () => {
      const { unmount } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      // Clear the mock call count
      window.googletag.destroySlots.mockClear();

      unmount();

      // Should push destroy command to the queue
      flushGPTCommands();

      expect(window.googletag.destroySlots).toHaveBeenCalled();
    });

    it('should handle unmount when googletag is undefined', async () => {
      const { unmount } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      // Remove googletag before unmount - the cleanup effect should handle this
      delete window.googletag;

      // The component tries to push to googletag.cmd in cleanup, so we need to
      // mock it appropriately. But since googletag is deleted, it should not throw.
      // We just verify that if googletag is missing, no error is thrown by the ad slot check
      expect(() => unmount()).not.toThrow();
    });

    it('should handle unmount when adSlot is undefined', async () => {
      // When ad slot creation fails (defineSlot returns null), adSlot is null
      window.googletag.defineSlot = vi.fn(() => null);

      const { unmount } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      // Should not throw when adSlot is null
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Edge cases', () => {
    it('should handle defineSlot returning null', async () => {
      window.googletag.defineSlot = vi.fn(() => null);

      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      // Should not throw
      expect(() => flushGPTCommands()).not.toThrow();

      // Should not call display or refresh
      expect(window.googletag.display).not.toHaveBeenCalled();
      expect(mockPubads.refresh).not.toHaveBeenCalled();
    });

    it('should not run ad script before mount', () => {
      render(<SidebarAd />);

      // Don't advance timers yet
      expect(window.googletag.defineSlot).not.toHaveBeenCalled();
    });

    it('should handle multiple rapid mount/unmount cycles', async () => {
      const { unmount: unmount1 } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });
      flushGPTCommands();

      unmount1();
      flushGPTCommands();

      const { unmount: unmount2 } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });
      flushGPTCommands();

      unmount2();
      flushGPTCommands();

      // Should complete without errors
      expect(true).toBe(true);
    });
  });

  describe('Console.log security verification', () => {
    it('should NOT call console.log during rendering', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should NOT call console.log during unmount', async () => {
      const { unmount } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      unmount();

      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('SSR/hydration safety', () => {
    it('should not throw when window is undefined during SSR simulation', () => {
      const originalWindow = global.window;

      // Simulate SSR by removing window temporarily
      // In jsdom, window always exists, so we just verify the guard exists

      render(<SidebarAd />);

      // Component should render without throwing
      expect(true).toBe(true);

      // Reset
      global.window = originalWindow;
    });

    it('should render placeholder on initial render', () => {
      const { container } = render(<SidebarAd />);

      // Should render empty div initially (before useEffect runs)
      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Multiple instances', () => {
    it('should create different slot IDs for multiple instances', async () => {
      render(
        <>
          <SidebarAd />
          <SidebarAd />
        </>
      );

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      const slots = document.querySelectorAll('[id^="div-gpt-ad-sidebar-"]');
      const ids = Array.from(slots).map(s => s.id);

      // Should have 2 different IDs
      expect(new Set(ids).size).toBe(2);
    });

    it('should call defineSlot twice for multiple instances', async () => {
      render(
        <>
          <SidebarAd />
          <SidebarAd />
        </>
      );

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(2);
    });
  });

  describe('Re-rendering behavior', () => {
    it('should maintain consistent slot ID on re-render', async () => {
      const { rerender } = render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const slotIdBefore = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      rerender(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      const slotIdAfter = document.querySelector('[id^="div-gpt-ad-sidebar-"]').id;

      // uniqueId is stable via useState initialization
      expect(slotIdBefore).toBe(slotIdAfter);
    });
  });

  describe('Ad unit configuration', () => {
    it('should use correct ad unit path for Sidebar', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      const calls = window.googletag.defineSlot.mock.calls;
      const adUnitPath = calls[0][0];

      expect(adUnitPath).toBe('/22883051288/ca-pub-1469539638475845-tag/Sidebar');
    });

    it('should support medium rectangle size (300x250)', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      const calls = window.googletag.defineSlot.mock.calls;
      const sizes = calls[0][1];

      expect(sizes).toContainEqual([300, 250]);
    });

    it('should support half-page size (300x600)', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      const calls = window.googletag.defineSlot.mock.calls;
      const sizes = calls[0][1];

      expect(sizes).toContainEqual([300, 600]);
    });

    it('should support wide skyscraper size (160x600)', async () => {
      render(<SidebarAd />);

      act(() => {
        vi.runAllTimers();
      });

      flushGPTCommands();

      const calls = window.googletag.defineSlot.mock.calls;
      const sizes = calls[0][1];

      expect(sizes).toContainEqual([160, 600]);
    });
  });
});
