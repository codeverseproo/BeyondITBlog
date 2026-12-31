/**
 * Comprehensive tests for newsletter API route
 * Testing: Email validation, environment config, beehiiv API integration,
 * error handling, edge cases, and response formats
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Helper to create mock Next.js Request
function createMockRequest(body) {
  return {
    json: vi.fn().mockResolvedValue(body),
  };
}

// Helper to create mock beehiiv API response
function createBeehiivResponse(ok, status, data) {
  return {
    ok,
    status,
    json: vi.fn().mockResolvedValue(data),
  };
}

// Mock environment variables
function mockEnv(apiKey, publicationId) {
  vi.stubEnv('BEEHIIV_API_KEY', apiKey);
  vi.stubEnv('BEEHIIV_PUBLICATION_ID', publicationId);
}

// Import the route handler after mocks are set up
let POST;

describe('Newsletter API Route', () => {
  beforeEach(() => {
    // Reset modules before each test to get fresh env vars
    vi.resetModules();
    vi.clearAllMocks();

    // Reset and set up environment variables
    vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key-12345');
    vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-publication-id-67890');
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  // ============================================================================
  // 1. EMAIL VALIDATION TESTS
  // ============================================================================

  describe('Email Validation', () => {
    it('should reject missing email', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      // Import fresh after env is set
      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({});
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(400);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Valid email is required');
    });

    it('should reject empty email', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: '' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(400);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Valid email is required');
    });

    it('should reject email without @ symbol', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'invalidemail.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(400);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Valid email is required');
    });

    it('should accept valid email format', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      // Mock successful beehiiv response
      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123', email: 'test@example.com' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'valid@example.com' });
      const response = await POST(request);

      expect(response.status).toBe(200);
    });
  });

  // ============================================================================
  // 2. ENVIRONMENT CONFIGURATION TESTS
  // ============================================================================

  describe('Environment Configuration', () => {
    it('should return 500 when BEEHIIV_API_KEY is missing', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', '');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Newsletter service not configured');
    });

    it('should return 500 when BEEHIIV_PUBLICATION_ID is missing', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', '');

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Newsletter service not configured');
    });

    it('should return 500 when both env vars are missing', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', undefined);
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', undefined);

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Newsletter service not configured');
    });
  });

  // ============================================================================
  // 3. BEEHIIV API INTEGRATION TESTS
  // ============================================================================

  describe('Beehiiv API Integration', () => {
    it('should send correct request to beehiiv API', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const email = 'subscriber@example.com';
      const request = createMockRequest({ email });
      await POST(request);

      expect(global.fetch).toHaveBeenCalledWith(
        'https://api.beehiiv.com/v2/publications/test-pub-id/subscriptions',
        {
          method: 'POST',
          headers: {
            Authorization: 'Bearer test-api-key',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: email,
            utm_source: 'beyondit.blog',
            utm_medium: 'website',
            referring_site: 'beyondit.blog',
            reactivate_existing: false,
          }),
          signal: expect.anything(),
        }
      );
    });

    it('should trim email before sending to API', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: '  test@example.com  ' });
      await POST(request);

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.email).toBe('test@example.com');
    });

    it('should use custom UTM parameters when provided', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({
        email: 'test@example.com',
        utm_source: 'twitter',
        utm_medium: 'social',
        referring_site: 'twitter.com',
      });
      await POST(request);

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.utm_source).toBe('twitter');
      expect(requestBody.utm_medium).toBe('social');
      expect(requestBody.referring_site).toBe('twitter.com');
    });

    it('should use default UTM parameters when not provided', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      await POST(request);

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.utm_source).toBe('beyondit.blog');
      expect(requestBody.utm_medium).toBe('website');
      expect(requestBody.referring_site).toBe('beyondit.blog');
    });

    it('should return success response on successful subscription', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const apiResponse = { id: '123', email: 'test@example.com', status: 'active' };
      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, apiResponse)
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result.success).toBe(true);
      expect(result.message).toBe('Successfully subscribed to The Signal!');
      expect(result.data).toEqual(apiResponse);
    });
  });

  // ============================================================================
  // 4. ERROR HANDLING TESTS
  // ============================================================================

  describe('Error Handling', () => {
    it('should handle "already subscribed" error gracefully', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, {
          errors: [{ message: 'User is already subscribed' }],
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'existing@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result.success).toBe(true);
      expect(result.message).toBe('You are already subscribed!');
      expect(result.alreadySubscribed).toBe(true);
    });

    it('should handle "already subscribed" case-insensitively', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, {
          errors: [{ message: 'ALREADY SUBSCRIBED to this newsletter' }],
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'existing@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(200);
      expect(result.alreadySubscribed).toBe(true);
    });

    it('should return API error message when subscription fails', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 422, {
          message: 'Invalid email domain',
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@invalid.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(422);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid email domain');
    });

    it('should return first error from errors array', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, {
          errors: [
            { message: 'Email is blocked' },
            { message: 'Other error' },
          ],
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(400);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Email is blocked');
    });

    it('should return default error message when no specific message', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 500, {})
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Subscription failed');
    });

    it('should handle JSON parse errors from beehiiv response', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const mockResponse = {
        ok: false,
        status: 500,
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      };
      global.fetch = vi.fn().mockResolvedValue(mockResponse);

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Subscription failed');
    });

    it('should handle network errors gracefully', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Internal server error');
    });

    it('should handle JSON parsing errors from request body', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const request = {
        json: vi.fn().mockRejectedValue(new Error('Invalid JSON')),
      };

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Internal server error');
    });
  });

  // ============================================================================
  // 5. EDGE CASES AND SPECIAL SCENARIOS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle beehiiv rate limiting (429)', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 429, {
          message: 'Rate limit exceeded',
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(429);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Rate limit exceeded');
    });

    it('should handle beehiiv auth errors (401)', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'invalid-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 401, {
          message: 'Unauthorized',
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(401);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Unauthorized');
    });

    it('should handle beehiiv server errors (500)', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 500, {
          message: 'Internal server error',
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(500);
      expect(result.success).toBe(false);
    });

    it('should handle email with special characters', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'user+test@example.co.uk' });
      const response = await POST(request);

      expect(response.status).toBe(200);
      expect(global.fetch).toHaveBeenCalled();
    });

    it('should handle null UTM parameters', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({
        email: 'test@example.com',
        utm_source: null,
        utm_medium: null,
        referring_site: null,
      });
      await POST(request);

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.utm_source).toBe('beyondit.blog');
      expect(requestBody.utm_medium).toBe('website');
      expect(requestBody.referring_site).toBe('beyondit.blog');
    });

    it('should handle empty string UTM parameters', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({
        email: 'test@example.com',
        utm_source: '',
        utm_medium: '',
        referring_site: '',
      });
      await POST(request);

      const fetchCall = global.fetch.mock.calls[0];
      const requestBody = JSON.parse(fetchCall[1].body);

      expect(requestBody.utm_source).toBe('beyondit.blog');
      expect(requestBody.utm_medium).toBe('website');
      expect(requestBody.referring_site).toBe('beyondit.blog');
    });

    it('should handle beehiiv response with no errors property', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, { message: 'Bad request' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(400);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Bad request');
    });

    it('should handle beehiiv response with empty errors array', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, { errors: [] })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(response.status).toBe(400);
      expect(result.success).toBe(false);
      expect(result.error).toBe('Subscription failed');
    });
  });

  // ============================================================================
  // 6. RESPONSE FORMAT TESTS
  // ============================================================================

  describe('Response Format', () => {
    it('should return proper success response structure', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const apiData = { id: 'sub_123', email: 'test@example.com' };
      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, apiData)
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('data');
      expect(result.message).toBe('Successfully subscribed to The Signal!');
      expect(result.data).toEqual(apiData);
    });

    it('should return proper error response structure', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, { message: 'Bad request' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(result).toHaveProperty('success', false);
      expect(result).toHaveProperty('error');
      expect(typeof result.error).toBe('string');
    });

    it('should return proper already subscribed response structure', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(false, 400, {
          errors: [{ message: 'Already subscribed' }],
        })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'existing@example.com' });
      const response = await POST(request);
      const result = await response.json();

      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('alreadySubscribed', true);
      expect(result.message).toBe('You are already subscribed!');
    });
  });

  // ============================================================================
  // 7. SECURITY AND INJECTION TESTS
  // ============================================================================

  describe('Security', () => {
    it('should not leak API key in error responses', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'super-secret-key-123');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockRejectedValue(new Error('API key invalid: super-secret-key-123'));

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();
      const resultString = JSON.stringify(result);

      expect(response.status).toBe(500);
      expect(resultString).not.toContain('super-secret-key-123');
      expect(result.error).toBe('Internal server error');
    });

    it('should not expose publication ID in error responses', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'secret-publication-456');

      global.fetch = vi.fn().mockRejectedValue(new Error('Publication not found: secret-publication-456'));

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: 'test@example.com' });
      const response = await POST(request);
      const result = await response.json();
      const resultString = JSON.stringify(result);

      expect(response.status).toBe(500);
      expect(resultString).not.toContain('secret-publication-456');
      expect(result.error).toBe('Internal server error');
    });

    it('should handle XSS-like email without executing scripts', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      // Mock successful response - security is handled by beehiiv API
      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: '<script>alert("xss")</script>@example.com' });
      const response = await POST(request);
      const result = await response.json();

      // Should pass email through to API (security handled by beehiiv)
      expect(response.status).toBe(200);
      expect(result.success).toBe(true);
      expect(global.fetch).toHaveBeenCalled();
    });

    it('should handle SQL injection attempt in email', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const request = createMockRequest({ email: "test'; DROP TABLE users;--@example.com" });
      const response = await POST(request);

      // Should just process as a normal email - the API handles any escaping needed
      expect(global.fetch).toHaveBeenCalled();
      const fetchCall = global.fetch.mock.calls[0];
      expect(fetchCall[1].body).toContain("test'; DROP TABLE users;--@example.com");
    });
  });

  // ============================================================================
  // 8. HTTP METHOD VERIFICATION
  // ============================================================================

  describe('HTTP Method', () => {
    it('should export POST function', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      const route = await import('../../src/app/api/newsletter/route.js');

      expect(route.POST).toBeDefined();
      expect(typeof route.POST).toBe('function');
    });
  });

  // ============================================================================
  // 9. CONCURRENCY AND PERFORMANCE TESTS
  // ============================================================================

  describe('Concurrency', () => {
    it('should handle multiple concurrent subscriptions', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      global.fetch = vi.fn().mockResolvedValue(
        createBeehiivResponse(true, 200, { id: '123' })
      );

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const requests = [
        createMockRequest({ email: 'user1@example.com' }),
        createMockRequest({ email: 'user2@example.com' }),
        createMockRequest({ email: 'user3@example.com' }),
      ];

      const responses = await Promise.all(requests.map(r => POST(r)));

      expect(responses).toHaveLength(3);
      expect(global.fetch).toHaveBeenCalledTimes(3);
    });

    it('should maintain isolation between concurrent requests', async () => {
      vi.stubEnv('BEEHIIV_API_KEY', 'test-api-key');
      vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

      let callCount = 0;
      global.fetch = vi.fn().mockImplementation(async () => {
        callCount++;
        if (callCount === 1) {
          return createBeehiivResponse(true, 200, { id: '1' });
        } else if (callCount === 2) {
          return createBeehiivResponse(false, 400, { message: 'Rate limited' });
        }
        return createBeehiivResponse(true, 200, { id: '3' });
      });

      const route = await import('../../src/app/api/newsletter/route.js');
      const POST = route.POST;

      const requests = [
        createMockRequest({ email: 'user1@example.com' }),
        createMockRequest({ email: 'user2@example.com' }),
        createMockRequest({ email: 'user3@example.com' }),
      ];

      const responses = await Promise.all(requests.map(r => POST(r)));
      const results = await Promise.all(responses.map(r => r.json()));

      // First and third should succeed, second should fail
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[2].success).toBe(true);
    });
  });
});
