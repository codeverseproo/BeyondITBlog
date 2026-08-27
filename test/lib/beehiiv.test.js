import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock fetch globally
global.fetch = vi.fn();

// Mock env vars before importing
const originalEnv = { ...process.env };

describe('beehiiv newsletter integration', () => {
  let subscribeToNewsletter;
  let getPublicationStats;

  beforeEach(async () => {
    vi.resetAllMocks();
    // Reset modules to re-import with new env
    // Set required env vars
    process.env.BEEHIIV_API_KEY = 'test-api-key';
    process.env.BEEHIIV_PUBLICATION_ID = 'test-publication-id';

    // Re-import module
    vi.resetModules();
    const module = await import('../../src/lib/beehiiv.js');
    subscribeToNewsletter = module.subscribeToNewsletter;
    getPublicationStats = module.getPublicationStats;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  describe('subscribeToNewsletter', () => {
    it('returns error for empty email', async () => {
      const result = await subscribeToNewsletter('');
      expect(result.success).toBe(false);
      expect(result.error).toContain('valid email');
    });

    it('returns error for email without @ symbol', async () => {
      const result = await subscribeToNewsletter('invalid-email');
      expect(result.success).toBe(false);
      expect(result.error).toContain('valid email');
    });

    it('returns success on successful subscription', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ data: { id: '123' } }),
      });

      const result = await subscribeToNewsletter('test@example.com');
      expect(result.success).toBe(true);
      expect(result.message).toContain('welcome');
    });

    it('handles API errors gracefully', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          errors: [{ message: 'Email already subscribed' }],
        }),
      });

      const result = await subscribeToNewsletter('test@example.com');
      expect(result.success).toBe(false);
      expect(result.error).toContain('already subscribed');
    });

    it('handles network errors', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network failed'));

      const result = await subscribeToNewsletter('test@example.com');
      expect(result.success).toBe(false);
      expect(result.error).toContain('Network error');
    });

    it('handles error message from API', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({
          message: 'Rate limited',
        }),
      });

      const result = await subscribeToNewsletter('test@example.com');
      expect(result.success).toBe(false);
      expect(result.error).toContain('Rate limited');
    });
  });

  describe('getPublicationStats', () => {
    it('returns stats on successful fetch', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          data: {
            name: 'Test Publication',
            total_subscribers: 100,
            active_subscribers: 90,
            created_at: '2023-01-01',
          },
        }),
      });

      const result = await getPublicationStats();
      expect(result.success).toBe(true);
      expect(result.stats.name).toBe('Test Publication');
      expect(result.stats.totalSubscribers).toBe(100);
    });

    it('handles failed fetch', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        json: async () => ({ message: 'Unauthorized' }),
      });

      const result = await getPublicationStats();
      expect(result.success).toBe(false);
    });

    it('handles network errors', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network failed'));

      const result = await getPublicationStats();
      expect(result.success).toBe(false);
      expect(result.error).toContain('Network error');
    });
  });
});
