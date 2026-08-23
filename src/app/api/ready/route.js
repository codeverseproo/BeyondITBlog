/**
 * Readiness Check Endpoint
 * Returns 200 only if all critical dependencies are ready
 * Returns 503 with details if not ready
 */

import { NextResponse } from 'next/server';

// Application version from environment or package.json
const APP_VERSION = process.env.npm_package_version || process.env.APP_VERSION || '1.0.0';

/**
 * Check database readiness
 * @returns {Promise<{ ready: boolean, latency?: number, error?: string }>}
 */
async function checkDatabaseReadiness() {
  const startTime = Date.now();

  try {
    // Check if Payload CMS database connection is available
    const { getPayload } = await import('@payloadcms/next/utilities');

    const payload = await getPayload({
      config: await import('../../../payload.config.js').then(m => m.default || m.config),
    });

    // Verify database is responsive with a simple query
    await payload.find({
      collection: 'users',
      limit: 1,
      depth: 0,
    });

    const latency = Date.now() - startTime;

    return {
      ready: true,
      latency,
    };
  } catch (error) {
    return {
      ready: false,
      latency: Date.now() - startTime,
      error: error.message,
    };
  }
}

/**
 * Check CMS readiness (if configured)
 * @returns {Promise<{ ready: boolean, error?: string }>}
 */
async function checkCMSReadiness() {
  // If Payload CMS is not configured, skip this check
  if (!process.env.DATABASE_URI && !process.env.MONGODB_URI && !process.env.POSTGRES_URL) {
    return {
      ready: true,
      skipped: true,
      reason: 'External CMS not configured',
    };
  }

  try {
    // CMS readiness is tied to database readiness for this project
    // Payload CMS uses the same database connection
    return {
      ready: true,
    };
  } catch (error) {
    return {
      ready: false,
      error: error.message,
    };
  }
}

/**
 * Check all critical dependencies
 * @returns {Promise<{ ready: boolean, checks: object }>}
 */
async function checkAllDependencies() {
  const checks = {
    database: await checkDatabaseReadiness(),
    cms: await checkCMSReadiness(),
  };

  const allReady = Object.values(checks).every(check => check.ready);

  return {
    ready: allReady,
    checks,
  };
}

/**
 * GET /api/ready
 * Readiness check endpoint for orchestration systems (Kubernetes, etc.)
 */
export async function GET() {
  const timestamp = new Date().toISOString();

  const { ready, checks } = await checkAllDependencies();

  const response = {
    ready,
    timestamp,
    version: APP_VERSION,
    checks,
  };

  if (ready) {
    return NextResponse.json(response, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Type': 'application/json',
      },
    });
  }

  // Return 503 Service Unavailable with details
  return NextResponse.json(
    {
      ...response,
      message: 'Service not ready - critical dependencies unavailable',
    },
    {
      status: 503,
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate',
        'Content-Type': 'application/json',
        'Retry-After': '10',
      },
    }
  );
}
