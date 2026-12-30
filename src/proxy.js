/**
 * Security Headers Proxy for Next.js 16
 * Sets CSP, HSTS, X-Frame-Options, and X-Content-Type-Options headers.
 * Migrated from src/middleware.js (Phase 2): Next 16 deprecates
 * middleware.js in favour of proxy.js. Mechanical rename only —
 * the exported function is now `proxy`, CSP / rate-limit logic and
 * the matcher are untouched.
 */

import { NextResponse } from 'next/server';
import { cspConfig, rateLimiters } from './lib/security.js';

/**
 * Security headers configuration
 */
const securityHeaders = {
  // Content Security Policy
  'Content-Security-Policy': cspConfig.generate(false),

  // HTTP Strict Transport Security
  // max-age: 1 year (31536000 seconds)
  // includeSubDomains: Apply to all subdomains
  // preload: Submit to browser preload lists
  'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',

  // Prevent clickjacking
  'X-Frame-Options': 'DENY',

  // Prevent MIME type sniffing
  'X-Content-Type-Options': 'nosniff',

  // XSS Protection (legacy but still useful for older browsers)
  'X-XSS-Protection': '1; mode=block',

  // Referrer Policy
  'Referrer-Policy': 'strict-origin-when-cross-origin',

  // Permissions Policy (formerly Features Policy)
  'Permissions-Policy': [
    'camera=()',
    'microphone=()',
    'geolocation=()',
    'interest-cohort=()', // Disable FLoC
    'payment=()',
    'usb=()',
    'magnetometer=()',
    'gyroscope=()',
    'accelerometer=()',
  ].join(', '),

  // Cross-Origin policies. Phase 1: COEP: require-corp + CORP:
  // same-origin were REMOVED — they block the cross-origin images/ads
  // this site loads (ucarecdn, Google ads), which carry no CORP header.
  // A static blog gains nothing from cross-origin isolation (no
  // SharedArrayBuffer use). COOP: same-origin is harmless and kept.
  'Cross-Origin-Opener-Policy': 'same-origin',
};

/**
 * Paths that should have relaxed security headers
 * (e.g., OAuth callbacks, webhooks, iframes)
 */
const relaxedPaths = [
  '/api/health',
  '/api/webhooks',
];

/**
 * Check if path should use relaxed security
 * @param {string} pathname - Request path
 * @returns {boolean} Whether path uses relaxed security
 */
function shouldUseRelaxedSecurity(pathname) {
  return relaxedPaths.some(path => pathname.startsWith(path));
}

/**
 * Generate headers based on path
 * @param {string} pathname - Request path
 * @returns {Object} Headers object
 */
function getSecurityHeaders(pathname) {
  if (shouldUseRelaxedSecurity(pathname)) {
    // Return minimal headers for paths that need relaxed security
    return {
      'X-Content-Type-Options': 'nosniff',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
    };
  }

  return securityHeaders;
}

/**
 * Main proxy function
 */
export function proxy(request) {
  const { pathname } = request.nextUrl;

  // Rate limiting for API routes — check() is called ONCE per request.
  // (Previously it was called twice, so every request consumed 2 tokens
  // and the X-RateLimit-Remaining header was off by one.)
  let rateLimitResult = null;
  if (pathname.startsWith('/api/')) {
    rateLimitResult = rateLimiters.api.check(request);

    if (!rateLimitResult.allowed) {
      return new NextResponse(
        JSON.stringify({
          error: 'Too many requests',
          message: 'Rate limit exceeded',
          retryAfter: rateLimitResult.retryAfter,
        }),
        {
          status: 429,
          headers: {
            'Content-Type': 'application/json',
            'Retry-After': String(rateLimitResult.retryAfter),
            'X-RateLimit-Remaining': '0',
            'X-RateLimit-Reset': rateLimitResult.resetAt.toISOString(),
          },
        }
      );
    }
  }

  // Continue with request
  const response = NextResponse.next();

  // Apply security headers
  const headers = getSecurityHeaders(pathname);

  for (const [key, value] of Object.entries(headers)) {
    response.headers.set(key, value);
  }

  // Add rate limit headers for API routes (reusing the single check above)
  if (rateLimitResult) {
    response.headers.set('X-RateLimit-Remaining', String(rateLimitResult.remaining));
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetAt.toISOString());
  }

  return response;
}

/**
 * Configure which paths the proxy runs on
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
