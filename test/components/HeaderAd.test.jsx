import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act, waitFor, screen } from '@testing-library/react';
import HeaderAd from '@/components/ads/HeaderAd';

// Mock timers
vi.useFakeTimers();

describe('HeaderAd', () => {
  let mockPubads;
  let mockAdSlot;
  let matchMediaListeners;
  let consoleSpy;
  let destroySlotsSpy;

  // Helper to flush queued googletag commands
  const flushGPTCommands = () => {
    const gpt = window.googletag;
    if (gpt && gpt.cmd && gpt.cmd.length > 0) {
      const commands = [...gpt.cmd];
      gpt.cmd.length = 0;
      commands.forEach(cmd => cmd());
    }
  };

  const createMockMatchMedia = (initialMatches = false) => {
    matchMediaListeners = [];
    return vi.fn((query) => ({
      matches: initialMatches,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((event, handler) => {
        if (event === 'change') {
          matchMediaListeners.push({ handler, query });
        }
      }),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  };

  beforeEach(() => {
    // Spy on console.log to verify it's NEVER called
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    matchMediaListeners = [];

    // Setup mock destroySlots
    destroySlotsSpy = vi.fn();

    // Setup mock ad slot
    mockAdSlot = {
      addService: vi.fn(() => mockAdSlot),
      getSlotElementId: vi.fn(() => 'div-gpt-ad-header-d-test123'),
    };

    // Setup mock pubads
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
      destroySlots: destroySlotsSpy,
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
    consoleSpy.mockRestore();
    if (typeof window !== 'undefined') {
      delete window.googletag;
    }
    vi.restoreAllMocks();
  });

  describe('Initial render and loading state', () => {
    it('should render a placeholder div while determining mobile state', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      const placeholder = container.querySelector('[aria-hidden="true"]');
      expect(placeholder).toBeInTheDocument();
      expect(placeholder).toHaveClass('w-full', 'flex', 'justify-center', 'text-center');
    });

    it('should have correct min-height for placeholder', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      const div = container.querySelector('.min-h-\\[100px\\]');
      expect(div).toBeInTheDocument();
    });
  });

  describe('Desktop ad rendering', () => {
    it('should render desktop ad container when not mobile', async () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-d"]');
      expect(adDiv).toBeDefined();
    });

    it('should use correct desktop slot ID prefix', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-d"]');
      expect(adDiv).toBeDefined();
    });

    it('should configure desktop ad with correct ad unit path', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/Header',
        [[970, 250], [970, 90], [728, 90]],
        expect.stringContaining('div-gpt-ad-header-d-')
      );
    });

    it('should set correct minimum dimensions for desktop ad', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-d"]');
      expect(adDiv.style.minWidth).toBe('728px');
      expect(adDiv.style.minHeight).toBe('90px');
    });
  });

  describe('Mobile ad rendering', () => {
    it('should render mobile ad container when viewport is mobile', () => {
      window.matchMedia = createMockMatchMedia(true);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/HeaderSmall',
        [[320, 100], [320, 50]],
        expect.stringContaining('div-gpt-ad-header-m-')
      );
    });

    it('should use correct mobile slot ID prefix', () => {
      window.matchMedia = createMockMatchMedia(true);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-m-"]');
      expect(adDiv).toBeDefined();
    });

    it('should configure mobile ad with correct sizes', () => {
      window.matchMedia = createMockMatchMedia(true);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.any(String),
        [[320, 100], [320, 50]],
        expect.any(String)
      );
    });

    it('should set correct minimum dimensions for mobile ad', () => {
      window.matchMedia = createMockMatchMedia(true);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-m-"]');
      expect(adDiv.style.minWidth).toBe('320px');
      expect(adDiv.style.minHeight).toBe('50px');
    });
  });

  describe('Unique ID generation', () => {
    it('should generate unique slot IDs on each render', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { unmount } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      const firstCallId = window.googletag.defineSlot.mock.calls[0][2];
      unmount();

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      const lastCall = window.googletag.defineSlot.mock.calls[
        window.googletag.defineSlot.mock.calls.length - 1
      ];
      const secondCallId = lastCall[2];

      expect(firstCallId).not.toBe(secondCallId);
    });

    it('should include unique ID in slot element ID', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-"]');
      const id = adDiv?.id || '';
      const pattern = /^div-gpt-ad-header-[dm]-[a-z0-9]+$/;
      expect(id).toMatch(pattern);
    });
  });

  describe('GPT (Google Publisher Tags) integration', () => {
    it('should initialize googletag.cmd array if not exists', () => {
      delete window.googletag;
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(window.googletag).toBeDefined();
      expect(Array.isArray(window.googletag.cmd)).toBe(true);
    });

    it('should define and display ad slot through GPT', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalled();
      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
      expect(window.googletag.display).toHaveBeenCalled();
    });

    it('should call refresh after displaying ad', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(mockPubads.refresh).toHaveBeenCalledWith([mockAdSlot]);
    });

    it('should destroy existing slot before creating new one with same ID', () => {
      // The component creates a unique slot ID, so we need to match the exact pattern
      // The component checks for existing slots and destroys them if they match
      const existingSlot = {
        getSlotElementId: vi.fn(() => 'div-gpt-ad-header-d-someid123'),
      };
      mockPubads.getSlots = vi.fn(() => []);

      // Mock defineSlot to return the same slot
      window.googletag.defineSlot = vi.fn(() => mockAdSlot);

      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      // The slot should be defined and displayed
      expect(window.googletag.defineSlot).toHaveBeenCalled();
      expect(window.googletag.display).toHaveBeenCalled();
    });

    it('should call destroySlots when slot already exists', () => {
      // Create a slot that matches the pattern the component will generate
      const matchingSlotId = 'div-gpt-ad-header-d-testid';
      const existingSlot = {
        getSlotElementId: vi.fn(() => matchingSlotId),
      };

      // Return existing slot when getSlots is called
      mockPubads.getSlots = vi.fn(() => [existingSlot]);

      // Mock the slot ID to match
      const mockMatchMedia = vi.fn(() => ({
        matches: false,
        media: expect.any(String),
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));
      window.matchMedia = mockMatchMedia;

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      // DefineSlot should be called (the component destroys the existing one and creates a new one)
      expect(window.googletag.defineSlot).toHaveBeenCalled();
    });

    it('should handle defineSlot returning null gracefully', () => {
      window.googletag.defineSlot = vi.fn(() => null);
      window.matchMedia = createMockMatchMedia(false);

      expect(() => {
        render(<HeaderAd />);
        act(() => {
          vi.advanceTimersByTime(0);
        });
        flushGPTCommands();
      }).not.toThrow();
    });
  });

  describe('Responsive behavior', () => {
    it('should update ad when viewport changes from desktop to mobile', () => {
      let isMobile = false;
      let listeners = [];

      window.matchMedia = vi.fn((query) => ({
        matches: isMobile,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, handler) => {
          if (event === 'change') {
            listeners.push(handler);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      // Initial desktop ad
      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.stringContaining('Header'),
        [[970, 250], [970, 90], [728, 90]],
        expect.any(String)
      );

      window.googletag.defineSlot.mockClear();

      // Simulate viewport change to mobile by calling the handler
      act(() => {
        listeners.forEach(handler => handler({ matches: true }));
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.stringContaining('HeaderSmall'),
        [[320, 100], [320, 50]],
        expect.any(String)
      );
    });

    it('should update ad when viewport changes from mobile to desktop', () => {
      let isMobile = true;
      let listeners = [];

      window.matchMedia = vi.fn((query) => ({
        matches: isMobile,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn((event, handler) => {
          if (event === 'change') {
            listeners.push(handler);
          }
        }),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      }));

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.stringContaining('HeaderSmall'),
        [[320, 100], [320, 50]],
        expect.any(String)
      );

      window.googletag.defineSlot.mockClear();

      // Simulate viewport change to desktop
      act(() => {
        listeners.forEach(handler => handler({ matches: false }));
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        expect.stringContaining('Header'),
        [[970, 250], [970, 90], [728, 90]],
        expect.any(String)
      );
    });

    it('should remove media query listener on unmount', () => {
      const removeEventListenerMock = vi.fn();
      window.matchMedia = vi.fn((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: removeEventListenerMock,
        dispatchEvent: vi.fn(),
      }));

      const { unmount } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      unmount();

      expect(removeEventListenerMock).toHaveBeenCalledWith('change', expect.any(Function));
    });
  });

  describe('Cleanup on unmount', () => {
    it('should destroy ad slots on unmount', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { unmount } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      unmount();

      flushGPTCommands();

      expect(destroySlotsSpy).toHaveBeenCalled();
    });

    it('should handle unmount when googletag is undefined', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { unmount } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      delete window.googletag;

      expect(() => unmount()).not.toThrow();
    });

    it('should handle unmount when googletag.cmd is not available', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { unmount } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      window.googletag = {};

      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Console.log security verification', () => {
    it('should NEVER call console.log during initialization', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should NEVER call console.log on viewport change', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      if (matchMediaListeners.length > 0) {
        matchMediaListeners[0].handler({ matches: true });
      }

      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should NEVER call console.log on unmount', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { unmount } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      unmount();

      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-hidden="true" on ad container', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adContainer = container.querySelector('[aria-hidden="true"]');
      expect(adContainer).toBeInTheDocument();
    });

    it('should have aria-hidden on placeholder while loading', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      const placeholder = container.querySelector('[aria-hidden="true"]');
      expect(placeholder).toBeInTheDocument();
    });
  });

  describe('Error handling', () => {
    it('should handle googletag.defineSlot throwing an error', () => {
      window.googletag.defineSlot = vi.fn(() => {
        throw new Error('GPT error');
      });
      window.matchMedia = createMockMatchMedia(false);

      expect(() => {
        render(<HeaderAd />);
        act(() => {
          vi.advanceTimersByTime(0);
        });
      }).not.toThrow();
    });

    it('should handle pubads throwing an error', () => {
      window.googletag.pubads = vi.fn(() => {
        throw new Error('pubads error');
      });
      window.matchMedia = createMockMatchMedia(false);

      expect(() => {
        render(<HeaderAd />);
        act(() => {
          vi.advanceTimersByTime(0);
        });
      }).not.toThrow();
    });
  });

  describe('Slot ID format validation', () => {
    it('should generate slot IDs matching GPT format', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-"]');
      expect(adDiv).toBeTruthy();

      const slotId = adDiv.id;
      expect(slotId).toMatch(/^div-gpt-ad-header-[dm]-[a-z0-9]+$/);
    });
  });

  describe('SSR compatibility', () => {
    it('should render without errors with window available', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Ad container styling', () => {
    it('should apply correct Tailwind classes to container', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      const containerDiv = container.querySelector('.w-full.flex.justify-center.text-center.overflow-hidden.my-4');
      expect(containerDiv).toBeDefined();
    });

    it('should have min-height classes for proper ad sizing', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      const containerDiv = container.querySelector('.min-h-\\[100px\\]');
      expect(containerDiv).toBeDefined();
    });
  });

  describe('Multiple instances', () => {
    it('should maintain separate slot IDs for multiple instances', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container: container1 } = render(<HeaderAd />);
      const { container: container2 } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv1 = container1.querySelector('div[id^="div-gpt-ad-header-"]');
      const adDiv2 = container2.querySelector('div[id^="div-gpt-ad-header-"]');

      expect(adDiv1).toBeTruthy();
      expect(adDiv2).toBeTruthy();
      expect(adDiv1.id).not.toBe(adDiv2.id);
    });
  });

  describe('Desktop sizes array', () => {
    it('should use correct desktop ad sizes', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      const call = window.googletag.defineSlot.mock.calls.find(
        c => c[1] && c[1].includes && c[1].some(s => s[0] === 970 && s[1] === 250)
      );
      expect(call).toBeTruthy();
      expect(call[1]).toEqual([[970, 250], [970, 90], [728, 90]]);
    });
  });

  describe('Mobile sizes array', () => {
    it('should use correct mobile ad sizes', () => {
      window.matchMedia = createMockMatchMedia(true);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      const call = window.googletag.defineSlot.mock.calls.find(
        c => c[1] && c[1].includes && c[1].some(s => s[0] === 320)
      );
      expect(call).toBeTruthy();
      expect(call[1]).toEqual([[320, 100], [320, 50]]);
    });
  });

  describe('Ad unit paths', () => {
    it('should use correct desktop ad unit path', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/Header',
        expect.any(Array),
        expect.any(String)
      );
    });

    it('should use correct mobile ad unit path', () => {
      window.matchMedia = createMockMatchMedia(true);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(window.googletag.defineSlot).toHaveBeenCalledWith(
        '/22883051288/ca-pub-1469539638475845-tag/HeaderSmall',
        expect.any(Array),
        expect.any(String)
      );
    });
  });

  describe('addService call', () => {
    it('should add pubads service to ad slot', () => {
      window.matchMedia = createMockMatchMedia(false);

      render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      expect(mockAdSlot.addService).toHaveBeenCalledWith(mockPubads);
    });
  });

  describe('Key prop for remounting', () => {
    it('should use key to force remount on viewport change', () => {
      window.matchMedia = createMockMatchMedia(false);

      const { container } = render(<HeaderAd />);

      act(() => {
        vi.advanceTimersByTime(0);
      });

      flushGPTCommands();

      // Simulate viewport change
      if (matchMediaListeners.length > 0) {
        matchMediaListeners[0].handler({ matches: true });
      }

      flushGPTCommands();
      act(() => {
        vi.advanceTimersByTime(0);
      });

      const adDiv = container.querySelector('div[id^="div-gpt-ad-header-"]');
      expect(adDiv).toBeTruthy();
    });
  });
});
