/**
 * Security Utilities for Production
 * Input validation, rate limiting, CSP, sanitization, and secrets rotation
 */

import { z } from 'zod';

// ============================================================================
// 1. INPUT VALIDATION HELPER
// ============================================================================

/**
 * Creates a validated input handler using Zod schemas
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {Object} options - Validation options
 * @param {boolean} options.stripUnknown - Whether to strip unknown keys (default: true)
 * @param {string} options.errorFormat - Error format: 'flat' | 'detailed' (default: 'flat')
 * @returns {Function} Validation function
 */
export function createValidator(schema, options = {}) {
  const { stripUnknown = true, errorFormat = 'flat' } = options;

  return {
    validate(data) {
      const result = schema.safeParse(data);

      if (result.success) {
        return { success: true, data: result.data, errors: null };
      }

      const errors = errorFormat === 'detailed'
        ? result.error.issues.map(issue => ({
            path: issue.path.join('.'),
            message: issue.message,
            code: issue.code,
          }))
        : Object.fromEntries(
            result.error.issues.map(issue => [
              issue.path.join('.') || '_',
              issue.message,
            ])
          );

      return { success: false, data: null, errors };
    },

    parse(data) {
      return schema.parse(data);
    },

    safeParse(data) {
      return schema.safeParse(data);
    },
  };
}

