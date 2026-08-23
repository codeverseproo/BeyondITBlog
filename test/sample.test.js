import { describe, it, expect } from 'vitest';

describe('Vitest Setup', () => {
  it('should run tests correctly', () => {
    expect(true).toBe(true);
  });

  it('should support environment variables', () => {
    expect(process.env.NEXT_PUBLIC_SITE_URL).toBeDefined();
  });

  it('should have mocks ready', () => {
    expect(global.googletag).toBeDefined();
    expect(global.googletag.pubads).toBeInstanceOf(Function);
  });
});
