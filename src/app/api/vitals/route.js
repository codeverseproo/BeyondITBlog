// Real-user vitals ingestion — Phase 13 (plan §3.6).
// POST /api/vitals { url, lcp, cls, inp, t } — sampled 10% of page
// views by <VitalsReporter /> (native PerformanceObserver).
//
// LOG-ONLY storage: entries are validated and written as structured
// JSON to stdout, where Vercel log drains can query them
// (search: `type=web-vital`). There is no database behind this route
// yet — when one exists, this is the single place to swap the sink.
// Budgets (homepage + article): LCP ≤ 2500ms, CLS ≤ 0.1, INP ≤ 200ms.
// A value over budget is logged with `overBudget: true` so it stands
// out in the logs.
import { NextResponse } from 'next/server';

const BUDGETS = { lcp: 2500, cls: 0.1, inp: 200 };
const MAX_BODY_BYTES = 2048;

function isFiniteNumber(v) {
  return typeof v === 'number' && Number.isFinite(v);
}

export async function POST(request) {
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return new NextResponse(null, { status: 413 });
    }
    const body = JSON.parse(raw);
    if (typeof body !== 'object' || body === null) {
      return new NextResponse(null, { status: 400 });
    }
    const url = typeof body.url === 'string' ? body.url.slice(0, 200) : null;
    if (!url || !url.startsWith('/')) {
      return new NextResponse(null, { status: 400 });
    }
    const lcp = isFiniteNumber(body.lcp) && body.lcp >= 0 && body.lcp <= 60000 ? Math.round(body.lcp) : null;
    const cls = isFiniteNumber(body.cls) && body.cls >= 0 && body.cls <= 10 ? body.cls : null;
    const inp = isFiniteNumber(body.inp) && body.inp >= 0 && body.inp <= 60000 ? Math.round(body.inp) : null;
    if (lcp === null && cls === null && inp === null) {
      return new NextResponse(null, { status: 400 });
    }
    const overBudget =
      (lcp !== null && lcp > BUDGETS.lcp) ||
      (cls !== null && cls > BUDGETS.cls) ||
      (inp !== null && inp > BUDGETS.inp);
    console.info(
      JSON.stringify({ type: 'web-vital', url, lcp, cls, inp, overBudget, t: Date.now() })
    );
    return new NextResponse(null, { status: 204 });
  } catch {
    return new NextResponse(null, { status: 400 });
  }
}