// Common validation schemas
export const commonSchemas = {
  email: z.string().email().max(255),
  password: z.string()
    .min(12, 'Password must be at least 12 characters')
    .max(128, 'Password must not exceed 128 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),

  username: z.string()
    .min(3, 'Username must be at least 3 characters')
    .max(30, 'Username must not exceed 30 characters')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Username can only contain letters, numbers, underscores, and hyphens'),

  id: z.string().uuid(),
  slug: z.string()
    .min(1)
    .max(200)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Invalid slug format'),

  url: z.string().url().max(2048),
  content: z.string().max(100000, 'Content exceeds maximum length'),

  pagination: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
};

// ============================================================================
// 1.5. INPUT VALIDATION HELPER
// ============================================================================

/**
 * Validate input against a Zod schema, throwing ValidationError on failure
 * @param {z.ZodSchema} schema - Zod schema to validate against
 * @param {unknown} input - Input data to validate
 * @returns {z.infer<typeof schema>} Validated data
 * @throws {ValidationError} If validation fails
 */
export function validateInput(schema, input) {
  const result = schema.safeParse(input);
  if (!result.success) {
    const error = new Error('Validation failed');
    error.name = 'ValidationError';
    error.issues = result.error.issues;
    throw error;
  }
  return result.data;
}

/**
 * Sanitization schemas for common forms
 */
export const sanitizationSchemas = {
  contactForm: z.object({
    name: z.string()
      .min(1, 'Name is required')
      .max(100, 'Name too long')
      .regex(/^[a-zA-Z\s'-]+$/, 'Name contains invalid characters'),

    email: z.string()
      .email('Invalid email address')
      .max(255, 'Email too long'),

    message: z.string()
      .min(10, 'Message must be at least 10 characters')
      .max(5000, 'Message exceeds maximum length'),

    botcheck: z.string().max(0).optional(), // Honeypot field - should be empty
  }),
};

// ============================================================================
// 2. RATE LIMITING CONFIGURATION (In-Memory)
// ============================================================================

/**
 * In-memory rate limiter for production use
 * Note: For distributed systems, replace with Redis-based solution
 */
// Extract the client IP for rate-limit keying. Never returns an object.
export function getClientIp(req) {
  if (!req) return "anonymous";
  if (typeof req === "string") return req.split(",")[0].trim() || "anonymous";
  const headers = req.headers;
  const get = (name) => {
    if (!headers) return null;
    if (typeof headers.get === "function") return headers.get(name);
    return headers[name] || headers[name.toLowerCase()] || null;
  };
  const forwarded = get("x-forwarded-for") || get("x-vercel-forwarded-for");
  if (forwarded) return String(forwarded).split(",")[0].trim() || "anonymous";
  const realIp = get("x-real-ip");
  if (realIp) return String(realIp).trim();
  if (req.ip) return String(req.ip);
  return "anonymous";
}

export class RateLimiter {
  constructor(options = {}) {
    this.windowMs = options.windowMs || 60000; // 1 minute default
    this.maxRequests = options.maxRequests || 100;
    // Phase 1: NextRequest has no `.ip` in Next 16, so the old default
    // keyed EVERY visitor as 'anonymous' (one shared bucket). Key on the
    // first x-forwarded-for entry (the platform sets it), then x-real-ip,
    // then req.ip. Accepts a NextRequest, a plain object, or a bare string
    // (the contact route used to pass a string).
    this.keyGenerator = options.keyGenerator || getClientIp;
    this.requests = new Map();
    this.cleanupInterval = setInterval(() => this.cleanup(), this.windowMs);
    if (typeof this.cleanupInterval?.unref === "function") this.cleanupInterval.unref();
  }

  /**
   * Check if request should be rate limited
   * @param {Object} request - Request object with ip property
   * @returns {Object} Rate limit status
   */
  check(request) {
    const key = this.keyGenerator(request);
    const now = Date.now();
    const windowStart = now - this.windowMs;

    let entry = this.requests.get(key);

    if (!entry || entry.timestamp < windowStart) {
      entry = { count: 1, timestamp: now };
      this.requests.set(key, entry);
      return {
        allowed: true,
        remaining: this.maxRequests - 1,
        resetAt: new Date(now + this.windowMs),
        retryAfter: null,
      };
    }

    if (entry.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: new Date(entry.timestamp + this.windowMs),
        retryAfter: Math.ceil((entry.timestamp + this.windowMs - now) / 1000),
      };
    }

    entry.count++;
    this.requests.set(key, entry);

    return {
      allowed: true,
      remaining: this.maxRequests - entry.count,
      resetAt: new Date(entry.timestamp + this.windowMs),
      retryAfter: null,
    };
  }

  /**
   * Reset rate limit for a specific key
   * @param {string} key - Key to reset
   */
  reset(key) {
    this.requests.delete(key);
  }

  /**
   * Clear all rate limit entries
   */
  clear() {
    this.requests.clear();
  }

  /**
   * Cleanup expired entries
   */
  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.requests.entries()) {
      if (entry.timestamp < now - this.windowMs * 2) {
        this.requests.delete(key);
      }
    }
  }

  /**
   * Get current stats
   */
  getStats() {
    return {
      activeKeys: this.requests.size,
      windowMs: this.windowMs,
      maxRequests: this.maxRequests,
    };
  }

  /**
   * Stop cleanup interval
   */
  destroy() {
    clearInterval(this.cleanupInterval);
  }
}

// Pre-configured rate limiters for common use cases
export const rateLimiters = {
  // General API rate limiting
  api: new RateLimiter({ windowMs: 60000, maxRequests: 100 }),

  // Authentication endpoints (stricter)
  auth: new RateLimiter({ windowMs: 900000, maxRequests: 10 }), // 15 min, 10 attempts

  // Password reset (very strict)
  passwordReset: new RateLimiter({ windowMs: 3600000, maxRequests: 3 }), // 1 hour, 3 attempts

  // Form submissions (anti-spam)
  formSubmission: new RateLimiter({ windowMs: 900000, maxRequests: 10 }), // 15 min, 10 submissions

  // Content creation
  contentCreation: new RateLimiter({ windowMs: 60000, maxRequests: 20 }),

  // Search endpoints
  search: new RateLimiter({ windowMs: 60000, maxRequests: 30 }),
};

// ============================================================================
// 3. CSP HEADERS CONFIGURATION
// ============================================================================

/**
 * Content Security Policy configuration
 */
