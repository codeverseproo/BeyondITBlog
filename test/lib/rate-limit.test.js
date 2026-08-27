import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { rateLimit, apiLimiter, authLimiter, newsletterLimiter } from '@/lib/rate-limit';

describe('Rate Limiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should have rate-limit module', () => {
    expect(rateLimit).toBeDefined();
    expect(apiLimiter).toBeDefined();
    expect(authLimiter).toBeDefined();
    expect(newsletterLimiter).toBeDefined();
  });

  it('should allow requests under limit', () => {
    const limiter = rateLimit({ max: 5, windowMs: 60000 });
    const uniqueIp = `allow-test-${Date.now()}`;
    const req = { headers: { get: (key) => key === 'x-forwarded-for' ? uniqueIp : null } };

    for (let i = 0; i < 5; i++) {
      const result = limiter.check(req);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4 - i);
    }
  });

  it('should block requests over limit', () => {
    const limiter = rateLimit({ max: 3, windowMs: 60000 });
    const uniqueIp = `block-test-${Date.now()}`;
    const req = { headers: { get: (key) => key === 'x-forwarded-for' ? uniqueIp : null } };

    // First 3 should pass
    for (let i = 0; i < 3; i++) {
      const result = limiter.check(req);
      expect(result.allowed).toBe(true);
    }

    // 4th should be blocked
    const result = limiter.check(req);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it('should reset after window expires', () => {
    const limiter = rateLimit({ max: 2, windowMs: 60000 });
    const uniqueIp = `reset-test-${Date.now()}`;
    const req = { headers: { get: (key) => key === 'x-forwarded-for' ? uniqueIp : null } };

    // Use up the limit
    limiter.check(req);
    limiter.check(req);

    // Should be blocked
    expect(limiter.check(req).allowed).toBe(false);

    // Advance time past window
    vi.advanceTimersByTime(61000);

    // Should be allowed again
    expect(limiter.check(req).allowed).toBe(true);
  });

  it('should track different keys separately', () => {
    const limiter = rateLimit({ max: 2, windowMs: 60000 });
    const req1 = { headers: { get: (key) => key === 'x-forwarded-for' ? `sep-ip1-${Date.now()}` : null } };
    const req2 = { headers: { get: (key) => key === 'x-forwarded-for' ? `sep-ip2-${Date.now()}` : null } };

    // Both IPs should have separate limits
    limiter.check(req1);
    limiter.check(req1);
    limiter.check(req2);

    expect(limiter.check(req1).allowed).toBe(false);
    expect(limiter.check(req2).allowed).toBe(true);
  });

  it('should return correct remaining count', () => {
    const limiter = rateLimit({ max: 5, windowMs: 60000 });
    const uniqueIp = `remaining-test-${Date.now()}`;
    const req = { headers: { get: (key) => key === 'x-forwarded-for' ? uniqueIp : null } };

    expect(limiter.getRemaining(req)).toBe(5);

    limiter.check(req);
    expect(limiter.getRemaining(req)).toBe(4);

    limiter.check(req);
    limiter.check(req);
    expect(limiter.getRemaining(req)).toBe(2);
  });

  it('should configure API limiter with correct defaults', () => {
    const uniqueIp = `api-test-${Date.now()}`;
    const req = { headers: { get: () => uniqueIp } };
    const result = apiLimiter.check(req);
    expect(result.resetTime).toBe(60000);
  });

  it('should configure auth limiter with stricter limits', () => {
    const uniqueIp = `auth-test-${Date.now()}`;
    const req = { headers: { get: () => uniqueIp } };
    const result = authLimiter.check(req);
    expect(result.resetTime).toBe(15 * 60 * 1000);
  });

  it('should configure newsletter limiter with hourly limit', () => {
    const uniqueIp = `newsletter-test-${Date.now()}`;
    const req = { headers: { get: () => uniqueIp } };
    const result = newsletterLimiter.check(req);
    expect(result.resetTime).toBe(60 * 60 * 1000);
  });

  it('should use fallback key when headers missing', () => {
    const limiter = rateLimit({ max: 2, windowMs: 60000 });
    const reqNoHeaders = { headers: { get: () => null } };

    const result = limiter.check(reqNoHeaders);
    expect(result.allowed).toBe(true);
  });

  it('should handle custom key generator', () => {
    const limiter = rateLimit({
      max: 2,
      windowMs: 60000,
      keyGenerator: (req) => req.user?.id || 'anonymous'
    });

    const req1 = { headers: { get: () => 'ip' }, user: { id: `user1-${Date.now()}` } };
    const req2 = { headers: { get: () => 'ip' }, user: { id: `user2-${Date.now()}` } };

    limiter.check(req1);
    limiter.check(req1);

    expect(limiter.check(req1).allowed).toBe(false);
    expect(limiter.check(req2).allowed).toBe(true);
  });
});
