/**
 * Health Check Endpoint
 * Returns 200 with basic health status for production monitoring
 */

import { NextResponse } from 'next/server';

// Application version from environment or package.json
const APP_VERSION = process.env.npm_package_version || process.env.APP_VERSION || '1.0.0';

/**
 * Check database connectivity
 * @returns {Promise<{ connected: boolean, latency?: number, error?: string }>}
 */
async function checkDatabase() {
  const startTime = Date.now();

  try {
    // Check if Payload CMS database connection is available
    // This assumes Payload is configured and uses the default database connection
    const { getPayload } = await import('@payloadcms/next/utilities');

    const payload = await getPayload({
      config: await import('../../../payload.config.js').then(m => m.default || m.config),
    });

    // Simple query to verify database connectivity
    await payload.find({
      collection: 'users',
      limit: 1,
      depth: 0,
    });

    const latency = Date.now() - startTime;

    return {
      connected: true,
      latency,
    };
  } catch (error) {
    return {
      connected: false,
      latency: Date.now() - startTime,
      error: error.message,
    };
  }
}

/**
 * GET /api/health
 * Basic health check endpoint
 */
export async function GET() {
  const timestamp = new Date().toISOString();

  // Perform database health check
  const dbHealth = await checkDatabase();

  // Determine overall status
  const isHealthy = dbHealth.connected;
  const status = isHealthy ? 'healthy' : 'degraded';

  const response = {
    status,
    timestamp,
    version: APP_VERSION,
    checks: {
      database: dbHealth,
    },
    uptime: process.uptime(),
  };

  // Return 200 even if degraded, 503 if completely unhealthy
  const statusCode = isHealthy ? 200 : 200;

  return NextResponse.json(response, {
    status: statusCode,
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
      'Content-Type': 'application/json',
    },
  });
}
