/**
 * In-memory rate limiter for API protection
 *
 * @warning SERVERLESS INCOMPATIBLE - This implementation uses an in-memory Map
 * which is NOT suitable for serverless platforms (Vercel, AWS Lambda, Netlify Functions, etc.).
 *
 * Issues in serverless environments:
 * - Each function instance has its own isolated Map, so rate limits are per-instance,
 *   not global. A user could exceed the intended rate limit by hitting different instances.
 * - Function instances are ephemeral - rate limit state is lost on cold starts and scale-downs.
 * - No state sharing between instances means coordinated rate limiting is impossible.
 *
 * For serverless deployments, replace with a Redis-backed solution:
 * - @upstash/ratelimit (recommended for Vercel/Edge) - works with Upstash Redis
 * - Redis-compatible rate limiter using your existing Redis instance
 *
 * @example Serverless replacement with @upstash/ratelimit
 * ```javascript
 * import { Ratelimit } from "@upstash/ratelimit";
 * import { Redis } from "@upstash/redis";
 *
 * const redis = new Redis({ url: process.env.UPSTASH_URL, token: process.env.UPSTASH_TOKEN });
 * const limiter = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(100, "1m") });
 * ```
 *
 * @todo Replace with Redis-backed rate limiting (@upstash/ratelimit) for production serverless
 */

/**
 * In-memory request store.
 * @type {Map<string, number[]>}
 * @private
 * @note Each module instance has its own Map - rate limits are per-instance only.
 */

const requests = new Map();

export function rateLimit(options = {}) {
  const {
    windowMs = 60 * 1000, // 1 minute window
    max = 100, // max requests per window
    keyGenerator = (req) => req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown',
  } = options;

  return {
    check(request) {
      const key = keyGenerator(request);
      const now = Date.now();
      const windowStart = now - windowMs;

      const userRequests = requests.get(key) || [];
      const recentRequests = userRequests.filter(t => t > windowStart);

      if (recentRequests.length >= max) {
        return { allowed: false, remaining: 0, resetTime: windowMs };
      }

      recentRequests.push(now);
      requests.set(key, recentRequests);

      return { allowed: true, remaining: max - recentRequests.length, resetTime: windowMs };
    },

    getRemaining(request) {
      const key = keyGenerator(request);
      const now = Date.now();
      const windowStart = now - windowMs;
      const userRequests = requests.get(key) || [];
      const recentRequests = userRequests.filter(t => t > windowStart);
      return Math.max(0, max - recentRequests.length);
    },
  };
}

// Pre-configured limiters
export const apiLimiter = rateLimit({ max: 100, windowMs: 60 * 1000 });
export const authLimiter = rateLimit({ max: 5, windowMs: 15 * 60 * 1000 }); // 5 per 15 min
export const newsletterLimiter = rateLimit({ max: 3, windowMs: 60 * 60 * 1000 }); // 3 per hour

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, timestamps] of requests.entries()) {
    const recent = timestamps.filter(t => t > now - 3600000); // Keep last hour
    if (recent.length === 0) {
      requests.delete(key);
    } else {
      requests.set(key, recent);
    }
  }
}, 300000); // Clean every 5 minutes