export const cspConfig = {
  // Report URI for CSP violations
  reportUri: process.env.CSP_REPORT_URI || null,

  // Directives
  directives: {
    'default-src': ["'self'"],

    // Phase 1: this is the ONE CSP for the site (next.config.js no longer
    // sets one — see next.config.js). It must allow every host the site
    // actually loads, or analytics/ads break silently.
    // Merge (working-adx): the working-adx CSP in next.config.js
    // allow-listed the full Google Ad Manager / AdX / Funding Choices
    // domain set. Those hosts are added here — the revamp CSP in
    // security.js is the ONE CSP now, so omitting them would break ads.
    // api.web3forms.com is deliberately NOT restored: the contact form
    // posts server-side in the revamp.
    'script-src': [
      "'self'",
      "'unsafe-inline'", // Required by Next.js inline scripts
      "'wasm-unsafe-eval'", // GPT (working-adx CSP had this)
      'https://www.googletagmanager.com',
      'https://*.googletagmanager.com',
      'https://www.google-analytics.com',
      'https://*.google-analytics.com',
      'https://pagead2.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://securepubads.g.doubleclick.net',
      'https://*.g.doubleclick.net',
      'https://*.googletagservices.com',
      'https://*.googleadservices.com',
      'https://*.google.com',
      'https://tpc.googlesyndication.com',
      'https://fundingchoicesmessages.google.com',
      'https://ep1.adtrafficquality.google',
      'https://ep2.adtrafficquality.google',
      'https://cdn.jsdelivr.net',
      'https://unpkg.com',
      // Phase 14: Cloudflare Web Analytics (enabled on the Cloudflare
      // zone — the edge injects beacon.min.js into every page).
      // PageSpeed Insights 1 Jan 2027 logged a CSP violation for it
      // ("blocked by script-src-elem"); allow-listing the beacon host
      // is the fix, not removing analytics the site intentionally
      // runs. The beacon also reports back to the same host, so it
      // is allow-listed in connect-src below as well.
      'https://static.cloudflareinsights.com',
    ],

    'script-src-attr': ["'none'"],

    'script-src-elem': [
      "'self'",
      "'unsafe-inline'",
      "'wasm-unsafe-eval'",
      'https://www.googletagmanager.com',
      'https://*.googletagmanager.com',
      'https://www.google-analytics.com',
      'https://*.google-analytics.com',
      'https://pagead2.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://securepubads.g.doubleclick.net',
      'https://*.g.doubleclick.net',
      'https://*.googletagservices.com',
      'https://*.googleadservices.com',
      'https://*.google.com',
      'https://tpc.googlesyndication.com',
      'https://fundingchoicesmessages.google.com',
      'https://ep1.adtrafficquality.google',
      'https://ep2.adtrafficquality.google',
      'https://cdn.jsdelivr.net',
      'https://unpkg.com',
      // Phase 14: Cloudflare Web Analytics beacon (see script-src).
      'https://static.cloudflareinsights.com',
    ],

    'style-src': [
      "'self'",
      "'unsafe-inline'", // Often needed for CSS-in-JS
      'https://fonts.googleapis.com',
    ],

    'img-src': [
      "'self'",
      'data:',
      'blob:',
      'https:', // Allow HTTPS images (ad creatives — article images are
      // local since Phase 13, but ad slots still load remote creatives)
    ],

    'font-src': [
      "'self'",
      'data:',
      'https://fonts.gstatic.com',
    ],

    'connect-src': [
      "'self'",
      'https://www.google-analytics.com',
      'https://*.google-analytics.com',
      'https://*.analytics.google.com',
      'https://www.googletagmanager.com',
      'https://*.googletagmanager.com',
      'https://api.beehiiv.com',
      'https://pagead2.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://*.doubleclick.net',
      'https://*.google.com',
      'https://ep1.adtrafficquality.google',
      'https://ep2.adtrafficquality.google',
      'https://fundingchoicesmessages.google.com',
      'https://cdn.jsdelivr.net',
      'https://unpkg.com',
      // Phase 14: Cloudflare Web Analytics beacon reports here.
      'https://static.cloudflareinsights.com',
    ],

    'media-src': [
      "'self'",
      'blob:',
    ],

    'object-src': ["'none'"],

    'frame-src': [
      "'self'",
      'https://googleads.g.doubleclick.net',
      'https://*.doubleclick.net',
      'https://tpc.googlesyndication.com',
      'https://*.googlesyndication.com',
      'https://www.google.com',
      'https://fundingchoicesmessages.google.com',
      'https://ep1.adtrafficquality.google',
      'https://ep2.adtrafficquality.google',
    ],

    'worker-src': ["'self'", 'blob:'],

    'frame-ancestors': ["'none'"],

    'form-action': ["'self'"],

    'base-uri': ["'self'"],

    'upgrade-insecure-requests': [],
  },

  // Generate CSP header value
  generate(reportOnly = false) {
    const directives = Object.entries(this.directives)
      .map(([directive, values]) => {
        if (values.length === 0) {
          return directive;
        }
        return `${directive} ${values.join(' ')}`;
      })
      .join('; ');

    let csp = directives;

    if (this.reportUri) {
      csp += `; report-uri ${this.reportUri}`;
    }

    return csp;
  },

  // Get headers object for Next.js
  getHeaders(reportOnly = false) {
    const cspValue = this.generate(reportOnly);
    return {
      [reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy']: cspValue,
    };
  },
};

// ============================================================================
// 4. CONTENT SANITIZATION HELPER
// ============================================================================

/**
 * HTML entity encoding map
 */
const HTML_ENTITIES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#x27;',
  '/': '&#x2F;',
  '`': '&#x60;',
  '=': '&#x3D;',
};

