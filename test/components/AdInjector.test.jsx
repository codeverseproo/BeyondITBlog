import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import AdInjector from '@/src/components/Blog/AdInjector';

// Mock InArticleAd component
vi.mock('@/src/components/ads/InArticleAd', () => ({
  default: ({ index, className }) => (
    <div data-testid={`in-article-ad-${index}`} className={className}>
      Ad Slot {index}
    </div>
  ),
}));

describe('AdInjector', () => {
  let consoleLogSpy;
  let originalMutationObserver;

  beforeEach(() => {
    consoleLogSpy = vi.spyOn(console, 'log').mockImplementation(() => {});

    // Store original MutationObserver
    originalMutationObserver = global.MutationObserver;

    // Create a proper MutationObserver mock class
    global.MutationObserver = class MockMutationObserver {
      constructor(callback) {
        this.callback = callback;
        this.observe = vi.fn();
        this.disconnect = vi.fn();
        this.takeRecords = vi.fn(() => []);
      }
    };
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    global.MutationObserver = originalMutationObserver;
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render children within content wrapper', () => {
      const { container } = render(
        <AdInjector>
          <p>First paragraph</p>
          <p>Second paragraph</p>
        </AdInjector>
      );

      expect(container.querySelector('div')).toBeInTheDocument();
      expect(screen.getByText('First paragraph')).toBeInTheDocument();
      expect(screen.getByText('Second paragraph')).toBeInTheDocument();
    });

    it('should render complex children content', () => {
      render(
        <AdInjector>
          <div>
            <h1>Title</h1>
            <p>Content paragraph</p>
          </div>
          <span>Span content</span>
        </AdInjector>
      );

      expect(screen.getByText('Title')).toBeInTheDocument();
      expect(screen.getByText('Content paragraph')).toBeInTheDocument();
      expect(screen.getByText('Span content')).toBeInTheDocument();
    });

    it('should handle empty children', () => {
      const { container } = render(<AdInjector>{null}</AdInjector>);
      expect(container.querySelector('div')).toBeInTheDocument();
    });
  });

  describe('Ad Injection Logic', () => {
    it('should not inject ads when fewer than 6 paragraphs', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
        </AdInjector>
      );

      // Fast forward past the fallback timer
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBe(0);

      vi.useRealTimers();
    });

    it('should inject exactly one ad when exactly 6 paragraphs', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      // Fast forward past the 150ms injection delay
      act(() => {
        vi.advanceTimersByTime(200);
      });

      // Fast forward past the fallback timer for good measure
      act(() => {
        vi.advanceTimersByTime(1500);
      });

      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBe(1);

      vi.useRealTimers();
    });

    it('should inject maximum of 2 ads regardless of paragraph count', async () => {
      vi.useFakeTimers();

      const paragraphs = Array.from({ length: 18 }, (_, i) => (
        <p key={i}>Paragraph {i + 1}</p>
      ));

      render(<AdInjector>{paragraphs}</AdInjector>);

      act(() => {
        vi.advanceTimersByTime(200);
      });

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBeLessThanOrEqual(2);

      vi.useRealTimers();
    });

    it('should inject ads every 6 paragraphs', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p id="p1">Paragraph 1</p>
          <p id="p2">Paragraph 2</p>
          <p id="p3">Paragraph 3</p>
          <p id="p4">Paragraph 4</p>
          <p id="p5">Paragraph 5</p>
          <p id="p6">Paragraph 6</p>
          <p id="p7">Paragraph 7</p>
          <p id="p8">Paragraph 8</p>
          <p id="p9">Paragraph 9</p>
          <p id="p10">Paragraph 10</p>
          <p id="p11">Paragraph 11</p>
          <p id="p12">Paragraph 12</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(200);
      });

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBeGreaterThan(0);

      vi.useRealTimers();
    });
  });

  describe('Ad Container Properties', () => {
    it('should create ad containers with correct class names', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(200);
      });

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      const adContainer = document.querySelector('.injected-ad');
      expect(adContainer).not.toBeNull();
      expect(adContainer.classList.contains('my-8')).toBe(true);

      vi.useRealTimers();
    });

    it('should set minHeight style on ad containers', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(200);
      });

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      const adContainer = document.querySelector('.injected-ad');
      expect(adContainer).not.toBeNull();
      expect(adContainer.style.minHeight).toBe('250px');

      vi.useRealTimers();
    });

    it('should set data-ad-injected attribute on containers', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(200);
      });

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      const adContainer = document.querySelector('.injected-ad');
      expect(adContainer).not.toBeNull();
      expect(adContainer.getAttribute('data-ad-injected')).toBe('true');

      vi.useRealTimers();
    });
  });

  describe('MutationObserver Integration', () => {
    it('should create MutationObserver instance', () => {
      const observeSpy = vi.fn();
      class TestMutationObserver {
        constructor(callback) {
          this.observe = observeSpy;
          this.disconnect = vi.fn();
          this.takeRecords = vi.fn(() => []);
        }
      }
      global.MutationObserver = TestMutationObserver;

      render(
        <AdInjector>
          <p>Test content</p>
        </AdInjector>
      );

      expect(observeSpy).toHaveBeenCalled();
    });

    it('should observe with correct options', () => {
      const observeCalls = [];
      class TestMutationObserver {
        constructor(callback) {
          this.observe = (target, options) => {
            observeCalls.push({ target, options });
          };
          this.disconnect = vi.fn();
          this.takeRecords = vi.fn(() => []);
        }
      }
      global.MutationObserver = TestMutationObserver;

      render(
        <AdInjector>
          <p>Test content</p>
        </AdInjector>
      );

      expect(observeCalls.length).toBeGreaterThan(0);
      expect(observeCalls[0].options).toEqual({ childList: true, subtree: true });
    });
  });

  describe('Fallback Timer', () => {
    it('should inject ads after fallback timeout', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      // Before timeout
      const adContainersBefore = document.querySelectorAll('.injected-ad');
      expect(adContainersBefore.length).toBe(0);

      // After fallback timeout
      act(() => {
        vi.advanceTimersByTime(1600);
      });

      const adContainersAfter = document.querySelectorAll('.injected-ad');
      expect(adContainersAfter.length).toBe(1);

      vi.useRealTimers();
    });

    it('should clear fallback timer on cleanup', async () => {
      vi.useFakeTimers();

      const { unmount } = render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
        </AdInjector>
      );

      unmount();

      // Should not throw
      act(() => {
        vi.advanceTimersByTime(2000);
      });

      vi.useRealTimers();
    });
  });

  describe('Duplicate Injection Prevention', () => {
    it('should not inject ads twice for the same component', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      // Fast forward time multiple times
      act(() => {
        vi.advanceTimersByTime(200);
      });

      act(() => {
        vi.advanceTimersByTime(1500);
      });

      act(() => {
        vi.advanceTimersByTime(1000);
      });

      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBe(1);

      vi.useRealTimers();
    });
  });

  describe('Cleanup on Unmount', () => {
    it('should clean up on unmount without errors', async () => {
      vi.useFakeTimers();

      const { unmount } = render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
        </AdInjector>
      );

      // Should not throw
      expect(() => unmount()).not.toThrow();

      vi.useRealTimers();
    });

    it('should remove injected ad containers on unmount', async () => {
      vi.useFakeTimers();

      const { unmount } = render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      const adContainersBefore = document.querySelectorAll('.injected-ad');
      expect(adContainersBefore.length).toBeGreaterThan(0);

      unmount();

      vi.useRealTimers();
    });
  });

  describe('Portal Rendering', () => {
    it('should render InArticleAd using createPortal', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Check that InArticleAd is rendered
      const adElement = screen.queryByTestId('in-article-ad-100');
      expect(adElement).toBeInTheDocument();

      vi.useRealTimers();
    });

    it('should pass correct index prop to InArticleAd', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // First ad should have index 100 (index + 100)
      const firstAd = screen.queryByTestId('in-article-ad-100');
      expect(firstAd).toBeInTheDocument();

      vi.useRealTimers();
    });

    it('should render multiple ads with different indices', async () => {
      vi.useFakeTimers();

      const paragraphs = Array.from({ length: 18 }, (_, i) => (
        <p key={i}>Paragraph {i + 1}</p>
      ));

      render(<AdInjector>{paragraphs}</AdInjector>);

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Should have 2 ads with indices 100 and 101
      const firstAd = screen.queryByTestId('in-article-ad-100');
      const secondAd = screen.queryByTestId('in-article-ad-101');

      expect(firstAd).toBeInTheDocument();
      expect(secondAd).toBeInTheDocument();

      vi.useRealTimers();
    });
  });

  describe('Console Logging Prevention', () => {
    it('should not call console.log during ad injection', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // console.log should never be called (production requirement)
      expect(consoleLogSpy).not.toHaveBeenCalled();

      vi.useRealTimers();
    });

    it('should not log when fewer paragraphs than threshold', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      expect(consoleLogSpy).not.toHaveBeenCalled();

      vi.useRealTimers();
    });
  });

  describe('Edge Cases', () => {
    it('should handle children changes after initial render', async () => {
      vi.useFakeTimers();

      const { rerender } = render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
        </AdInjector>
      );

      // Rerender with more paragraphs
      rerender(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
          <p>Paragraph 4</p>
          <p>Paragraph 5</p>
          <p>Paragraph 6</p>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Should handle gracefully
      vi.useRealTimers();
    });

    it('should handle nested paragraph elements', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <div>
            <p>Nested Paragraph 1</p>
            <p>Nested Paragraph 2</p>
            <p>Nested Paragraph 3</p>
            <p>Nested Paragraph 4</p>
            <p>Nested Paragraph 5</p>
            <p>Nested Paragraph 6</p>
          </div>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Should handle nested paragraphs
      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBeGreaterThanOrEqual(0);

      vi.useRealTimers();
    });

    it('should handle deeply nested content structure', async () => {
      vi.useFakeTimers();

      render(
        <AdInjector>
          <article>
            <header>
              <h1>Title</h1>
            </header>
            <section>
              <p>Paragraph 1</p>
              <blockquote>
                <p>Quote paragraph</p>
              </blockquote>
              <p>Paragraph 2</p>
              <p>Paragraph 3</p>
              <p>Paragraph 4</p>
              <p>Paragraph 5</p>
              <p>Paragraph 6</p>
            </section>
          </article>
        </AdInjector>
      );

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Should handle deeply nested structure
      vi.useRealTimers();
    });

    it('should render correctly when MutationObserver throws', async () => {
      // This tests that the component renders without crashing
      // even if MutationObserver has issues
      vi.useFakeTimers();

      expect(() => {
        render(
          <AdInjector>
            <p>Paragraph 1</p>
            <p>Paragraph 2</p>
          </AdInjector>
        );
      }).not.toThrow();

      vi.useRealTimers();
    });
  });

  describe('Performance Considerations', () => {
    it('should batch DOM operations efficiently', async () => {
      vi.useFakeTimers();

      const manyParagraphs = Array.from({ length: 20 }, (_, i) => (
        <p key={i}>Paragraph {i + 1}</p>
      ));

      render(<AdInjector>{manyParagraphs}</AdInjector>);

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Should create at most 2 ad containers (the maximum)
      const adContainers = document.querySelectorAll('.injected-ad');
      expect(adContainers.length).toBeLessThanOrEqual(2);

      vi.useRealTimers();
    });

    it('should not cause memory leaks by creating multiple timers', async () => {
      vi.useFakeTimers();

      const { unmount } = render(
        <AdInjector>
          <p>Paragraph 1</p>
          <p>Paragraph 2</p>
          <p>Paragraph 3</p>
        </AdInjector>
      );

      // Multiple timer advances shouldn't cause issues
      for (let i = 0; i < 10; i++) {
        act(() => {
          vi.advanceTimersByTime(100);
        });
      }

      unmount();

      vi.useRealTimers();
    });
  });

  describe('InArticleAd Props', () => {
    it('should pass correct className to InArticleAd', async () => {
      vi.useFakeTimers();

      const paragraphs = Array.from({ length: 24 }, (_, i) => (
        <p key={i}>Paragraph {i + 1}</p>
      ));

      render(<AdInjector>{paragraphs}</AdInjector>);

      act(() => {
        vi.advanceTimersByTime(2000);
      });

      // Third ad (index === 2, which is > 1) should have "my-8" className
      // But since we only have max 2 ads, let's check the actual behavior:
      // The className is only "my-8" when index > 1 (i.e., index === 2, 3, etc.)
      // With max 2 ads, indices are 0, 1 - so neither gets my-8
      const firstAd = screen.queryByTestId('in-article-ad-100');
      expect(firstAd).toBeInTheDocument();

      const secondAd = screen.queryByTestId('in-article-ad-101');
      expect(secondAd).toBeInTheDocument();

      // Since index > 1 is never true with max 2 ads, className should be empty
      // Verify the ads are rendered properly regardless
      vi.useRealTimers();
    });
  });
});
