/**
 * Readiness Check Endpoint — honest version.
 * Ready means the app can serve traffic: content loads and at least one
 * published post exists. There is no database or CMS to wait for.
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
      { ready: false, timestamp, version: APP_VERSION, error: String(error?.message || error) },
      { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '10' } }
    );
  }
  const ready = stats.publishedPosts > 0;
  const body = { ready, timestamp, version: APP_VERSION, checks: { content: stats } };
  if (ready) {
    return NextResponse.json(body, { status: 200, headers: { 'Cache-Control': 'no-store' } });
  }
  return NextResponse.json(
    { ...body, message: 'Service not ready — no published posts found' },
    { status: 503, headers: { 'Cache-Control': 'no-store', 'Retry-After': '10' } }
  );
}