/**
 * Sanitize content for safe output
 */
export const sanitizer = {
  /**
   * Escape HTML special characters
   * @param {string} str - String to escape
   * @returns {string} Escaped string
   */
  escapeHtml(str) {
    if (typeof str !== 'string') {
      return '';
    }
    return str.replace(/[&<>"'`=/]/g, char => HTML_ENTITIES[char]);
  },

  /**
   * Strip HTML tags from string
   * @param {string} str - String to strip
   * @returns {string} Stripped string
   */
  stripHtml(str) {
    if (typeof str !== 'string') {
      return '';
    }
    return str.replace(/<[^>]*>/g, '');
  },

  /**
   * Sanitize object recursively
   * @param {any} obj - Object to sanitize
   * @param {number} depth - Current depth (for circular reference protection)
   * @returns {any} Sanitized object
   */
  sanitizeObject(obj, depth = 0) {
    if (depth > 100) {
      return null; // Prevent circular reference issues
    }

    if (obj === null || obj === undefined) {
      return obj;
    }

    if (typeof obj === 'string') {
      return this.escapeHtml(obj);
    }

    if (typeof obj === 'number' || typeof obj === 'boolean') {
      return obj;
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.sanitizeObject(item, depth + 1));
    }

    if (typeof obj === 'object') {
      const sanitized = {};
      for (const [key, value] of Object.entries(obj)) {
        const sanitizedKey = this.escapeHtml(key);
        sanitized[sanitizedKey] = this.sanitizeObject(value, depth + 1);
      }
      return sanitized;
    }

    return obj;
  },

  /**
   * Sanitize URL for safe redirect
   * @param {string} url - URL to sanitize
   * @param {string[]} allowedDomains - Allowed domains
   * @returns {string|null} Sanitized URL or null if invalid
   */
  sanitizeRedirectUrl(url, allowedDomains = []) {
    if (!url || typeof url !== 'string') {
      return null;
    }

    try {
      // Handle relative URLs
      if (url.startsWith('/')) {
        return url;
      }

      const parsed = new URL(url);

      // Only allow https (or http in development)
      if (parsed.protocol !== 'https:' &&
          (parsed.protocol !== 'http:' || process.env.NODE_ENV !== 'development')) {
        return null;
      }

      // Check against allowed domains
      if (allowedDomains.length > 0 &&
          !allowedDomains.some(domain => parsed.hostname === domain ||
            parsed.hostname.endsWith(`.${domain}`))) {
        return null;
      }

      return parsed.toString();
    } catch {
      return null;
    }
  },

  /**
   * Sanitize filename for safe filesystem use
   * @param {string} filename - Filename to sanitize
   * @param {Object} options - Options
   * @returns {string} Sanitized filename
   */
  sanitizeFilename(filename, options = {}) {
    const { maxLength = 255, allowExtension = true } = options;

    if (!filename || typeof filename !== 'string') {
      return '';
    }

    // Remove path components
    let sanitized = filename.replace(/^.*[\/\\]/, '');

    // Remove null bytes and other dangerous characters
    sanitized = sanitized.replace(/[\x00-\x1f\x7f]/g, '');

    // Remove special characters that could be problematic
    sanitized = sanitized.replace(/[<>:"|?*\x00-\x1f]/g, '_');

    // Truncate to max length while preserving extension
    if (sanitized.length > maxLength) {
      if (allowExtension) {
        const ext = sanitized.lastIndexOf('.');
        if (ext > 0 && sanitized.length - ext < 10) {
          const name = sanitized.substring(0, ext);
          const extension = sanitized.substring(ext);
          sanitized = name.substring(0, maxLength - extension.length) + extension;
        } else {
          sanitized = sanitized.substring(0, maxLength);
        }
      } else {
        sanitized = sanitized.substring(0, maxLength);
      }
    }

    return sanitized || 'unnamed';
  },
};

// ============================================================================
// 5. SECRETS ROTATION CHECK UTILITY
// ============================================================================

/**
 * Secrets rotation status checker
 */
export class SecretsRotationChecker {
  constructor() {
    this.secrets = new Map();
    this.rotationPolicies = new Map();
  }

  /**
   * Register a secret for rotation tracking
   * @param {string} name - Secret name
   * @param {Object} config - Secret configuration
   */
  register(name, config) {
    const {
      lastRotated = Date.now(),
      maxAge = 90 * 24 * 60 * 60 * 1000, // 90 days default
      warningThreshold = 0.8, // Warn at 80% of max age
      critical = false,
    } = config;

    this.secrets.set(name, {
      lastRotated,
      maxAge,
      warningThreshold,
      critical,
    });
  }

  /**
   * Set rotation policy for a secret type
   * @param {string} type - Secret type
   * @param {Object} policy - Rotation policy
   */
  setPolicy(type, policy) {
    this.rotationPolicies.set(type, policy);
  }

  /**
   * Check rotation status for a secret
   * @param {string} name - Secret name
   * @returns {Object} Rotation status
   */
  checkSecret(name) {
    const secret = this.secrets.get(name);

    if (!secret) {
      return { status: 'unknown', message: 'Secret not registered' };
    }

    const now = Date.now();
    const age = now - secret.lastRotated;
    const maxAge = secret.maxAge;
    const ageRatio = age / maxAge;
    const daysUntilExpiry = Math.ceil((maxAge - age) / (24 * 60 * 60 * 1000));

    if (age >= maxAge) {
      return {
        status: 'expired',
        severity: 'critical',
        message: `Secret '${name}' has exceeded maximum age of ${Math.ceil(maxAge / (24 * 60 * 60 * 1000))} days`,
        daysUntilExpiry: 0,
        lastRotated: new Date(secret.lastRotated),
        shouldRotate: true,
      };
    }

    if (ageRatio >= secret.warningThreshold) {
      return {
        status: 'warning',
        severity: secret.critical ? 'high' : 'medium',
        message: `Secret '${name}' should be rotated within ${daysUntilExpiry} days`,
        daysUntilExpiry,
        lastRotated: new Date(secret.lastRotated),
        shouldRotate: false,
      };
    }

    return {
      status: 'ok',
      severity: 'info',
      message: `Secret '${name}' is within rotation schedule`,
      daysUntilExpiry,
      lastRotated: new Date(secret.lastRotated),
      shouldRotate: false,
    };
  }

  /**
   * Check all registered secrets
   * @returns {Object} Summary of all secrets
   */
  checkAll() {
    const results = {};
    let criticalCount = 0;
    let warningCount = 0;

    for (const name of this.secrets.keys()) {
      const status = this.checkSecret(name);
      results[name] = status;

      if (status.status === 'expired') {
        criticalCount++;
      } else if (status.status === 'warning') {
        warningCount++;
      }
    }

    return {
      secrets: results,
      summary: {
        total: this.secrets.size,
        ok: this.secrets.size - criticalCount - warningCount,
        warning: warningCount,
        critical: criticalCount,
        anyNeedsRotation: criticalCount > 0,
      },
      recommendations: this.generateRecommendations(results),
    };
  }

  /**
   * Generate recommendations for secrets needing attention
   * @param {Object} results - Check results
   * @returns {string[]} Recommendations
   */
  generateRecommendations(results) {
    const recommendations = [];

    for (const [name, status] of Object.entries(results)) {
      if (status.status === 'expired') {
        recommendations.push(`URGENT: Rotate '${name}' immediately - it has exceeded its maximum age`);
      } else if (status.status === 'warning') {
        recommendations.push(`Schedule rotation for '${name}' within ${status.daysUntilExpiry} days`);
      }
    }

    return recommendations;
  }

  /**
   * Mark a secret as rotated
   * @param {string} name - Secret name
   */
  markRotated(name) {
    const secret = this.secrets.get(name);
    if (secret) {
      secret.lastRotated = Date.now();
      this.secrets.set(name, secret);
    }
  }

  /**
   * Get configuration for environment variables check
   */
  static getEnvironmentSecretsConfig() {
    return {
      // Database credentials
      DATABASE_URL: { maxAge: 90 * 24 * 60 * 60 * 1000, critical: true },

      // Authentication secrets
      JWT_SECRET: { maxAge: 30 * 24 * 60 * 60 * 1000, critical: true },
      SESSION_SECRET: { maxAge: 30 * 24 * 60 * 60 * 1000, critical: true },
      NEXTAUTH_SECRET: { maxAge: 30 * 24 * 60 * 60 * 1000, critical: true },

      // API keys
      API_KEY: { maxAge: 90 * 24 * 60 * 60 * 1000 },

      // Third-party service tokens
      SMTP_PASSWORD: { maxAge: 180 * 24 * 60 * 60 * 1000 },
      OAUTH_CLIENT_SECRET: { maxAge: 365 * 24 * 60 * 60 * 1000 },

      // Encryption keys
      ENCRYPTION_KEY: { maxAge: 365 * 24 * 60 * 60 * 1000, critical: true },
    };
  }

  /**
   * Create checker with standard environment secrets
   */
  static createDefault() {
    const checker = new SecretsRotationChecker();
    const configs = this.getEnvironmentSecretsConfig();

    for (const [name, config] of Object.entries(configs)) {
      // Only register if the secret exists in environment
      if (process.env[name] || process.env[name + '_ROTATED_AT']) {
        const rotatedAt = process.env[name + '_ROTATED_AT'];
        checker.register(name, {
          ...config,
          lastRotated: rotatedAt ? parseInt(rotatedAt, 10) : Date.now(),
        });
      }
    }

    return checker;
  }
}

// Export singleton instance for convenience
export const secretsChecker = SecretsRotationChecker.createDefault();

// ============================================================================
// EXPORT ALL
// ============================================================================

export default {
  createValidator,
  commonSchemas,
  validateInput,
  sanitizationSchemas,
  RateLimiter,
  rateLimiters,
  cspConfig,
  sanitizer,
  SecretsRotationChecker,
  secretsChecker,
};
