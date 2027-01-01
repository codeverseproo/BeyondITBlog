// Real-user Core Web Vitals reporting — Phase 13 (plan §3.6).
// No new dependency: native PerformanceObserver, sampled at 10% of
// page views, beacons once per page view (on pagehide) to /api/vitals.
//
// LCP: last largest-contentful-paint entry. CLS: sum of layout-shift
// values without recent input. INP: the maximum event-timing duration
// across interactions — an approximation of the web-vitals INP (which
// groups by interactionId and takes the worst interaction); labelled
// `inp` and good enough to catch regressions, not a lab-grade number.
// Budgets (homepage + article): LCP ≤ 2.5s, CLS ≤ 0.1, INP ≤ 200ms.
// The beacon is log-only storage until a store is added — see
// src/app/api/vitals/route.js.
'use client';

import { useEffect } from 'react';

const SAMPLE_RATE = 0.1;

export default function VitalsReporter() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (Math.random() > SAMPLE_RATE) return;
    if (!('PerformanceObserver' in window)) return;

    let lcp = null;
    let cls = 0;
    let inp = null;
    let sent = false;

    const observers = [];
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last) lcp = Math.round(last.startTime);
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      observers.push(lcpObserver);
    } catch { /* LCP unsupported */ }

    try {
      const clsObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.hadRecentInput) cls += entry.value;
        }
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });
      observers.push(clsObserver);
    } catch { /* CLS unsupported */ }

    try {
      const inpObserver = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (!entry.interactionId) continue;
          const duration = Math.round(entry.duration);
          if (inp === null || duration > inp) inp = duration;
        }
      });
      inpObserver.observe({ type: 'event', buffered: true, durationThreshold: 16 });
      observers.push(inpObserver);
    } catch { /* INP unsupported */ }

    const send = () => {
      if (sent) return;
      sent = true;
      for (const o of observers) {
        try {
          o.disconnect();
        } catch { /* already disconnected */ }
      }
      const payload = JSON.stringify({
        url: window.location.pathname,
        lcp,
        cls: Math.round(cls * 1000) / 1000,
        inp,
        t: Date.now(),
      });
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/vitals', new Blob([payload], { type: 'application/json' }));
        } else {
          fetch('/api/vitals', { method: 'POST', body: payload, keepalive: true }).catch(() => {});
        }
      } catch { /* beacon failed — vitals are best-effort */ }
    };

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') send();
    });
    window.addEventListener('pagehide', send);
    return () => {
      window.removeEventListener('pagehide', send);
      for (const o of observers) {
        try {
          o.disconnect();
        } catch { /* already disconnected */ }
      }
    };
  }, []);

  return null;
}
