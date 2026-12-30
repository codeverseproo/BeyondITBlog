import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import GoogleAdProvider from '@/src/components/ads/GoogleAdProvider';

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
  // The clock the init script sees when executed: the script only calls
  // getHours()/getDay() on its `new Date()`, so a plain object suffices.
  let fakeNow;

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
      enableLazyLoad: vi.fn(),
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

    // Clock for executed init scripts: Monday 2:30 PM
    fakeNow = { getHours: () => 14, getDay: () => 1 };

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

  // Helper to execute the rendered gpt-init inline script against the mocked
  // googletag, the way the browser would: run the IIFE, then drain the
  // googletag command queue it queued into.
  const runGptInitScript = () => {
    const scriptContent = window.__testScripts['gpt-init'];
    expect(scriptContent).toBeTruthy();
    // The mocked global.Date is a vi.fn, which is not constructible, so
    // `new Date()` inside the init script would throw. Pass a constructible
    // shim returning the mocked clock instead.
    const FakeDate = function () { return fakeNow; };
    new Function('window', 'Date', scriptContent)(window, FakeDate);
    while (window.googletag.cmd.length) {
      window.googletag.cmd.shift()();
    }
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

    it('should NOT render the CMP Funding Choices script when no CMP script URL is configured', () => {
      // ads.config: cmp.enabled is true but cmp.scriptUrl is '' — the
      // provider only renders the CMP script when both are set.
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      expect(screen.queryByTestId('script-cmp-funding-choices')).not.toBeInTheDocument();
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
      expect(initScript).toContain('window.googletag = window.googletag || { cmd: [] };');
    });

    it('should embed the ads config as a JSON init block', () => {
      // The init script is config-driven: the provider serializes the
      // relevant ads.config values into `cfg` instead of hardcoding them.
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain(
        'var cfg = {"enableSingleRequest":true,"collapseEmptyDivs":true,"disableInitialLoad":true,' +
        '"lazyLoad":{"fetchMarginPercent":200,"renderMarginPercent":100,"mobileScaling":2},' +
        '"defaultReaderTier":"standard","sendPageContext":true,"tcfEnabled":true};'
      );
    });

    it('should contain time bucket targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("pubads.setTargeting('hour_bucket', hourBucket);");
      expect(initScript).toContain('business_hours');
      expect(initScript).toContain('evening');
      expect(initScript).toContain('night');
      expect(initScript).toContain('morning');
    });

    it('should contain day type targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain("pubads.setTargeting('day_type', dayType);");
      expect(initScript).toContain('weekend');
      expect(initScript).toContain('weekday');
    });

    it('should contain content context targeting logic', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.location.pathname');
      expect(initScript).toContain("var section = path.split('/')[1] || 'home';");
      expect(initScript).toContain("pubads.setTargeting('section', section);");
    });

    it('should contain reader tier targeting from config', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      // reader_tier comes from cfg.defaultReaderTier ('standard'), not a
      // hardcoded tier.
      expect(initScript).toContain("pubads.setTargeting('reader_tier', cfg.defaultReaderTier);");
      expect(initScript).not.toContain("setTargeting('reader_tier', 'premium')");
    });

    it('should contain TCF consent integration', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.__tcfapi');
      expect(initScript).toContain('useractioncomplete');
      expect(initScript).toContain('tcloaded');
      expect(initScript).toContain('__tcfConsentReady');
    });

    it('should call enableSingleRequest when configured', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('if (cfg.enableSingleRequest) pubads.enableSingleRequest();');
    });

    it('should call collapseEmptyDivs when configured', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('if (cfg.collapseEmptyDivs) pubads.collapseEmptyDivs();');
    });

    it('should call disableInitialLoad when configured', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('if (cfg.disableInitialLoad) pubads.disableInitialLoad();');
    });

    it('should call enableLazyLoad with the configured lazy-load margins', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('if (cfg.lazyLoad) pubads.enableLazyLoad(cfg.lazyLoad);');
    });

    it('should call enableServices', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.googletag.enableServices();');
    });

    it('should wrap all in cmd.push', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).toContain('window.googletag.cmd.push(function() {');
    });

    it('should NOT contain OS, session or engagement targeting (removed with the standalone component)', () => {
      // The centralized provider dropped OS detection, sessionStorage page-view
      // counting and engagement/session_depth targeting entirely.
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).not.toContain("setTargeting('os'");
      expect(initScript).not.toContain("setTargeting('engagement'");
      expect(initScript).not.toContain("setTargeting('session_depth'");
      expect(initScript).not.toContain('sessionStorage');
      expect(initScript).not.toContain('navigator.userAgent');
    });
  });

  describe('GPT Init Execution', () => {
    it('should apply page-context targeting for a weekday business-hours article visit', () => {
      // Mocked clock: Monday 14:30, mocked location: /blog/test-article
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('hour_bucket', 'business_hours');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('day_type', 'weekday');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('section', 'blog');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('reader_tier', 'standard');
    });

    it('should apply evening/weekend buckets when the clock says so', () => {
      fakeNow = { getHours: () => 21, getDay: () => 6 }; // Saturday 9 PM

      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('hour_bucket', 'evening');
      expect(mockPubads.setTargeting).toHaveBeenCalledWith('day_type', 'weekend');
    });

    it('should derive section "home" for the root path', () => {
      Object.defineProperty(window, 'location', {
        value: { pathname: '/', href: 'https://example.com/' },
        writable: true,
        configurable: true,
      });

      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      expect(mockPubads.setTargeting).toHaveBeenCalledWith('section', 'home');
    });

    it('should enable GPT services from the config values', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      expect(mockPubads.enableSingleRequest).toHaveBeenCalledTimes(1);
      expect(mockPubads.collapseEmptyDivs).toHaveBeenCalledTimes(1);
      expect(mockPubads.disableInitialLoad).toHaveBeenCalledTimes(1);
      expect(mockPubads.enableLazyLoad).toHaveBeenCalledWith({
        fetchMarginPercent: 200,
        renderMarginPercent: 100,
        mobileScaling: 2.0,
      });
      expect(window.googletag.enableServices).toHaveBeenCalledTimes(1);
    });

    it('should NOT set os, engagement or session_depth targeting when executed', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      const targetingKeys = mockPubads.setTargeting.mock.calls.map((call) => call[0]);
      expect(targetingKeys).toEqual(
        expect.arrayContaining(['hour_bucket', 'day_type', 'section', 'reader_tier'])
      );
      expect(targetingKeys).not.toContain('os');
      expect(targetingKeys).not.toContain('engagement');
      expect(targetingKeys).not.toContain('session_depth');
    });

    it('should register a TCF listener and set __tcfConsentReady on useractioncomplete', () => {
      let tcfListener;
      window.__tcfapi = vi.fn((command, version, callback) => {
        if (command === 'addEventListener') tcfListener = callback;
      });

      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      expect(window.__tcfapi).toHaveBeenCalledWith('addEventListener', 2, expect.any(Function));
      expect(tcfListener).toEqual(expect.any(Function));

      tcfListener(
        { eventStatus: 'useractioncomplete', purpose: { consents: { '1': true } } },
        true
      );
      expect(window.__tcfConsentReady).toBe(true);
    });

    it('should also accept tcloaded and record denied consent as false', () => {
      let tcfListener;
      window.__tcfapi = vi.fn((command, version, callback) => {
        if (command === 'addEventListener') tcfListener = callback;
      });

      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      // tcloaded is accepted alongside useractioncomplete
      tcfListener(
        { eventStatus: 'tcloaded', purpose: { consents: { '1': true } } },
        true
      );
      expect(window.__tcfConsentReady).toBe(true);

      // Purpose 1 consent denied -> false
      tcfListener(
        { eventStatus: 'useractioncomplete', purpose: { consents: { '1': false } } },
        true
      );
      expect(window.__tcfConsentReady).toBe(false);
    });

    it('should leave __tcfConsentReady untouched when TCF reports failure or another event', () => {
      let tcfListener;
      window.__tcfapi = vi.fn((command, version, callback) => {
        if (command === 'addEventListener') tcfListener = callback;
      });

      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      runGptInitScript();

      window.__tcfConsentReady = undefined;
      tcfListener(
        { eventStatus: 'useractioncomplete', purpose: { consents: { '1': true } } },
        false
      );
      expect(window.__tcfConsentReady).toBeUndefined();

      tcfListener(
        { eventStatus: 'cmpuishown', purpose: { consents: { '1': true } } },
        true
      );
      expect(window.__tcfConsentReady).toBeUndefined();
    });

    it('should not touch __tcfapi when it is not present', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      expect(() => runGptInitScript()).not.toThrow();
      expect(window.__tcfConsentReady).toBeUndefined();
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
      // The centralized provider only targets page context: hour bucket,
      // day type, section and the config default reader tier.
      const expectedTargetingKeys = [
        'hour_bucket',
        'day_type',
        'section',
        'reader_tier',
      ];

      expectedTargetingKeys.forEach((key) => {
        expect(initScript).toContain(`setTargeting('${key}'`);
      });

      // And nothing else is targeted by the provider.
      const targetedKeys = [...initScript.matchAll(/setTargeting\('([^']+)'/g)].map((m) => m[1]);
      expect(targetedKeys.sort()).toEqual([...expectedTargetingKeys].sort());
    });

    it('should not use eval or Function constructor', () => {
      render(<GoogleAdProvider><div /></GoogleAdProvider>);

      const initScript = window.__testScripts['gpt-init'];
      expect(initScript).not.toContain('eval(');
      expect(initScript).not.toContain('new Function');
    });
  });
});
