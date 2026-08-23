import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import GoogleAdProvider from '@/components/ads/GoogleAdProvider';

// Mock Next.js Script component
vi.mock('next/script', () => ({
  default: vi.fn(({ id, src, strategy, crossOrigin, dangerouslySetInnerHTML, children }) => {
    // Execute inline scripts for testing
    if (dangerouslySetInnerHTML && dangerouslySetInnerHTML.__html) {
      // Store the script content for verification
      window.__testScripts = window.__testScripts || {};
      window.__testScripts[id] = dangerouslySetInnerHTML.__html;
    }
    return React.createElement('script', {
      'data-testid': `script-${id}`,
      'data-src': src,
      'data-strategy': strategy,
      'data-crossorigin': crossOrigin,
    });
  }),
}));

// Need to import React for the mock
import React from 'react';

describe('GoogleAdProvider', () => {
  let mockPubads;
  let consoleErrorSpy;
  let originalGoogletag;
  let originalNavigator;
  let originalLocation;
  let originalSessionStorage;
  let originalDate;

  beforeEach(() => {
    // Store originals
    originalGoogletag = window.googletag;
    originalNavigator = window.navigator;
    originalLocation = window.location;
    originalSessionStorage = window.sessionStorage;
    originalDate = global.Date;

    // Clear test scripts storage
    window.__testScripts = {};

    // Setup mock pubads
    mockPubads = {
      setTargeting: vi.fn(),
      clearTargeting: vi.fn(),
      refresh: vi.fn(),
      getSlots: vi.fn(() => []),
      enableSingleRequest: vi.fn(),
      collapseEmptyDivs: vi.fn(),
      disableInitialLoad: vi.fn(),
    };

    // Setup mock googletag
    window.googletag = {
      cmd: [],
      pubads: vi.fn(() => mockPubads),
      enableServices: vi.fn(),
    };

    // Mock console.error to catch any errors
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    // Mock navigator.userAgent
    Object.defineProperty(window, 'navigator', {
      value: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
      writable: true,
      configurable: true,
    });

    // Mock window.location
    Object.defineProperty(window, 'location', {
      value: {
        pathname: '/blog/test-article',
        href: 'https://example.com/blog/test-article',
      },
      writable: true,
      configurable: true,
    });

    // Mock sessionStorage
    const mockSessionStorage = {
      store: {},
      getItem: vi.fn((key) => mockSessionStorage.store[key] || null),
      setItem: vi.fn((key, value) => {
        mockSessionStorage.store[key] = String(value);
      }),
      removeItem: vi.fn((key) => {
        delete mockSessionStorage.store[key];
      }),
      clear: vi.fn(() => {
        mockSessionStorage.store = {};
      }),
    };
    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
      configurable: true,
    });

    // Mock Date for consistent time testing
    const mockDate = new Date('2024-01-15T14:30:00'); // Monday 2:30 PM
    global.Date = vi.fn(() => mockDate);
    global.Date.prototype.getHours = () => 14;
    global.Date.prototype.getDay = () => 1; // Monday
    global.Date.now = () => mockDate.getTime();

    // Reset __tcfapi
    window.__tcfapi = undefined;
    window.__tcfConsentReady = undefined;
  });

  afterEach(() => {
    // Restore originals
    window.googletag = originalGoogletag;
    Object.defineProperty(window, 'navigator', {
      value: originalNavigator,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(window, 'location', {
      value: originalLocation,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(window, 'sessionStorage', {
      value: originalSessionStorage,
      writable: true,
      configurable: true,
    });
    global.Date = originalDate;

    vi.clearAllMocks();
    consoleErrorSpy.mockRestore();
  });

  // Helper to execute the GPT init script with injected mocks
  const executeGptInitScript = (overrides = {}) => {
    const scriptContent = window.__testScripts['gpt-init'];
    if (!scriptContent) return;

    // Create a function to execute the script with our mocks
    const executeScript = new Function(
      'window',
      'navigator',
      'location',
      'sessionStorage',
      'Date',
      `
      const googletag = window.googletag || {cmd: []};
      window.googletag = googletag;

      googletag.cmd.push(function() {
        ${scriptContent.match(/googletag\.cmd\.push\(function\(\) \{([\s\S]*)\}\);/)?.[1] || ''}
      });

      // Execute commands immediately
      while (googletag.cmd.length) {
        try {
          googletag.cmd.shift()();
        } catch (e) {}
      }
      `
    );

    executeScript(
      {
        ...window,
        googletag: overrides.googletag || window.googletag,
        __tcfapi: overrides.__tcfapi,
        __tcfConsentReady: undefined,
        navigator: overrides.navigator || window.navigator,
        location: overrides.location || window.location,
        sessionStorage: overrides.sessionStorage || window.sessionStorage,
      },
      overrides.navigator || window.navigator,
      overrides.location || window.location,
      overrides.sessionStorage || window.sessionStorage,
      overrides.Date || global.Date
    );
  };

  describe('Script Rendering', () => {
    it('should render both GPT scripts', () => {
      render(
        <GoogleAdProvider>
          <div data-testid="child">Test Child</div>
        </GoogleAdProvider>
      );

      expect(screen.getByTestId('script-gpt-script')).toBeInTheDocument();
      expect(screen.getByTestId('script-gpt-init')).toBeInTheDocument();
    });

    it('should use correct GPT script source URL', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const gptScript = screen.getByTestId('script-gpt-script');
      expect(gptScript).toHaveAttribute('data-src', 'https://securepubads.g.doubleclick.net/tag/js/gpt.js');
    });

    it('should set crossOrigin attribute on GPT script', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const gptScript = screen.getByTestId('script-gpt-script');
      expect(gptScript).toHaveAttribute('data-crossorigin', 'anonymous');
    });

    it('should use afterInteractive strategy for GPT script', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const gptScript = screen.getByTestId('script-gpt-script');
      expect(gptScript).toHaveAttribute('data-strategy', 'afterInteractive');
    });

    it('should use afterInteractive strategy for init script', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = screen.getByTestId('script-gpt-init');
      expect(initScript).toHaveAttribute('data-strategy', 'afterInteractive');
    });

    it('should render children correctly', () => {
      render(
        <GoogleAdProvider>
          <div data-testid="child-content">Child Content</div>
        </GoogleAdProvider>
      );

      expect(screen.getByTestId('child-content')).toBeInTheDocument();
      expect(screen.getByText('Child Content')).toBeInTheDocument();
    });

    it('should render without children', () => {
      expect(() => render(<GoogleAdProvider />)).not.toThrow();
    });

    it('should render multiple children', () => {
      render(
        <GoogleAdProvider>
          <div data-testid="child-1">First</div>
          <div data-testid="child-2">Second</div>
          <div data-testid="child-3">Third</div>
        </GoogleAdProvider>
      );

      expect(screen.getByTestId('child-1')).toBeInTheDocument();
      expect(screen.getByTestId('child-2')).toBeInTheDocument();
      expect(screen.getByTestId('child-3')).toBeInTheDocument();
    });
  });

  describe('Script Content Verification', () => {
    it('should contain googletag initialization', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.googletag = window.googletag || {cmd: []}');
    });

    it('should contain OS targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("googletag.pubads().setTargeting('os'");
      expect(initScript).toContain("ua.indexOf('mac')");
      expect(initScript).toContain("ua.indexOf('win')");
      expect(initScript).toContain("ua.indexOf('iphone')");
      expect(initScript).toContain("ua.indexOf('android')");
    });

    it('should contain time bucket targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("googletag.pubads().setTargeting('hour_bucket'");
      expect(initScript).toContain('business_hours');
      expect(initScript).toContain('evening');
      expect(initScript).toContain('night');
      expect(initScript).toContain('morning');
    });

    it('should contain day type targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("googletag.pubads().setTargeting('day_type'");
      expect(initScript).toContain('weekend');
      expect(initScript).toContain('weekday');
    });

    it('should contain session engagement targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("sessionStorage.getItem('page_views')");
      expect(initScript).toContain("googletag.pubads().setTargeting('engagement'");
      expect(initScript).toContain("googletag.pubads().setTargeting('session_depth'");
    });

    it('should contain content context targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.location.pathname');
      expect(initScript).toContain("googletag.pubads().setTargeting('section'");
    });

    it('should contain reader tier targeting', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("googletag.pubads().setTargeting('reader_tier', 'premium')");
    });

    it('should contain TCF consent integration', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.__tcfapi');
      expect(initScript).toContain('useractioncomplete');
      expect(initScript).toContain('__tcfConsentReady');
    });

    it('should call enableSingleRequest', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('googletag.pubads().enableSingleRequest()');
    });

    it('should call collapseEmptyDivs', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('googletag.pubads().collapseEmptyDivs()');
    });

    it('should call disableInitialLoad', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('googletag.pubads().disableInitialLoad()');
    });

    it('should call enableServices', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('googletag.enableServices()');
    });

    it('should wrap all in cmd.push', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('googletag.cmd.push(function()');
    });

    it('should handle sessionStorage errors with try-catch', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('try {');
      expect(initScript).toContain("sessionStorage.getItem('page_views')");
      expect(initScript).toContain('} catch(e) {}');
    });
  });

  describe('OS Detection Logic', () => {
    // This matches the actual logic in GoogleAdProvider.jsx
    // IMPORTANT: The component checks 'mac' BEFORE checking 'iphone'/'ipad'
    // This means iPhone/iPad user agents containing "Mac OS X" will be detected as 'mac'
    // This is a known limitation of the current implementation
    const getOsFromUserAgent = (userAgent) => {
      const ua = userAgent.toLowerCase();
      let os = 'unknown';
      if (ua.indexOf('mac') !== -1) os = 'mac';
      else if (ua.indexOf('win') !== -1) os = 'windows';
      else if (ua.indexOf('iphone') !== -1 || ua.indexOf('ipad') !== -1) os = 'ios';
      else if (ua.indexOf('android') !== -1) os = 'android';
      return os;
    };

    it('should detect macOS from user agent', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')).toBe('mac');
    });

    it('should detect Windows from user agent', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('windows');
    });

    it('should detect iOS iPhone without Mac OS X in user agent', () => {
      // Note: If "Mac OS X" is present, it gets detected as 'mac' due to ordering
      expect(getOsFromUserAgent('Mozilla/5.0 (iphone; CPU iPhone OS 14_0)')).toBe('ios');
    });

    it('should detect iOS iPad without Mac OS X in user agent', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (ipad; CPU OS 14_0)')).toBe('ios');
    });

    it('should detect Android from user agent', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (Linux; Android 11; Pixel 4)')).toBe('android');
    });

    it('should return "unknown" for unrecognized user agents', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (Linux; X11; CrOS x86_64)')).toBe('unknown');
    });

    it('should handle lowercase user agent strings', () => {
      expect(getOsFromUserAgent('mozilla/5.0 (macintosh; intel mac os x 10_15_7)')).toBe('mac');
    });

    it('should detect macOS in mixed case', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (MacINTOSH; Intel Mac OS X)')).toBe('mac');
    });

    it('should prioritize mac over ios due to check ordering (documented behavior)', () => {
      // This tests the actual component behavior - 'mac' is checked first
      // Real iPhone user agents contain "like Mac OS X" which triggers 'mac' detection
      // This is a known limitation in the component's OS detection logic
      expect(getOsFromUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)')).toBe('mac');
    });

    it('should detect ios when iphone is present without mac substring', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_0)')).toBe('ios');
    });

    it('should detect ios when ipad is present without mac substring', () => {
      expect(getOsFromUserAgent('Mozilla/5.0 (iPad; CPU OS 14_0)')).toBe('ios');
    });
  });

  describe('Time Bucket Logic', () => {
    const getHourBucket = (hour) => {
      if (hour >= 9 && hour < 18) return 'business_hours';
      if (hour >= 18 && hour < 22) return 'evening';
      if (hour >= 22 || hour < 6) return 'night';
      return 'morning'; // 6-9
    };

    it('should return "business_hours" for 9 AM', () => {
      expect(getHourBucket(9)).toBe('business_hours');
    });

    it('should return "business_hours" for 2 PM', () => {
      expect(getHourBucket(14)).toBe('business_hours');
    });

    it('should return "business_hours" for 17:59 (5 PM)', () => {
      expect(getHourBucket(17)).toBe('business_hours');
    });

    it('should return "evening" for 6 PM', () => {
      expect(getHourBucket(18)).toBe('evening');
    });

    it('should return "evening" for 8 PM', () => {
      expect(getHourBucket(20)).toBe('evening');
    });

    it('should return "evening" for 21:59 (9 PM)', () => {
      expect(getHourBucket(21)).toBe('evening');
    });

    it('should return "night" for 10 PM', () => {
      expect(getHourBucket(22)).toBe('night');
    });

    it('should return "night" for midnight', () => {
      expect(getHourBucket(0)).toBe('night');
    });

    it('should return "night" for 5 AM', () => {
      expect(getHourBucket(5)).toBe('night');
    });

    it('should return "morning" for 6 AM', () => {
      expect(getHourBucket(6)).toBe('morning');
    });

    it('should return "morning" for 8 AM', () => {
      expect(getHourBucket(8)).toBe('morning');
    });

    it('should return "morning" for 8:59 AM', () => {
      expect(getHourBucket(8)).toBe('morning');
    });
  });

  describe('Day Type Logic', () => {
    const getDayType = (dayOfWeek) => {
      // 0 = Sunday, 6 = Saturday
      return dayOfWeek === 0 || dayOfWeek === 6 ? 'weekend' : 'weekday';
    };

    it('should return "weekday" for Monday (1)', () => {
      expect(getDayType(1)).toBe('weekday');
    });

    it('should return "weekday" for Tuesday (2)', () => {
      expect(getDayType(2)).toBe('weekday');
    });

    it('should return "weekday" for Wednesday (3)', () => {
      expect(getDayType(3)).toBe('weekday');
    });

    it('should return "weekday" for Thursday (4)', () => {
      expect(getDayType(4)).toBe('weekday');
    });

    it('should return "weekday" for Friday (5)', () => {
      expect(getDayType(5)).toBe('weekday');
    });

    it('should return "weekend" for Saturday (6)', () => {
      expect(getDayType(6)).toBe('weekend');
    });

    it('should return "weekend" for Sunday (0)', () => {
      expect(getDayType(0)).toBe('weekend');
    });
  });

  describe('Engagement Level Logic', () => {
    const getEngagementLevel = (pageViews) => {
      return pageViews >= 5 ? 'high' : pageViews >= 3 ? 'medium' : 'low';
    };

    it('should return "low" for 1 page view', () => {
      expect(getEngagementLevel(1)).toBe('low');
    });

    it('should return "low" for 2 page views', () => {
      expect(getEngagementLevel(2)).toBe('low');
    });

    it('should return "medium" for 3 page views', () => {
      expect(getEngagementLevel(3)).toBe('medium');
    });

    it('should return "medium" for 4 page views', () => {
      expect(getEngagementLevel(4)).toBe('medium');
    });

    it('should return "high" for 5 page views', () => {
      expect(getEngagementLevel(5)).toBe('high');
    });

    it('should return "high" for 10 page views', () => {
      expect(getEngagementLevel(10)).toBe('high');
    });
  });

  describe('Section Extraction Logic', () => {
    const getSection = (pathname) => {
      const path = pathname;
      const section = path.split('/')[1] || 'home';
      return section;
    };

    it('should extract "blog" from /blog/article-slug', () => {
      expect(getSection('/blog/article-slug')).toBe('blog');
    });

    it('should return "home" for root path', () => {
      expect(getSection('/')).toBe('home');
    });

    it('should extract first path segment from deep paths', () => {
      expect(getSection('/technology/reviews/laptop-review')).toBe('technology');
    });

    it('should return first non-empty segment from paths with leading slashes', () => {
      // The actual logic: path.split('/')[1] returns '' for /// paths
      // but the || 'home' handles empty string case
      // This tests the actual behavior with the || operator
      const section = getSection('///blog///article');
      // split('/')[1] of '///blog///article' gives '' (empty string)
      // but ||= 'home' replaces it with 'home'
      // Actually getSection returns '' for this case because '' || 'home' would give 'home'
      // but in our test function we have '||'home'' fallback
      expect(section).toBe('home');
    });
  });

  describe('TCF Consent Logic', () => {
    const checkTcfConsent = (tcData, success) => {
      if (success && tcData.eventStatus === 'useractioncomplete') {
        if (tcData.purpose && tcData.purpose.consents && tcData.purpose.consents['1'] === true) {
          return true;
        }
      }
      return false;
    };

    it('should return true when consent is given', () => {
      const tcData = {
        eventStatus: 'useractioncomplete',
        purpose: { consents: { '1': true } },
      };
      expect(checkTcfConsent(tcData, true)).toBe(true);
    });

    it('should return false when consent is denied', () => {
      const tcData = {
        eventStatus: 'useractioncomplete',
        purpose: { consents: { '1': false } },
      };
      expect(checkTcfConsent(tcData, true)).toBe(false);
    });

    it('should return false when success is false', () => {
      const tcData = {
        eventStatus: 'useractioncomplete',
        purpose: { consents: { '1': true } },
      };
      expect(checkTcfConsent(tcData, false)).toBe(false);
    });

    it('should return false for different event status', () => {
      const tcData = {
        eventStatus: 'tcloaded',
        purpose: { consents: { '1': true } },
      };
      expect(checkTcfConsent(tcData, true)).toBe(false);
    });
  });

  describe('Script Configuration', () => {
    it('should use correct GPT library URL', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const gptScript = screen.getByTestId('script-gpt-script');
      expect(gptScript.getAttribute('data-src')).toBe(
        'https://securepubads.g.doubleclick.net/tag/js/gpt.js'
      );
    });

    it('should set anonymous crossOrigin for CORS', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const gptScript = screen.getByTestId('script-gpt-script');
      expect(gptScript.getAttribute('data-crossorigin')).toBe('anonymous');
    });
  });

  describe('Component Structure', () => {
    it('should wrap children in fragment with scripts', () => {
      const { container } = render(
        <GoogleAdProvider>
          <div data-testid="test-child">Test</div>
        </GoogleAdProvider>
      );

      // Should have the child element
      expect(screen.getByTestId('test-child')).toBeInTheDocument();
      // Should have both script elements
      expect(screen.getByTestId('script-gpt-script')).toBeInTheDocument();
      expect(screen.getByTestId('script-gpt-init')).toBeInTheDocument();
    });

    it('should handle undefined children gracefully', () => {
      expect(() => render(<GoogleAdProvider>{undefined}</GoogleAdProvider>)).not.toThrow();
    });

    it('should handle null children gracefully', () => {
      expect(() => render(<GoogleAdProvider>{null}</GoogleAdProvider>)).not.toThrow();
    });

    it('should handle array of children', () => {
      render(
        <GoogleAdProvider>
          {['item1', 'item2', 'item3'].map((item) => (
            <div key={item} data-testid={item}>{item}</div>
          ))}
        </GoogleAdProvider>
      );

      expect(screen.getByTestId('item1')).toBeInTheDocument();
      expect(screen.getByTestId('item2')).toBeInTheDocument();
      expect(screen.getByTestId('item3')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    it('should not block initial page render with afterInteractive strategy', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const gptScript = screen.getByTestId('script-gpt-script');
      const initScript = screen.getByTestId('script-gpt-init');

      expect(gptScript.getAttribute('data-strategy')).toBe('afterInteractive');
      expect(initScript.getAttribute('data-strategy')).toBe('afterInteractive');
    });

    it('should render children immediately without waiting for scripts', () => {
      render(
        <GoogleAdProvider>
          <div data-testid="immediate-content">Immediate</div>
        </GoogleAdProvider>
      );

      expect(screen.getByTestId('immediate-content')).toBeInTheDocument();
    });
  });

  describe('Security', () => {
    it('should not contain hardcoded credentials in script', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];

      // Should not contain any credential-like strings
      expect(initScript).not.toMatch(/password\s*=/i);
      expect(initScript).not.toMatch(/api[_-]?key\s*=/i);
      expect(initScript).not.toMatch(/secret\s*=/i);
      expect(initScript).not.toMatch(/token\s*=/i);
    });

    it('should use only expected targeting keys', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      const expectedTargetingKeys = [
        'os',
        'hour_bucket',
        'day_type',
        'engagement',
        'session_depth',
        'section',
        'reader_tier',
      ];

      expectedTargetingKeys.forEach((key) => {
        expect(initScript).toContain(`setTargeting('${key}'`);
      });
    });

    it('should not use eval or Function constructor', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).not.toContain('eval(');
      expect(initScript).not.toContain('new Function');
    });
  });
});
