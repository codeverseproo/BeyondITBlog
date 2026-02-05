# Core Web Vitals Baseline and Governance

## Service level objectives (mobile p75)
- LCP: <= 2.5s
- INP: <= 200ms
- CLS: <= 0.10

## Route budgets
- `/`: JS <= 220KB (compressed), LCP <= 2.3s, CLS <= 0.08
- `/blogs/[slug]`: JS <= 260KB (compressed), LCP <= 2.5s, CLS <= 0.10
- `/categories/[slug]`: JS <= 230KB (compressed), LCP <= 2.4s, CLS <= 0.08

## Third-party governance
- All ad and analytics scripts must use `next/script`.
- Non-critical scripts default to `lazyOnload`.
- Only one LCP image may use `priority` per route.

## Release guardrails
1. Run Lighthouse CI against homepage and representative blog/category pages.
2. Block PRs when any budget regresses above tolerance:
   - LCP +150ms
   - CLS +0.03
   - TBT +100ms
3. Track weekly p75 values and assign an owner for regressions.

## Runbook
1. Detect regression in CI or Vercel Speed Insights.
2. Attribute to template + script + ad density.
3. Roll back non-critical script/ad changes first.
4. Validate recovery in production telemetry.
