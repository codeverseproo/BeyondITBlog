/**
 * Health Check Endpoint — honest version.
 * This is a static Velite blog: there is no database, no Payload CMS,
 * no Supabase. The old health check "verified" a DATABASE_URL env var
 * that the app never uses, and /api/ready could never return 200.
 * Health here means: the app is up, content loads, and the media
 * registry (if present) is readable.
 */
import { NextResponse } from 'next/server';
import { getContentStats } from '@/src/lib/content';

const APP_VERSION = process.env.APP_VERSION || '1.0.0';

export async function GET() {
  const timestamp = new Date().toISOString();
  let stats;
  try {
    stats = getContentStats();
  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', timestamp, version: APP_VERSION, error: String(error?.message || error), uptime: process.uptime() },
      { status: 503, headers: { 'Cache-Control': 'no-store' } }
    );
  }
  return NextResponse.json(
    { status: 'healthy', timestamp, version: APP_VERSION, checks: { content: stats }, uptime: process.uptime() },
    { status: 200, headers: { 'Cache-Control': 'no-store' } }
  );
}
