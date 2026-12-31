import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock environment variables
vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://beyondit.blog');
vi.stubEnv('DATABASE_URL', 'postgresql://test:test@localhost:5432/test');
vi.stubEnv('PAYLOAD_SECRET', 'test-secret-key-32-characters');

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver — as a constructible class, because
// production code does `new IntersectionObserver(...)`. The previous
// mock was a plain vi.fn() factory, which throws "is not a constructor"
// under `new` and broke every ad-component test that mounts a slot.
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock fetch
global.fetch = vi.fn();

// Mock googletag for ad tests
global.googletag = {
  cmd: [],
  pubads: vi.fn(() => ({
    setTargeting: vi.fn(),
    clearTargeting: vi.fn(),
    refresh: vi.fn(),
    getSlots: vi.fn(() => []),
  })),
};

// Suppress unhandled promise rejections in tests using fake timers
// These occur when testing timeout/retry scenarios where promises
// are deliberately left pending
process.on('unhandledRejection', () => {});

// Clean up after each test
afterEach(() => {
  vi.clearAllMocks();
});
