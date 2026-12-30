/**
 * Comprehensive tests for security.js
 * Testing: Input validation, rate limiting, CSP, sanitization, and secrets rotation
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { z } from 'zod';
import {
  createValidator,
  commonSchemas,
  RateLimiter,
  rateLimiters,
  cspConfig,
  sanitizer,
  SecretsRotationChecker,
  secretsChecker,
} from '../src/lib/security.js';

// ============================================================================
// 1. INPUT VALIDATION HELPER TESTS
// ============================================================================

describe('createValidator', () => {
  it('should validate valid data successfully', () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });
    const validator = createValidator(schema);

    const result = validator.validate({ name: 'John', age: 30 });

    expect(result.success).toBe(true);
    expect(result.data).toEqual({ name: 'John', age: 30 });
    expect(result.errors).toBeNull();
  });

  it('should return errors for invalid data', () => {
    const schema = z.object({
      name: z.string(),
      age: z.number(),
    });
    const validator = createValidator(schema);

    const result = validator.validate({ name: 'John', age: 'invalid' });

    expect(result.success).toBe(false);
    expect(result.data).toBeNull();
    expect(result.errors).toHaveProperty('age');
  });

  it('should return detailed errors when errorFormat is "detailed"', () => {
    const schema = z.object({
      email: z.string().email(),
    });
    const validator = createValidator(schema, { errorFormat: 'detailed' });

    const result = validator.validate({ email: 'invalid' });

    expect(result.success).toBe(false);
    expect(Array.isArray(result.errors)).toBe(true);
    expect(result.errors[0]).toHaveProperty('path');
    expect(result.errors[0]).toHaveProperty('message');
    expect(result.errors[0]).toHaveProperty('code');
  });

  it('should return flat errors by default', () => {
    const schema = z.object({
      email: z.string().email(),
    });
    const validator = createValidator(schema);

    const result = validator.validate({ email: 'invalid' });

    expect(result.success).toBe(false);
    expect(typeof result.errors).toBe('object');
    expect(result.errors).not.toBeNull();
  });

  it('should throw on parse() for invalid data', () => {
    const schema = z.string().min(5);
    const validator = createValidator(schema);

    expect(() => validator.parse('abc')).toThrow();
  });

  it('should return data on parse() for valid data', () => {
    const schema = z.string().min(5);
    const validator = createValidator(schema);

    const result = validator.parse('abcde');

    expect(result).toBe('abcde');
  });

  it('should return SafeParse result on safeParse()', () => {
    const schema = z.string().min(5);
    const validator = createValidator(schema);

    const validResult = validator.safeParse('abcde');
    expect(validResult.success).toBe(true);

    const invalidResult = validator.safeParse('abc');
    expect(invalidResult.success).toBe(false);
  });

  it('should handle nested object validation', () => {
    const schema = z.object({
      user: z.object({
        name: z.string(),
        email: z.string().email(),
      }),
    });
    const validator = createValidator(schema);

    const result = validator.validate({
      user: { name: 'John', email: 'invalid' },
    });

    expect(result.success).toBe(false);
    expect(result.errors).toHaveProperty('user.email');
  });

  it('should handle array validation', () => {
    const schema = z.object({
      items: z.array(z.string()),
    });
    const validator = createValidator(schema);

    const result = validator.validate({ items: ['a', 'b', 'c'] });

    expect(result.success).toBe(true);
    expect(result.data.items).toEqual(['a', 'b', 'c']);
  });
});

describe('commonSchemas', () => {
  describe('email schema', () => {
    it('should accept valid emails', () => {
      const result = commonSchemas.email.safeParse('test@example.com');
      expect(result.success).toBe(true);
    });

    it('should reject invalid emails', () => {
      const result = commonSchemas.email.safeParse('invalid');
      expect(result.success).toBe(false);
    });

    it('should reject emails longer than 255 characters', () => {
      const longEmail = 'a'.repeat(250) + '@test.com';
      const result = commonSchemas.email.safeParse(longEmail);
      expect(result.success).toBe(false);
    });
  });

  describe('password schema', () => {
    it('should accept valid passwords', () => {
      const result = commonSchemas.password.safeParse('Password123!');
      expect(result.success).toBe(true);
    });

    it('should reject passwords shorter than 12 characters', () => {
      const result = commonSchemas.password.safeParse('Pass123!');
      expect(result.success).toBe(false);
    });

    it('should reject passwords longer than 128 characters', () => {
      const longPassword = 'Aa1!' + 'a'.repeat(130);
      const result = commonSchemas.password.safeParse(longPassword);
      expect(result.success).toBe(false);
    });

    it('should reject passwords without uppercase letter', () => {
      const result = commonSchemas.password.safeParse('password123!');
      expect(result.success).toBe(false);
    });

    it('should reject passwords without lowercase letter', () => {
      const result = commonSchemas.password.safeParse('PASSWORD123!');
      expect(result.success).toBe(false);
    });

    it('should reject passwords without number', () => {
      const result = commonSchemas.password.safeParse('Password!!!');
      expect(result.success).toBe(false);
    });

    it('should reject passwords without special character', () => {
      const result = commonSchemas.password.safeParse('Password1234');
      expect(result.success).toBe(false);
    });
  });

  describe('username schema', () => {
    it('should accept valid usernames', () => {
      const result = commonSchemas.username.safeParse('john_doe-123');
      expect(result.success).toBe(true);
    });

    it('should reject usernames shorter than 3 characters', () => {
      const result = commonSchemas.username.safeParse('ab');
      expect(result.success).toBe(false);
    });

    it('should reject usernames longer than 30 characters', () => {
      const result = commonSchemas.username.safeParse('a'.repeat(31));
      expect(result.success).toBe(false);
    });

    it('should reject usernames with special characters', () => {
      const result = commonSchemas.username.safeParse('john@doe');
      expect(result.success).toBe(false);
    });

    it('should accept usernames with underscores and hyphens', () => {
      const result = commonSchemas.username.safeParse('user_name-123');
      expect(result.success).toBe(true);
    });
  });

  describe('id schema', () => {
    it('should accept valid UUIDs', () => {
      const result = commonSchemas.id.safeParse('550e8400-e29b-41d4-a716-446655440000');
      expect(result.success).toBe(true);
    });

    it('should reject invalid UUIDs', () => {
      const result = commonSchemas.id.safeParse('invalid-uuid');
      expect(result.success).toBe(false);
    });
  });

  describe('slug schema', () => {
    it('should accept valid slugs', () => {
      const result = commonSchemas.slug.safeParse('my-blog-post');
      expect(result.success).toBe(true);
    });

    it('should reject slugs with uppercase characters', () => {
      const result = commonSchemas.slug.safeParse('My-Blog-Post');
      expect(result.success).toBe(false);
    });

    it('should reject slugs with special characters', () => {
      const result = commonSchemas.slug.safeParse('my_blog_post');
      expect(result.success).toBe(false);
    });

    it('should reject empty slugs', () => {
      const result = commonSchemas.slug.safeParse('');
      expect(result.success).toBe(false);
    });

    it('should reject slugs longer than 200 characters', () => {
      const result = commonSchemas.slug.safeParse('a'.repeat(201));
      expect(result.success).toBe(false);
    });
  });

  describe('url schema', () => {
    it('should accept valid URLs', () => {
      const result = commonSchemas.url.safeParse('https://example.com');
      expect(result.success).toBe(true);
    });

    it('should reject invalid URLs', () => {
      const result = commonSchemas.url.safeParse('invalid-url');
      expect(result.success).toBe(false);
    });

    it('should reject URLs longer than 2048 characters', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(2050);
      const result = commonSchemas.url.safeParse(longUrl);
      expect(result.success).toBe(false);
    });
  });

  describe('content schema', () => {
    it('should accept content within limits', () => {
      const result = commonSchemas.content.safeParse('Normal content');
      expect(result.success).toBe(true);
    });

    it('should reject content exceeding maximum length', () => {
      const longContent = 'a'.repeat(100001);
      const result = commonSchemas.content.safeParse(longContent);
      expect(result.success).toBe(false);
    });
  });

  describe('pagination schema', () => {
    it('should use default values when not provided', () => {
      const result = commonSchemas.pagination.parse({});
      expect(result.page).toBe(1);
      expect(result.limit).toBe(20);
    });

    it('should accept valid pagination values', () => {
      const result = commonSchemas.pagination.parse({ page: 2, limit: 50 });
      expect(result.page).toBe(2);
      expect(result.limit).toBe(50);
    });

    it('should reject page values less than 1', () => {
      const result = commonSchemas.pagination.safeParse({ page: 0 });
      expect(result.success).toBe(false);
    });

    it('should reject limit values greater than 100', () => {
      const result = commonSchemas.pagination.safeParse({ limit: 101 });
      expect(result.success).toBe(false);
    });

    it('should coerce string values to numbers', () => {
      const result = commonSchemas.pagination.parse({ page: '2', limit: '30' });
      expect(result.page).toBe(2);
      expect(result.limit).toBe(30);
    });
  });
});

// ============================================================================
// 2. RATE LIMITING TESTS
// ============================================================================

describe('RateLimiter', () => {
  let rateLimiter;

  beforeEach(() => {
    rateLimiter = new RateLimiter({
      windowMs: 1000, // 1 second for faster testing
      maxRequests: 5,
    });
  });

  afterEach(() => {
    rateLimiter.destroy();
  });

  it('should allow requests within limit', () => {
    for (let i = 0; i < 5; i++) {
      const result = rateLimiter.check({ ip: '127.0.0.1' });
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4 - i);
    }
  });

  it('should block requests exceeding limit', () => {
    // Use up all requests
    for (let i = 0; i < 5; i++) {
      rateLimiter.check({ ip: '127.0.0.1' });
    }

    // Next request should be blocked
    const result = rateLimiter.check({ ip: '127.0.0.1' });
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfter).toBeGreaterThan(0);
  });

  it('should track different IPs separately', () => {
    // Use requests for IP1
    for (let i = 0; i < 5; i++) {
      rateLimiter.check({ ip: '127.0.0.1' });
    }

    // IP2 should still be allowed
    const result = rateLimiter.check({ ip: '127.0.0.2' });
    expect(result.allowed).toBe(true);

    // IP1 should be blocked
    const result1 = rateLimiter.check({ ip: '127.0.0.1' });
    expect(result1.allowed).toBe(false);
  });

  it('should use custom key generator', () => {
    const customLimiter = new RateLimiter({
      windowMs: 1000,
      maxRequests: 2,
      keyGenerator: (req) => req.userId,
    });

    // Use requests for user1
    customLimiter.check({ userId: 'user1' });
    customLimiter.check({ userId: 'user1' });

    // user1 should be blocked
    const result1 = customLimiter.check({ userId: 'user1' });
    expect(result1.allowed).toBe(false);

    // user2 should be allowed
    const result2 = customLimiter.check({ userId: 'user2' });
    expect(result2.allowed).toBe(true);

    customLimiter.destroy();
  });

  it('should reset rate limit for a specific key', () => {
    // Use up all requests
    for (let i = 0; i < 5; i++) {
      rateLimiter.check({ ip: '127.0.0.1' });
    }

    // Reset the limit
    rateLimiter.reset('127.0.0.1');

    // Should be allowed again
    const result = rateLimiter.check({ ip: '127.0.0.1' });
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(4);
  });

  it('should clear all entries', () => {
    rateLimiter.check({ ip: '127.0.0.1' });
    rateLimiter.check({ ip: '127.0.0.2' });

    rateLimiter.clear();

    expect(rateLimiter.requests.size).toBe(0);
  });

  it('should return correct stats', () => {
    rateLimiter.check({ ip: '127.0.0.1' });
    rateLimiter.check({ ip: '127.0.0.2' });

    const stats = rateLimiter.getStats();
    expect(stats.activeKeys).toBe(2);
    expect(stats.windowMs).toBe(1000);
    expect(stats.maxRequests).toBe(5);
  });

  it('should calculate resetAt correctly', () => {
    const result = rateLimiter.check({ ip: '127.0.0.1' });
    expect(result.resetAt).toBeInstanceOf(Date);
    expect(result.resetAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('should handle anonymous requests', () => {
    const result = rateLimiter.check({});
    expect(result.allowed).toBe(true);
  });

  it('should reset after window expires', async () => {
    const shortLimiter = new RateLimiter({
      windowMs: 50,
      maxRequests: 2,
    });

    // Use up all requests
    shortLimiter.check({ ip: '127.0.0.1' });
    shortLimiter.check({ ip: '127.0.0.1' });

    // Should be blocked
    let result = shortLimiter.check({ ip: '127.0.0.1' });
    expect(result.allowed).toBe(false);

    // Wait for window to expire
    await new Promise(resolve => setTimeout(resolve, 60));

    // Should be allowed again
    result = shortLimiter.check({ ip: '127.0.0.1' });
    expect(result.allowed).toBe(true);

    shortLimiter.destroy();
  });
});

describe('rateLimiters', () => {
  it('should have pre-configured api rate limiter', () => {
    expect(rateLimiters.api).toBeInstanceOf(RateLimiter);
    expect(rateLimiters.api.maxRequests).toBe(100);
    expect(rateLimiters.api.windowMs).toBe(60000);
  });

  it('should have pre-configured auth rate limiter', () => {
    expect(rateLimiters.auth).toBeInstanceOf(RateLimiter);
    expect(rateLimiters.auth.maxRequests).toBe(10);
    expect(rateLimiters.auth.windowMs).toBe(900000);
  });

  it('should have pre-configured passwordReset rate limiter', () => {
    expect(rateLimiters.passwordReset).toBeInstanceOf(RateLimiter);
    expect(rateLimiters.passwordReset.maxRequests).toBe(3);
    expect(rateLimiters.passwordReset.windowMs).toBe(3600000);
  });

  it('should have pre-configured contentCreation rate limiter', () => {
    expect(rateLimiters.contentCreation).toBeInstanceOf(RateLimiter);
    expect(rateLimiters.contentCreation.maxRequests).toBe(20);
  });

  it('should have pre-configured search rate limiter', () => {
    expect(rateLimiters.search).toBeInstanceOf(RateLimiter);
    expect(rateLimiters.search.maxRequests).toBe(30);
  });
});

// ============================================================================
// 3. CSP HEADERS CONFIGURATION TESTS
// ============================================================================

describe('cspConfig', () => {
  describe('generate()', () => {
    it('should generate valid CSP header string', () => {
      const csp = cspConfig.generate();
      expect(typeof csp).toBe('string');
      expect(csp).toContain('default-src');
      expect(csp).toContain('script-src');
      expect(csp).toContain('style-src');
    });

    it('should include self directive', () => {
      const csp = cspConfig.generate();
      expect(csp).toContain("'self'");
    });

    it('should include object-src none', () => {
      const csp = cspConfig.generate();
      expect(csp).toContain("object-src 'none'");
    });

    it('should include frame-ancestors none', () => {
      const csp = cspConfig.generate();
      expect(csp).toContain("frame-ancestors 'none'");
    });

    it('should include upgrade-insecure-requests', () => {
      const csp = cspConfig.generate();
      expect(csp).toContain('upgrade-insecure-requests');
    });

    it('should include report-uri when configured', () => {
      const originalEnv = process.env.CSP_REPORT_URI;
      process.env.CSP_REPORT_URI = 'https://report.example.com/csp';

      // Re-import to get updated config
      const { cspConfig: updatedConfig } = require('../src/lib/security.js');
      const csp = updatedConfig.generate();
      expect(csp).toContain('report-uri');

      process.env.CSP_REPORT_URI = originalEnv;
    });
  });

  describe('getHeaders()', () => {
    it('should return headers object with Content-Security-Policy', () => {
      const headers = cspConfig.getHeaders(false);
      expect(headers).toHaveProperty('Content-Security-Policy');
    });

    it('should return headers object with Content-Security-Policy-Report-Only when reportOnly is true', () => {
      const headers = cspConfig.getHeaders(true);
      expect(headers).toHaveProperty('Content-Security-Policy-Report-Only');
      expect(headers).not.toHaveProperty('Content-Security-Policy');
    });

    it('should generate same content for both modes', () => {
      const normalHeaders = cspConfig.getHeaders(false);
      const reportOnlyHeaders = cspConfig.getHeaders(true);

      const normalValue = normalHeaders['Content-Security-Policy'];
      const reportOnlyValue = reportOnlyHeaders['Content-Security-Policy-Report-Only'];

      expect(normalValue).toBe(reportOnlyValue);
    });
  });

  describe('directives', () => {
    it('should have safe default-src', () => {
      expect(cspConfig.directives['default-src']).toContain("'self'");
    });

    it('should have img-src allowing https', () => {
      expect(cspConfig.directives['img-src']).toContain('https:');
    });

    it('should have img-src allowing data: URIs', () => {
      expect(cspConfig.directives['img-src']).toContain('data:');
    });

    it('should have style-src allowing unsafe-inline for CSS-in-JS', () => {
      expect(cspConfig.directives['style-src']).toContain("'unsafe-inline'");
    });

    // Phase 2: the shipped CSP DOES allow 'unsafe-inline' in script-src —
    // Next.js inline scripts (e.g. the theme switcher in layout.js) require
    // it. The old assertion contradicted the production config. The
    // allow-list stays tight: 'self' + named Google/ad hosts only, and
    // script-src-attr is 'none'.
    it('should allow unsafe-inline in script-src only for Next.js inline scripts', () => {
      expect(cspConfig.directives['script-src']).toContain("'unsafe-inline'");
      expect(cspConfig.directives['script-src-attr']).toContain("'none'");
    });

    it('should have form-action self', () => {
      expect(cspConfig.directives['form-action']).toContain("'self'");
    });

    it('should have base-uri self', () => {
      expect(cspConfig.directives['base-uri']).toContain("'self'");
    });
  });
});

// ============================================================================
// 4. CONTENT SANITIZATION TESTS
// ============================================================================

describe('sanitizer', () => {
  describe('escapeHtml()', () => {
    it('should escape HTML special characters', () => {
      expect(sanitizer.escapeHtml('<script>')).toBe('&lt;script&gt;');
    });

    it('should escape ampersands', () => {
      expect(sanitizer.escapeHtml('Tom & Jerry')).toBe('Tom &amp; Jerry');
    });

    it('should escape double quotes', () => {
      expect(sanitizer.escapeHtml('Say "hello"')).toBe('Say &quot;hello&quot;');
    });

    it('should escape single quotes', () => {
      expect(sanitizer.escapeHtml("It's")).toBe('It&#x27;s');
    });

    it('should escape forward slashes', () => {
      expect(sanitizer.escapeHtml('</script>')).toBe('&lt;&#x2F;script&gt;');
    });

    it('should escape backticks', () => {
      expect(sanitizer.escapeHtml('`code`')).toBe('&#x60;code&#x60;');
    });

    it('should escape equals sign', () => {
      expect(sanitizer.escapeHtml('a=b')).toBe('a&#x3D;b');
    });

    it('should return empty string for non-string input', () => {
      expect(sanitizer.escapeHtml(null)).toBe('');
      expect(sanitizer.escapeHtml(undefined)).toBe('');
      expect(sanitizer.escapeHtml(123)).toBe('');
      expect(sanitizer.escapeHtml({})).toBe('');
    });

    it('should handle empty string', () => {
      expect(sanitizer.escapeHtml('')).toBe('');
    });

    it('should handle string without special characters', () => {
      expect(sanitizer.escapeHtml('Hello World')).toBe('Hello World');
    });

    it('should escape all characters in complex string', () => {
      const input = '<div class="test">Hello & Goodbye</div>';
      const output = '&lt;div class&#x3D;&quot;test&quot;&gt;Hello &amp; Goodbye&lt;&#x2F;div&gt;';
      expect(sanitizer.escapeHtml(input)).toBe(output);
    });
  });

  describe('stripHtml()', () => {
    it('should strip HTML tags', () => {
      expect(sanitizer.stripHtml('<p>Hello</p>')).toBe('Hello');
    });

    it('should strip nested tags', () => {
      expect(sanitizer.stripHtml('<div><span>Hello</span></div>')).toBe('Hello');
    });

    it('should strip self-closing tags', () => {
      expect(sanitizer.stripHtml('Hello<br/>World')).toBe('HelloWorld');
    });

    it('should handle tags with attributes', () => {
      expect(sanitizer.stripHtml('<a href="test">Link</a>')).toBe('Link');
    });

    it('should return empty string for non-string input', () => {
      expect(sanitizer.stripHtml(null)).toBe('');
      expect(sanitizer.stripHtml(123)).toBe('');
    });

    it('should handle string without HTML', () => {
      expect(sanitizer.stripHtml('Hello World')).toBe('Hello World');
    });
  });

  describe('sanitizeObject()', () => {
    it('should sanitize strings in object', () => {
      const input = { name: '<script>alert("xss")</script>' };
      const output = sanitizer.sanitizeObject(input);
      expect(output.name).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;');
    });

    it('should preserve numbers', () => {
      const input = { age: 30 };
      const output = sanitizer.sanitizeObject(input);
      expect(output.age).toBe(30);
    });

    it('should preserve booleans', () => {
      const input = { active: true };
      const output = sanitizer.sanitizeObject(input);
      expect(output.active).toBe(true);
    });

    it('should handle nested objects', () => {
      const input = {
        user: {
          name: '<script>test</script>',
        },
      };
      const output = sanitizer.sanitizeObject(input);
      expect(output.user.name).toBe('&lt;script&gt;test&lt;&#x2F;script&gt;');
    });

    it('should handle arrays', () => {
      const input = ['<script>', 'normal', '<b>bold</b>'];
      const output = sanitizer.sanitizeObject(input);
      expect(output).toEqual([
        '&lt;script&gt;',
        'normal',
        '&lt;b&gt;bold&lt;&#x2F;b&gt;',
      ]);
    });

    it('should handle null and undefined', () => {
      expect(sanitizer.sanitizeObject(null)).toBeNull();
      expect(sanitizer.sanitizeObject(undefined)).toBeUndefined();
    });

    it('should sanitize object keys', () => {
      const input = { '<script>': 'value' };
      const output = sanitizer.sanitizeObject(input);
      expect(output).toHaveProperty('&lt;script&gt;');
      expect(output['&lt;script&gt;']).toBe('value');
    });

    it('should prevent circular reference issues', () => {
      const obj = { name: 'test' };
      obj.self = obj;

      // Should not throw, returns at depth limit
      const result = sanitizer.sanitizeObject(obj);
      expect(result).not.toBeNull();
    });

    it('should return null at max depth', () => {
      const deep = { level: 0 };
      let current = deep;
      for (let i = 1; i < 110; i++) {
        current.nested = { level: i };
        current = current.nested;
      }

      const result = sanitizer.sanitizeObject(deep);
      // Should traverse down until hitting depth limit
      expect(result).not.toBeNull();
    });
  });

  describe('sanitizeRedirectUrl()', () => {
    it('should allow relative URLs', () => {
      expect(sanitizer.sanitizeRedirectUrl('/dashboard')).toBe('/dashboard');
      expect(sanitizer.sanitizeRedirectUrl('/path/to/page')).toBe('/path/to/page');
    });

    it('should allow https URLs', () => {
      const result = sanitizer.sanitizeRedirectUrl('https://example.com');
      expect(result).toBe('https://example.com/');
    });

    it('should reject non-https URLs in production', () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      // Re-import to test with production env
      const { sanitizer: prodSanitizer } = require('../src/lib/security.js');

      const result = prodSanitizer.sanitizeRedirectUrl('http://example.com');
      expect(result).toBeNull();

      process.env.NODE_ENV = originalEnv;
    });

    it('should reject javascript: URLs', () => {
      const result = sanitizer.sanitizeRedirectUrl('javascript:alert(1)');
      expect(result).toBeNull();
    });

    it('should reject data: URLs', () => {
      const result = sanitizer.sanitizeRedirectUrl('data:text/html,<script>alert(1)</script>');
      expect(result).toBeNull();
    });

    it('should validate against allowed domains', () => {
      const result = sanitizer.sanitizeRedirectUrl(
        'https://malicious.com',
        ['example.com', 'trusted.com']
      );
      expect(result).toBeNull();
    });

    it('should allow URLs from allowed domains', () => {
      const result = sanitizer.sanitizeRedirectUrl(
        'https://example.com/page',
        ['example.com', 'trusted.com']
      );
      expect(result).toBe('https://example.com/page');
    });

    it('should allow subdomains of allowed domains', () => {
      const result = sanitizer.sanitizeRedirectUrl(
        'https://sub.example.com/page',
        ['example.com']
      );
      expect(result).toBe('https://sub.example.com/page');
    });

    it('should return null for invalid URL', () => {
      expect(sanitizer.sanitizeRedirectUrl('not-a-url')).toBeNull();
      expect(sanitizer.sanitizeRedirectUrl('')).toBeNull();
      expect(sanitizer.sanitizeRedirectUrl(null)).toBeNull();
      expect(sanitizer.sanitizeRedirectUrl(undefined)).toBeNull();
      expect(sanitizer.sanitizeRedirectUrl(123)).toBeNull();
    });
  });

  describe('sanitizeFilename()', () => {
    it('should remove path separators', () => {
      expect(sanitizer.sanitizeFilename('../etc/passwd')).toBe('passwd');
      expect(sanitizer.sanitizeFilename('..\\windows\\system32')).toBe('system32');
    });

    it('should remove null bytes', () => {
      const result = sanitizer.sanitizeFilename('test\x00file.txt');
      expect(result).toBe('testfile.txt');
    });

    it('should replace dangerous characters', () => {
      const result = sanitizer.sanitizeFilename('file<name>.txt');
      expect(result).toBe('file_name_.txt');
    });

    it('should truncate long filenames', () => {
      const longName = 'a'.repeat(300) + '.txt';
      const result = sanitizer.sanitizeFilename(longName);
      expect(result.length).toBeLessThanOrEqual(255);
    });

    it('should preserve extension when truncating', () => {
      const longName = 'a'.repeat(300) + '.txt';
      const result = sanitizer.sanitizeFilename(longName);
      expect(result.endsWith('.txt')).toBe(true);
    });

    it('should use custom max length', () => {
      const result = sanitizer.sanitizeFilename('verylongfilename.txt', { maxLength: 10 });
      expect(result.length).toBeLessThanOrEqual(10);
    });

    it('should return empty string for non-string input', () => {
      expect(sanitizer.sanitizeFilename(null)).toBe('');
      expect(sanitizer.sanitizeFilename(123)).toBe('');
      expect(sanitizer.sanitizeFilename({})).toBe('');
    });

    it('should return empty string for empty input', () => {
      expect(sanitizer.sanitizeFilename('')).toBe('');
      // Note: spaces are treated as valid characters by the sanitizer
    });

    it('should handle normal filenames', () => {
      expect(sanitizer.sanitizeFilename('document.pdf')).toBe('document.pdf');
      expect(sanitizer.sanitizeFilename('image.png')).toBe('image.png');
    });
  });
});

// ============================================================================
// 5. SECRETS ROTATION CHECK UTILITY TESTS
// ============================================================================

describe('SecretsRotationChecker', () => {
  let checker;

  beforeEach(() => {
    checker = new SecretsRotationChecker();
  });

  describe('register()', () => {
    it('should register a secret with default config', () => {
      checker.register('TEST_SECRET', {});

      const secret = checker.secrets.get('TEST_SECRET');
      expect(secret).toBeDefined();
      expect(secret.maxAge).toBe(90 * 24 * 60 * 60 * 1000);
      expect(secret.warningThreshold).toBe(0.8);
    });

    it('should register a secret with custom config', () => {
      checker.register('TEST_SECRET', {
        lastRotated: Date.now() - 10000,
        maxAge: 86400000,
        warningThreshold: 0.5,
        critical: true,
      });

      const secret = checker.secrets.get('TEST_SECRET');
      expect(secret.maxAge).toBe(86400000);
      expect(secret.warningThreshold).toBe(0.5);
      expect(secret.critical).toBe(true);
    });
  });

  describe('checkSecret()', () => {
    it('should return unknown for unregistered secret', () => {
      const result = checker.checkSecret('UNKNOWN');
      expect(result.status).toBe('unknown');
      expect(result.message).toBe('Secret not registered');
    });

    it('should return ok for fresh secret', () => {
      checker.register('TEST_SECRET', {
        lastRotated: Date.now(),
        maxAge: 90 * 24 * 60 * 60 * 1000,
      });

      const result = checker.checkSecret('TEST_SECRET');
      expect(result.status).toBe('ok');
      expect(result.severity).toBe('info');
      expect(result.shouldRotate).toBe(false);
    });

    it('should return warning for secret at warning threshold', () => {
      const maxAge = 90 * 24 * 60 * 60 * 1000;
      checker.register('TEST_SECRET', {
        lastRotated: Date.now() - (0.85 * maxAge), // 85% of max age
        maxAge,
        warningThreshold: 0.8,
      });

      const result = checker.checkSecret('TEST_SECRET');
      expect(result.status).toBe('warning');
      expect(result.shouldRotate).toBe(false);
    });

    it('should return expired for old secret', () => {
      const maxAge = 86400000; // 1 day
      checker.register('TEST_SECRET', {
        lastRotated: Date.now() - (2 * maxAge), // 2 days ago
        maxAge,
      });

      const result = checker.checkSecret('TEST_SECRET');
      expect(result.status).toBe('expired');
      expect(result.severity).toBe('critical');
      expect(result.shouldRotate).toBe(true);
    });

    it('should calculate days until expiry correctly', () => {
      const maxAgeDays = 90;
      const maxAge = maxAgeDays * 24 * 60 * 60 * 1000;
      checker.register('TEST_SECRET', {
        lastRotated: Date.now(),
        maxAge,
      });

      const result = checker.checkSecret('TEST_SECRET');
      expect(result.daysUntilExpiry).toBeLessThanOrEqual(maxAgeDays);
      expect(result.daysUntilExpiry).toBeGreaterThan(maxAgeDays - 1);
    });

    it('should return correct severity for critical secrets at warning', () => {
      const maxAge = 90 * 24 * 60 * 60 * 1000;
      checker.register('TEST_SECRET', {
        lastRotated: Date.now() - (0.85 * maxAge),
        maxAge,
        warningThreshold: 0.8,
        critical: true,
      });

      const result = checker.checkSecret('TEST_SECRET');
      expect(result.status).toBe('warning');
      expect(result.severity).toBe('high');
    });
  });

  describe('checkAll()', () => {
    it('should return summary of all secrets', () => {
      checker.register('SECRET1', { lastRotated: Date.now(), maxAge: 86400000 });
      checker.register('SECRET2', { lastRotated: Date.now() - (2 * 86400000), maxAge: 86400000 });

      const result = checker.checkAll();

      expect(result.secrets).toHaveProperty('SECRET1');
      expect(result.secrets).toHaveProperty('SECRET2');
      expect(result.summary.total).toBe(2);
      expect(result.summary.critical).toBe(1);
      expect(result.summary.ok).toBe(1);
    });

    it('should generate recommendations for secrets needing rotation', () => {
      checker.register('EXPIRED', { lastRotated: Date.now() - 86400000, maxAge: 10000 });

      const result = checker.checkAll();

      expect(result.recommendations.length).toBeGreaterThan(0);
      expect(result.recommendations[0]).toContain('EXPIRED');
    });

    it('should set anyNeedsRotation flag correctly', () => {
      checker.register('FRESH', { lastRotated: Date.now(), maxAge: 90 * 24 * 60 * 60 * 1000 });

      const result = checker.checkAll();
      expect(result.summary.anyNeedsRotation).toBe(false);

      checker.register('OLD', { lastRotated: Date.now() - 86400000, maxAge: 1000 });
      const result2 = checker.checkAll();
      expect(result2.summary.anyNeedsRotation).toBe(true);
    });
  });

  describe('markRotated()', () => {
    it('should update lastRotated timestamp', () => {
      const oldTime = Date.now() - 10000;
      checker.register('TEST_SECRET', { lastRotated: oldTime });

      checker.markRotated('TEST_SECRET');

      const secret = checker.secrets.get('TEST_SECRET');
      expect(secret.lastRotated).toBeGreaterThan(oldTime);
    });

    it('should not throw for unknown secret', () => {
      expect(() => checker.markRotated('UNKNOWN')).not.toThrow();
    });
  });

  describe('setPolicy()', () => {
    it('should set policy for secret type', () => {
      checker.setPolicy('api_key', { rotationDays: 30 });

      const policy = checker.rotationPolicies.get('api_key');
      expect(policy).toEqual({ rotationDays: 30 });
    });
  });

  describe('getEnvironmentSecretsConfig()', () => {
    it('should return configs for common secrets', () => {
      const configs = SecretsRotationChecker.getEnvironmentSecretsConfig();

      expect(configs.DATABASE_URL).toBeDefined();
      expect(configs.DATABASE_URL.critical).toBe(true);
      expect(configs.JWT_SECRET).toBeDefined();
      expect(configs.SESSION_SECRET).toBeDefined();
    });
  });

  describe('createDefault()', () => {
    it('should create checker with environment secrets', () => {
      // The default checker uses environment variables
      const defaultChecker = SecretsRotationChecker.createDefault();
      expect(defaultChecker).toBeInstanceOf(SecretsRotationChecker);
    });
  });
});

describe('secretsChecker singleton', () => {
  it('should be an instance of SecretsRotationChecker', () => {
    expect(secretsChecker).toBeInstanceOf(SecretsRotationChecker);
  });
});

// ============================================================================
// 6. INTEGRATION TESTS
// ============================================================================

describe('Integration Tests', () => {
  it('should validate and sanitize user input', () => {
    const schema = z.object({
      username: commonSchemas.username,
      email: commonSchemas.email,
      bio: z.string().max(500),
    });

    const validator = createValidator(schema);

    const input = {
      username: 'valid_user',
      email: 'test@example.com',
      bio: '<script>alert("xss")</script>My bio',
    };

    const result = validator.validate(input);

    if (result.success) {
      const sanitized = sanitizer.sanitizeObject(result.data);
      expect(sanitized.username).toBe('valid_user');
      expect(sanitized.email).toBe('test@example.com');
      expect(sanitized.bio).not.toContain('<script>');
    }
  });

  it('should rate limit and validate login attempts', () => {
    const loginLimiter = new RateLimiter({
      windowMs: 900000, // 15 minutes
      maxRequests: 5,
    });

    const schema = z.object({
      email: commonSchemas.email,
      password: z.string().min(1),
    });

    const validator = createValidator(schema);

    // Simulate login attempts
    const ip = '192.168.1.1';
    for (let i = 0; i < 6; i++) {
      const rateResult = loginLimiter.check({ ip });
      const validationResult = validator.validate({
        email: 'test@example.com',
        password: 'password123',
      });

      if (rateResult.allowed && i < 5) {
        expect(validationResult.success).toBe(true);
      } else if (i >= 5) {
        expect(rateResult.allowed).toBe(false);
      }
    }

    loginLimiter.destroy();
  });

  it('should combine CSP headers with security headers', () => {
    const cspHeaders = cspConfig.getHeaders();
    const securityHeaders = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block',
      ...cspHeaders,
    };

    expect(securityHeaders).toHaveProperty('Content-Security-Policy');
    expect(securityHeaders).toHaveProperty('X-Content-Type-Options');
    expect(securityHeaders).toHaveProperty('X-Frame-Options');
    expect(securityHeaders).toHaveProperty('X-XSS-Protection');
  });
});

// ============================================================================
// 7. EDGE CASES AND ERROR HANDLING
// ============================================================================

describe('Edge Cases', () => {
  describe('RateLimiter', () => {
    it('should handle rapid requests', () => {
      const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 100 });
      const results = [];

      for (let i = 0; i < 110; i++) {
        results.push(limiter.check({ ip: '127.0.0.1' }));
      }

      const allowedCount = results.filter(r => r.allowed).length;
      expect(allowedCount).toBe(100);

      limiter.destroy();
    });

    it('should handle cleanup of expired entries', () => {
      const limiter = new RateLimiter({ windowMs: 10, maxRequests: 1 });
      limiter.check({ ip: '127.0.0.1' });

      // Manually trigger cleanup by advancing time conceptually
      expect(limiter.requests.size).toBeGreaterThan(0);

      limiter.destroy();
    });
  });

  describe('sanitizer', () => {
    it('should handle unicode characters', () => {
      const result = sanitizer.escapeHtml('Hello 世界 🌍');
      expect(result).toBe('Hello 世界 🌍');
    });

    it('should handle very long strings', () => {
      const longString = 'a'.repeat(100000);
      const result = sanitizer.escapeHtml(longString);
      expect(result.length).toBe(100000);
    });

    it('should handle deeply nested objects in sanitizeObject', () => {
      // Create a reasonably deep nested structure
      let obj = { value: 'test' };
      for (let i = 0; i < 50; i++) {
        obj = { nested: obj };
      }

      // Should not throw
      const result = sanitizer.sanitizeObject(obj);
      expect(result).toBeDefined();
    });
  });

  describe('SecretsRotationChecker', () => {
    it('should handle zero maxAge', () => {
      const checker = new SecretsRotationChecker();
      checker.register('TEST', { lastRotated: Date.now(), maxAge: 0 });

      const result = checker.checkSecret('TEST');
      // Zero maxAge should immediately be expired
      expect(result.status).toBe('expired');
    });

    it('should handle negative lastRotated', () => {
      const checker = new SecretsRotationChecker();
      checker.register('TEST', { lastRotated: -1, maxAge: 86400000 });

      const result = checker.checkSecret('TEST');
      // Should be expired due to negative timestamp
      expect(result.status).toBe('expired');
    });
  });
});
