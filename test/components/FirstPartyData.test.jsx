import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, act } from '@testing-library/react';
import FirstPartyData from '@/components/ads/FirstPartyData';

// Mock timers
vi.useFakeTimers();

describe('FirstPartyData', () => {
  let mockPubads;
  let consoleSpy;
  let addEventListenerSpy;
  let removeEventListenerSpy;

  beforeEach(() => {
    // Spy on console.log to verify it's NEVER called
    consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Setup mock googletag
    mockPubads = {
      setTargeting: vi.fn(),
      clearTargeting: vi.fn(),
      refresh: vi.fn(),
      getSlots: vi.fn(() => []),
    };

    window.googletag = {
      cmd: [],
      pubads: vi.fn(() => mockPubads),
    };

    // Spy on window event listeners
    addEventListenerSpy = vi.spyOn(window, 'addEventListener');
    removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.clearAllTimers();
    consoleSpy.mockRestore();
    addEventListenerSpy.mockRestore();
    removeEventListenerSpy.mockRestore();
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

  describe('Initial targeting application', () => {
    it('should apply targeting for category, tags, content_id, and iab_category after initial delay', async () => {
      const tags = ['technology', 'ai', 'startup'];
      const slug = 'article-slug-123';
      const iabCategory = '599';

      render(<FirstPartyData tags={tags} slug={slug} iabCategory={iabCategory} />);

      // Before timer fires, no targeting should be applied
      expect(window.googletag.pubads).not.toHaveBeenCalled();

      // Advance past initial 500ms delay
      act(() => {
        vi.advanceTimersByTime(500);
      });

      // Flush queued commands
      flushGPTCommands();

      // Verify clearTargeting was called first
      expect(mockPubads.clearTargeting).toHaveBeenCalled();

      // Verify targeting was applied
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('category', 'technology');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('tags', ['technology', 'ai', 'startup']);
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('content_id', slug);
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('iab_category', iabCategory);
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('section', 'blog');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('reader_tier', 'standard');
    });

    it('should limit tags to maximum of 5', async () => {
      const tags = ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6', 'tag7'];
      const slug = 'test-article';

      render(<FirstPartyData tags={tags} slug={slug} />);

      act(() => {
        vi.advanceTimersByTime(500);
      });

      flushGPTCommands();

      // Should only pass first 5 tags
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('tags', ['tag1', 'tag2', 'tag3', 'tag4', 'tag5']);
    });

    it('should set section to "home" when slug is "home"', async () => {
      render(<FirstPartyData slug="home" tags={['blog']} />);

      act(() => {
        vi.advanceTimersByTime(500);
      });

      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('section', 'home');
    });

    it('should handle empty tags array gracefully', async () => {
      render(<FirstPartyData tags={[]} slug="test" iabCategory="123" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });

      flushGPTCommands();

      // Should not error and should apply other targeting
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('content_id', 'test');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('iab_category', '123');
    });

    it('should not apply targeting twice even with multiple refresh calls', async () => {
      const tags = ['tech'];
      render(<FirstPartyData tags={tags} slug="test" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });

      flushGPTCommands();

      // Clear mock for clearTargeting to check if it's called again
      mockPubads.clearTargeting.mockClear();

      // Trigger first time-based refresh (60s)
      act(() => {
        vi.advanceTimersByTime(60000);
      });

      flushGPTCommands();

      // clearTargeting should NOT be called again
      expect(mockPubads.clearTargeting).not.toHaveBeenCalled();
    });
  });

  describe('Scroll depth tracking', () => {
    it('should set scroll_depth to "50" at 50% scroll', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      // Initial setup
      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // Simulate 50% scroll
      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 500,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 2000,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 1000,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.body, 'scrollTop', {
        value: 0,
        writable: true,
        configurable: true,
      });

      // Trigger scroll event
      const scrollCall = addEventListenerSpy.mock.calls.find(
        call => call[0] === 'scroll'
      );
      const scrollHandler = scrollCall ? scrollCall[1] : null;

      act(() => {
        if (scrollHandler) scrollHandler();
      });

      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('scroll_depth', '50');
    });

    it('should set scroll_depth to "100" at 90% scroll', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // Simulate 90% scroll (900px scrolled out of 1000px scrollable area)
      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 900,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 2000,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 1000,
        writable: true,
        configurable: true,
      });

      const scrollCall = addEventListenerSpy.mock.calls.find(
        call => call[0] === 'scroll'
      );
      const scrollHandler = scrollCall ? scrollCall[1] : null;

      act(() => {
        if (scrollHandler) scrollHandler();
      });

      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('scroll_depth', '100');
    });

    it('should only trigger scroll_depth "50" once', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 500,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 2000,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 1000,
        writable: true,
        configurable: true,
      });

      const scrollCall = addEventListenerSpy.mock.calls.find(
        call => call[0] === 'scroll'
      );
      const scrollHandler = scrollCall ? scrollCall[1] : null;

      // Trigger multiple scroll events at 50%
      act(() => {
        if (scrollHandler) {
          scrollHandler();
          scrollHandler();
          scrollHandler();
        }
      });

      flushGPTCommands();

      const scrollDepthCalls = mockPubads.setTargeting.mock.calls.filter(
        call => call[0] === 'scroll_depth' && call[1] === '50'
      );

      expect(scrollDepthCalls.length).toBe(1);
    });

    it('should not trigger scroll tracking when scrollHeight equals clientHeight', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      mockPubads.setTargeting.mockClear();

      // No scrollable area
      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 0,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 1000,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 1000,
        writable: true,
        configurable: true,
      });

      const scrollCall = addEventListenerSpy.mock.calls.find(
        call => call[0] === 'scroll'
      );
      const scrollHandler = scrollCall ? scrollCall[1] : null;

      act(() => {
        if (scrollHandler) scrollHandler();
      });

      flushGPTCommands();

      // No scroll_depth targeting should be set
      expect(mockPubads.setTargeting).not.toHaveBeenCalledWith('scroll_depth', expect.anything());
    });
  });

  describe('Time-based refresh scheduling', () => {
    it('should schedule first refresh at 60 seconds', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      mockPubads.setTargeting.mockClear();

      // Advance to first refresh (60s)
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('time_on_page', '60s');
    });

    it('should schedule second refresh at 60 seconds (total 120s)', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // First refresh (60s)
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      mockPubads.setTargeting.mockClear();

      // Second refresh (another 60s = 120s total)
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('time_on_page', '120s');
    });

    it('should schedule subsequent refreshes at 90 second intervals', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // First refresh at 60s
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      // Second refresh at 60s (total 120s)
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      mockPubads.setTargeting.mockClear();

      // Third refresh at 90s (total 210s)
      act(() => {
        vi.advanceTimersByTime(90000);
      });
      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('time_on_page', '210s');
    });

    it('should refresh googletag slots on each time-based refresh', async () => {
      const mockSlots = [{ id: 'slot1' }, { id: 'slot2' }];
      mockPubads.getSlots = vi.fn(() => mockSlots);

      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      mockPubads.refresh.mockClear();

      // First time-based refresh
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      expect(mockPubads.refresh).toHaveBeenCalledWith(mockSlots);
    });
  });

  describe('Reader engagement tier updates', () => {
    it('should update reader_tier to "engaged" at 120 seconds', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // First refresh at 60s
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      mockPubads.setTargeting.mockClear();

      // Second refresh at 120s
      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('reader_tier', 'engaged');
    });

    it('should include standard reader_tier in initial targeting', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('reader_tier', 'standard');
    });
  });

  describe('Console.log security verification', () => {
    it('should NEVER call console.log during initial targeting', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should NEVER call console.log during scroll tracking', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      Object.defineProperty(document.documentElement, 'scrollTop', {
        value: 500,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: 2000,
        writable: true,
        configurable: true,
      });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        value: 1000,
        writable: true,
        configurable: true,
      });

      const scrollCall = addEventListenerSpy.mock.calls.find(
        call => call[0] === 'scroll'
      );
      const scrollHandler = scrollCall ? scrollCall[1] : null;

      act(() => {
        if (scrollHandler) scrollHandler();
      });
      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it('should NEVER call console.log during time-based refresh', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      act(() => {
        vi.advanceTimersByTime(60000);
      });
      flushGPTCommands();

      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });

  describe('Cleanup', () => {
    it('should remove scroll listener on unmount', async () => {
      const { unmount } = render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });

      const scrollCall = addEventListenerSpy.mock.calls.find(
        call => call[0] === 'scroll'
      );
      expect(scrollCall).toBeDefined();

      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('scroll', expect.any(Function));
    });

    it('should clear all timers on unmount', async () => {
      const { unmount } = render(<FirstPartyData tags={['test']} slug="article" />);

      unmount();

      // Advance time significantly - no updates should occur
      act(() => {
        vi.advanceTimersByTime(120000);
      });
      flushGPTCommands();

      // Only initial call setup, no time updates
      const timeOnPageCalls = mockPubads.setTargeting.mock.calls.filter(
        call => call[0] === 'time_on_page'
      );

      expect(timeOnPageCalls.length).toBe(0);
    });
  });

  describe('Edge cases', () => {
    it('should handle missing googletag gracefully', async () => {
      delete window.googletag;

      // Should not throw
      expect(() => {
        render(<FirstPartyData tags={['test']} slug="article" />);
      }).not.toThrow();

      act(() => {
        vi.advanceTimersByTime(500);
      });

      // No errors should be thrown
      // Restore googletag for other tests
      window.googletag = {
        cmd: [],
        pubads: vi.fn(() => mockPubads),
      };
    });

    it('should handle missing googletag.pubads gracefully', async () => {
      window.googletag = { cmd: [] };

      expect(() => {
        render(<FirstPartyData tags={['test']} slug="article" />);
      }).not.toThrow();

      // Restore for other tests
      window.googletag = {
        cmd: [],
        pubads: vi.fn(() => mockPubads),
      };
    });

    it('should use default values when props not provided', async () => {
      render(<FirstPartyData />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // Should use default iabCategory "599"
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('iab_category', '599');
    });

    it('should use default empty array for tags', async () => {
      render(<FirstPartyData slug="test" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });
      flushGPTCommands();

      // Should not throw and should apply other targeting
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('content_id', 'test');
    });
  });

  describe('Scroll event listener options', () => {
    it('should add scroll listener with passive option', async () => {
      render(<FirstPartyData tags={['test']} slug="article" />);

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(addEventListenerSpy).toHaveBeenCalledWith(
        'scroll',
        expect.any(Function),
        { passive: true }
      );
    });
  });
});
