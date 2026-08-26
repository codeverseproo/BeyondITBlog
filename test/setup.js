import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock environment variables
vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://beyondit.blog');
vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://test.supabase.co');
vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'test-anon-key');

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

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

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
    addEventListener: vi.fn(),
    enableSingleRequest: vi.fn(),
  })),
  defineSlot: vi.fn(() => ({
    addService: vi.fn(),
    setTargeting: vi.fn(),
  })),
  enableServices: vi.fn(),
  display: vi.fn(),
  destroySlots: vi.fn(),
};

// Suppress unhandled rejections in tests
process.on('unhandledRejection', () => {});
