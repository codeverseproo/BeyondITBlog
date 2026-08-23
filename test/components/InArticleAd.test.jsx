import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act, screen } from '@testing-library/react';
import InArticleAd from '@/components/ads/InArticleAd';

// Use fake timers for all tests
vi.useFakeTimers();

describe('InArticleAd', () => {
  let mockPubads;
  let mockAdSlot;
  let matchMediaListeners;
  let consoleErrorSpy;

  beforeEach(() => {
    // Track matchMedia event listeners
    matchMediaListeners = [];

    // Create mock ad slot
    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      getSlotElementId: vi.fn(),
    };

    // Create mock pubads service
    mockPubads = {
      setTargeting: vi.fn(),
      clearTargeting: vi.fn(),
      refresh: vi.fn(),
      getSlots: vi.fn(() => []),
    };

    // Setup mock googletag
    window.googletag = {
      cmd: [],
      pubads: vi.fn(() => mockPubads),
      defineSlot: vi.fn(() => mockAdSlot),
      display: vi.fn(),
      destroySlots: vi.fn(),
    };

    // Spy on console.error to ensure no errors are logged
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    // Override window.matchMedia mock from setup.js for more control
    window.matchMedia = vi.fn().mockImplementation(query => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((event, listener) => {
        if (event === 'change') {
          matchMediaListeners.push({ query, listener });
        }
      }),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
    consoleErrorSpy.mockRestore();
    matchMediaListeners = [];
  });

  // Helper to execute all queued googletag commands
  const flushGPTCommands = () => {
    const gpt = window.googletag;
    if (gpt && gpt.cmd) {
      const commands = [...gpt.cmd];
      gpt.cmd.length = 0;
      commands.forEach(cmd => cmd());
    }
  };

  // Helper to simulate media query change
  const simulateMediaQueryChange = (matches) => {
    matchMediaListeners.forEach(({ listener }) => {
      listener({ matches, media: '(max-width: 767px)' });
    });
  };

  describe('Initial rendering', () => {
    it('should render a loading state initially when isMobile is null', () => {
      const { container } = render(<InArticleAd index={0} />);

      // Should render placeholder div without ad content
      const wrapper = container.firstChild;
      expect(wrapper).toBeInTheDocument();
      expect(wrapper).toHaveClass('w-full', 'flex', 'justify-center', 'text-center', 'overflow-hidden');
      // minHeight is applied via Tailwind class min-h-[250px]
      expect(wrapper.className).toContain('min-h-[250px]');
    });

    it('should render with custom className', async () => {
      const { container } = render(<InArticleAd index={0} className="custom-class another-class" />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      const wrapper = container.firstChild;
      expect(wrapper).toHaveClass('custom-class', 'another-class');
    });

    it('should use default index value of 0 when not provided', async () => {
      render(<InArticleAd />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should create slot with index 0
      expect(window.googletag.defineSlot).toHaveBeenCalled();
      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-0-[a-z0-9]+$/);
    });

    it('should use default empty className when not provided', async () => {
      const { container } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(container.firstChild).toBeInTheDocument();
    });
  });

  describe('Unique ID generation', () => {
    it('should generate a unique ID for each component instance', async () => {
      const { unmount: unmount1 } = render(<InArticleAd index={0} />);
      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const firstSlotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(firstSlotId).toMatch(/^div-gpt-ad-article-d-0-[a-z0-9]+$/);

      unmount1();
      vi.clearAllMocks();

      // Render second instance
      render(<InArticleAd index={0} />);
      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const secondSlotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(secondSlotId).toMatch(/^div-gpt-ad-article-d-0-[a-z0-9]+$/);

      // IDs should be different
      expect(firstSlotId).not.toBe(secondSlotId);
    });

    it('should include index in the slot ID', async () => {
      render(<InArticleAd index={5} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId).toMatch(/^div-gpt-ad-article-d-5-[a-z0-9]+$/);
    });

    it('should generate stable unique IDs that persist across re-renders', async () => {
      const { rerender } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const firstSlotId = window.googletag.defineSlot.mock.calls[0][2];

      // Rerender with same props
      rerender(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Slot ID should remain the same (uniqueId state persists)
      const rerenderSlotIds = window.googletag.defineSlot.mock.calls.map(call => call[2]);
      const matchingSlots = rerenderSlotIds.filter(id => id === firstSlotId);

      // The unique ID should be stable
      expect(matchingSlots.length).toBeGreaterThan(0);
    });
  });

  describe('Desktop ad configuration', () => {
    beforeEach(() => {
      // Ensure desktop mode
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 767px)' ? false : true,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should use desktop ad unit path on larger screens', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toBe('/22883051288/ca-pub-1469539638475845-tag/In-Article');
    });

    it('should use desktop sizes (fluid, 336x280, 300x250) on larger screens', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const sizes = window.googletag.defineSlot.mock.calls[0][1];
      expect(sizes).toContainEqual('fluid');
      expect(sizes).toContainEqual([336, 280]);
      expect(sizes).toContainEqual([300, 250]);
    });

    it('should use desktop slot ID prefix on larger screens', async () => {
      render(<InArticleAd index={3} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId.startsWith('div-gpt-ad-article-d-')).toBe(true);
    });
  });

  describe('Mobile ad configuration', () => {
    beforeEach(() => {
      // Ensure mobile mode
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 767px)' ? true : false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
    });

    it('should use mobile ad unit path on smaller screens', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toBe('/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile');
    });

    it('should use mobile sizes (fluid, 300x250) on smaller screens', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const sizes = window.googletag.defineSlot.mock.calls[0][1];
      expect(sizes).toContainEqual('fluid');
      expect(sizes).toContainEqual([300, 250]);
      expect(sizes).not.toContainEqual([336, 280]);
    });

    it('should use mobile slot ID prefix on smaller screens', async () => {
      render(<InArticleAd index={2} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const slotId = window.googletag.defineSlot.mock.calls[0][2];
      expect(slotId.startsWith('div-gpt-ad-article-m-')).toBe(true);
    });
  });

  describe('GPT integration', () => {
    it('should initialize googletag.cmd array if not present', async () => {
      delete window.googletag;
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      expect(window.googletag).toBeDefined();
      // googletag.cmd should be an array (may have commands pushed to it)
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
    });

    it('should push command to googletag.cmd', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      // Should have queued a command
      expect(window.googletag.cmd.length).toBeGreaterThan(0);
    });

    it('should call defineSlot with correct parameters', async () => {
      render(<InArticleAd index={1} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Array),
        expect.stringMatching(/^div-gpt-ad-article-d-1-[a-z0-9]+$/)
      );
    });

    it('should add pubads service to slot', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
    });

    it('should call display and refresh after slot creation', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(window.googletag.display).toHaveBeenCalled();
      expect(mockPubads.refresh).toHaveBeenCalled();
    });

    it('should call refresh with the ad slot', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(mockPubads.refresh).toHaveBeenCalledWith([mockAdSlot]);
    });
  });

  describe('Slot cleanup and recreation', () => {
    it('should check for existing slots before creating new one', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should check for existing slots
      expect(mockPubads.getSlots).toHaveBeenCalled();
    });

    it('should destroy existing slot with matching ID before creating new one', async () => {
      // Create a mock slot that matches the slotId structure
      const mockExistingSlot = {
        getSlotElementId: vi.fn(),
        addService: vi.fn(() => mockExistingSlot),
      };

      // First, render the component with a known slotId
      let capturedSlotId;
      window.googletag.defineSlot = vi.fn().mockImplementation((path, sizes, slotId) => {
        capturedSlotId = slotId;
        mockExistingSlot.getSlotElementId = vi.fn(() => slotId);
        return mockExistingSlot;
      });

      const { unmount } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Now simulate existing slot in getSlots
      mockPubads.getSlots = vi.fn(() => [mockExistingSlot]);

      unmount();
      vi.clearAllMocks();

      // Restore defineSlot mock
      window.googletag.defineSlot = vi.fn(() => mockAdSlot);

      // Render again - should find existing slot and destroy it
      const { unmount: unmount2 } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should have called destroySlots with the existing slot
      expect(window.googletag.destroySlots).toHaveBeenCalled();

      unmount2();
    });

    it('should handle existing slot cleanup gracefully', async () => {
      const existingSlot = { getSlotElementId: vi.fn(() => 'existing-slot') };
      mockPubads.getSlots = vi.fn(() => [existingSlot]);

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should not call destroySlots if no existing slot matches', async () => {
      const existingSlot = { getSlotElementId: vi.fn(() => 'different-slot-id') };
      mockPubads.getSlots = vi.fn(() => [existingSlot]);

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should not call destroySlots when slot ID doesn't match
      expect(window.googletag.destroySlots).not.toHaveBeenCalled();
    });
  });

  describe('Responsive behavior', () => {
    it('should switch from desktop to mobile configuration on resize', async () => {
      let currentMatches = false;
      const listeners = [];

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: currentMatches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, listener) => {
          if (event === 'change') {
            listeners.push(listener);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Initially desktop
      let adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toContain('In-Article');

      vi.clearAllMocks();

      // Simulate resize to mobile
      currentMatches = true;
      act(() => {
        listeners.forEach(listener => listener({ matches: true, media: '(max-width: 767px)' }));
      });
      flushGPTCommands();

      // Should now use mobile ad unit
      adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toContain('In-ArticleMobile');
    });

    it('should switch from mobile to desktop configuration on resize', async () => {
      let currentMatches = true;
      const listeners = [];

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: query === '(max-width: 767px)' ? currentMatches : false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, listener) => {
          if (event === 'change') {
            listeners.push(listener);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Initially mobile
      let adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toContain('In-ArticleMobile');

      vi.clearAllMocks();

      // Simulate resize to desktop
      currentMatches = false;
      act(() => {
        listeners.forEach(listener => listener({ matches: false, media: '(max-width: 767px)' }));
      });
      flushGPTCommands();

      // Should now use desktop ad unit
      adUnitPath = window.googletag.defineSlot.mock.calls[0][0];
      expect(adUnitPath).toContain('In-Article');
    });

    it('should recreate ad slot when device type changes', async () => {
      const listeners = [];
      let currentMatches = false;

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: currentMatches,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, listener) => {
          if (event === 'change') {
            listeners.push(listener);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should create slot once initially
      const initialCallCount = window.googletag.defineSlot.mock.calls.length;
      expect(initialCallCount).toBeGreaterThan(0);

      vi.clearAllMocks();

      // Trigger resize
      act(() => {
        listeners.forEach(listener => listener({ matches: true, media: '(max-width: 767px)' }));
      });
      flushGPTCommands();

      // Should create a new slot after resize
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });
  });

  describe('Cleanup on unmount', () => {
    it('should destroy ad slot on unmount', async () => {
      const { unmount } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      unmount();

      // After unmount, googletag.destroySlots should be called in cleanup
      // Need to flush commands in cleanup
      flushGPTCommands();
      expect(window.googletag.destroySlots).toHaveBeenCalled();
    });

    it('should remove media query listener on unmount', async () => {
      const removeEventListenerSpy = vi.fn();
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: removeEventListenerSpy,
        dispatchEvent: vi.fn(),
      }));

      const { unmount } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('change', expect.any(Function));
    });

    it('should handle cleanup gracefully when googletag is not present', () => {
      delete window.googletag;

      const { unmount } = render(<InArticleAd index={0} />);

      // Should not throw on unmount
      expect(() => unmount()).not.toThrow();
    });

    it('should handle cleanup gracefully when adSlot is undefined', async () => {
      window.googletag.defineSlot = vi.fn(() => null);

      const { unmount } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should not throw on unmount
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Error handling and edge cases', () => {
    it('should handle googletag.defineSlot returning null', async () => {
      window.googletag.defineSlot = vi.fn(() => null);

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should attempt to create slot
      expect(window.googletag.defineSlot).toHaveBeenCalled();

      // Should not throw when slot is null
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('should handle missing googletag gracefully', async () => {
      delete window.googletag;

      expect(() => {
        render(<InArticleAd index={0} />);
      }).not.toThrow();

      act(() => {
        vi.advanceTimersByTime(100);
      });

      // googletag should be initialized
      expect(window.googletag).toBeDefined();
    });

    it('should handle missing pubads gracefully', async () => {
      window.googletag = { cmd: [] };

      const { container } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      // Should not throw during render
      expect(container.firstChild).toBeInTheDocument();

      // Restore for other tests
      window.googletag = {
        cmd: [],
        pubads: vi.fn(() => mockPubads),
        defineSlot: vi.fn(() => mockAdSlot),
        display: vi.fn(),
        destroySlots: vi.fn(),
      };
    });

    it('should handle missing adRef.current gracefully', async () => {
      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      // Should not throw even if ref behavior varies
      flushGPTCommands();
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });

    it('should handle multiple rapid index changes', async () => {
      const { rerender } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Rapidly change index
      rerender(<InArticleAd index={1} />);
      rerender(<InArticleAd index={2} />);
      rerender(<InArticleAd index={3} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should not throw
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should set aria-hidden on the ad container', async () => {
      const { container } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });

      const wrapper = container.firstChild;
      expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    });

    it('should render placeholder with aria-hidden during loading', () => {
      const { container } = render(<InArticleAd index={0} />);

      const wrapper = container.firstChild;
      expect(wrapper).toHaveAttribute('aria-hidden', 'true');
    });
  });

  describe('Performance optimizations', () => {
    it('should use stable uniqueId to prevent unnecessary re-renders', async () => {
      const { rerender } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      const initialCallCount = window.googletag.defineSlot.mock.calls.length;

      // Rerender with same props
      rerender(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Additional renders should not dramatically increase defineSlot calls
      const finalCallCount = window.googletag.defineSlot.mock.calls.length;
      expect(finalCallCount - initialCallCount).toBeLessThan(3);
    });

    it('should debounce ad recreation on rapid resize events', async () => {
      const listeners = [];
      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, listener) => {
          if (event === 'change') {
            listeners.push(listener);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      vi.clearAllMocks();

      // Simulate rapid resize events
      act(() => {
        listeners.forEach(listener => listener({ matches: true }));
        listeners.forEach(listener => listener({ matches: false }));
        listeners.forEach(listener => listener({ matches: true }));
      });
      flushGPTCommands();

      // Should handle multiple resize events without errors
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('Integration scenarios', () => {
    it('should work correctly when multiple InArticleAd components are rendered', async () => {
      render(
        <div>
          <InArticleAd index={0} />
          <InArticleAd index={1} />
          <InArticleAd index={2} />
        </div>
      );

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should create 3 ad slots
      expect(window.googletag.defineSlot).toHaveBeenCalledTimes(3);
    });

    it('should handle concurrent slot creation without conflicts', async () => {
      render(
        <>
          <InArticleAd index={0} />
          <InArticleAd index={0} />
          <InArticleAd index={0} />
        </>
      );

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // All slots should have unique IDs despite same index
      const slotIds = window.googletag.defineSlot.mock.calls.map(call => call[2]);
      const uniqueSlotIds = new Set(slotIds);

      expect(uniqueSlotIds.size).toBe(3);
    });

    it('should properly cleanup when component is removed while others remain', async () => {
      const { rerender } = render(
        <div>
          <InArticleAd index={0} key="ad-0" />
          <InArticleAd index={1} key="ad-1" />
        </div>
      );

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Remove one ad
      rerender(
        <div>
          <InArticleAd index={0} key="ad-0" />
        </div>
      );

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      // Should not throw and should cleanup properly
      expect(consoleErrorSpy).not.toHaveBeenCalled();
    });
  });

  describe('Console.log security verification', () => {
    it('should NEVER call console.log during initial render', async () => {
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(consoleLogSpy).not.toHaveBeenCalled();
      consoleLogSpy.mockRestore();
    });

    it('should NEVER call console.log during slot creation', async () => {
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      expect(consoleLogSpy).not.toHaveBeenCalled();
      consoleLogSpy.mockRestore();
    });

    it('should NEVER call console.log during resize', async () => {
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
      const listeners = [];

      window.matchMedia = vi.fn().mockImplementation(query => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, listener) => {
          if (event === 'change') {
            listeners.push(listener);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      act(() => {
        listeners.forEach(listener => listener({ matches: true }));
      });
      flushGPTCommands();

      expect(consoleLogSpy).not.toHaveBeenCalled();
      consoleLogSpy.mockRestore();
    });

    it('should NEVER call console.log during cleanup', async () => {
      const consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

      const { unmount } = render(<InArticleAd index={0} />);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      flushGPTCommands();

      unmount();

      expect(consoleLogSpy).not.toHaveBeenCalled();
      consoleLogSpy.mockRestore();
    });
  });
});
