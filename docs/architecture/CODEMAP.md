# BeyondITBlog — Codemap

> Observed state as of 2026-08-26. Every figure in this document came from a command
> run against the working tree, not from inference. Commands are cited so any claim
> can be re-verified.

## 1. What this application is

A Next.js 16 (App Router) statically-generated technical blog. 164 MDX articles are
compiled at build time by Velite into a single JSON bundle, which the route layer reads
to render 201 static pages. Revenue comes from Google Publisher Tag / AdSense ad slots
injected into article bodies; the newsletter runs on Beehiiv; view counts run on
Supabase; the contact form proxies Web3Forms.

The application **builds and works**. `npm run build` exits 0 and generates 201 static
pages. The problems documented here are in the engineering system around the code —
the gates, the type safety, the structure — not in whether the site functions.

## 2. Scale

| Measure | Value | Source |
|---|---|---|
| Source modules (`.js`/`.jsx`) | 113 | `find src` |
| Source LOC | ~11,000 | `wc -l` |
| Test files | 11 | `find test` |
| Test LOC | ~9,044 | `wc -l` |
| MDX articles | 164 | `find content -name '*.mdx'` |
| Static pages generated | 201 | build output |
| Client components (`'use client'`) | 43 | `grep -rl` |
| Server components | 70 | derived |
| Commits | 325 | `git rev-list --count HEAD` |
| Generated content bundle | 6.8 MB | `.velite/generated/blogs.json` |

## 3. Layer map

```
CONTENT          content/blogs/**/index.mdx  (164 articles, 165 dirs)
   │
   │  velite.config.js
   │    zod-ish schema: title, publishedAt, updatedAt, description, image,
   │                    isPublished, author, tags, body(mdx), toc, slug
   │    transform: adds url + readingTime, rewrites image /static -> /blogs
   │    remark: gfm | rehype: slug, autolink-headings, pretty-code(github-dark)
   ▼
GENERATED        .velite/generated/blogs.json   6.8 MB
                 .velite/generated/index.d.ts   (types already emitted)
   │
   │  imported by 8 modules — 2 of them are 'use client'   [RISK-01]
   ▼
BUILD            next.config.js
                   withBundleAnalyzer( withPWA( nextConfig ) )
                   PWA: @ducanh2912/next-pwa, disabled in dev
                   headers(): asset caching + security headers   [SEC-01]
                   redirects(): 1 legacy article -> /
                   experimental.optimizePackageImports
                   images: avif/webp, 3 ucarecdn remote patterns
                   turbopack: {} (silences Next 16 warning)
                   webpack: VeliteWebpackPlugin on beforeCompile
   ▼
EDGE             src/middleware.js  (154 LOC)
                   matcher: everything except _next/static, _next/image,
                            favicon.ico, public/
                   rate limits /api/*                            [SEC-02][SEC-03]
                   sets CSP, HSTS, X-Frame-Options, COEP/COOP/CORP  [SEC-01][SEC-04]
   ▼
ROUTES           src/app/**
   pages   /                              app/page.js
           /blogs/[slug]                  app/blogs/[slug]/page.js      296 LOC
           /categories/[slug]             app/categories/[slug]/page.js
           /newsletter                    app/newsletter/page.js        213 LOC
           /pricing  /sponsor  /tools
           (about)/about  /contactus  /disclaimer  /privacy-policy  /terms
           not-found
   api     POST /api/contact              100 LOC   Web3Forms proxy
           POST /api/newsletter            68 LOC   Beehiiv        [tested]
           GET  /api/newsletter-stats      18 LOC
           GET  /api/health                85 LOC
           GET  /api/ready                137 LOC
   ▼
COMPONENTS       113 modules across 14 domains
   ▼
LIB              config 539 · security 744 · resilience 363
                 observability 378 · logger 178 · beehiiv
UTILS            siteMetaData · slug · index · generate-rss
                 googleIndexing · indexingLogger · SignalManager
HOOKS            src/hooks/ (1)  +  src/components/Hooks/ (4)     [STR-05]
```

## 4. LOC by directory

Descending. `src/lib` carries 21% of all source LOC in 6 files.

| Directory | Files | LOC |
|---|---:|---:|
| `src/lib` | 6 | 2291 |
| `src/components/Blog` | 28 | 1716 |
| `src/components/Home` | 14 | 859 |
| `src/app/(about)/terms` | 2 | 555 |
| `src/components` (root) | 3 | 539 |
| `src/components/algoviz/finance` | 3 | 511 |
| `src/components/ads` | 5 | 403 |
| `src/utils` | 7 | 353 |
| `src/app` (root) | 4 | 308 |
| `src/app/blogs/[slug]` | 1 | 296 |
| `src/components/Hooks` | 4 | 223 |
| `src/app/(about)/privacy-policy` | 1 | 223 |
| `src/app/newsletter` | 1 | 213 |
| `src/components/Header` | 2 | 203 |
| `src/components/Footer` | 2 | 202 |
| `src/app/sponsor` | 1 | 196 |
| `src/app/tools` | 1 | 166 |
| `src/components/Contact` | 3 | 159 |
| `src/middleware.js` | 1 | 154 |
| `src/app/(about)/contactus` | 2 | 144 |
| `src/app/api/ready` | 1 | 137 |
| `src/app/pricing` | 1 | 135 |
| `src/components/Newsletter` | 1 | 123 |
| `src/components/MDX` | 2 | 105 |
| `src/app/(about)/disclaimer` | 1 | 104 |
| `src/app/api/contact` | 1 | 100 |
| remaining 12 dirs | 12 | < 90 each |

## 5. Files over the 300-LOC cap

### Source (5 files)

| File | LOC | Responsibilities it currently mixes |
|---|---:|---|
| `src/lib/security.js` | 744 | validator factory, common schemas, sanitization schemas, `RateLimiter`, rate-limiter registry, CSP builder, HTML-entity table, `sanitizer`, `SecretsRotationChecker` |
| `src/lib/config.js` | 539 | 7 typedef blocks, 4 env helpers, 3 env predicates, 8 config objects, `validateConfig`, `getConfigSummary` |
| `src/components/Icons.js` | 439 | one flat module of unrelated inline SVG components |
| `src/lib/observability.js` | 378 | correlation IDs, `RequestTimer`, error tracking wrapper, observability wrapper, tracked operations, error sanitizer |
| `src/lib/resilience.js` | 363 | `retryWithBackoff`, `CircuitBreaker`, `CircuitOpenError`, `TimeoutError`, `withTimeout`, `resilientExecute`, wrapper factory |

### Test / scripts (10 files)

| File | LOC |
|---|---:|
| `test/resilience.test.js` | 1445 |
| `test/security.test.js` | 1222 |
| `test/components/InArticleAd.test.jsx` | 991 |
| `test/components/HeaderAd.test.jsx` | 918 |
| `test/api/newsletter.test.js` | 902 |
| `test/components/ads/FirstPartyData.test.jsx` | 785 |
| `test/components/AdInjector.test.jsx` | 758 |
| `test/components/GoogleAdProvider.test.jsx` | 752 |
| `test/components/FirstPartyData.test.jsx` | 644 |
| `test/components/SidebarAd.test.jsx` | 563 |

## 6. Test coverage — measured surface

`npx vitest run --dir test --coverage` reports:

```
Statements   : 92.44% ( 502/543 )
Branches     : 87.78% ( 309/352 )
Functions    : 95.04% ( 115/121 )
Lines        : 92.80% ( 477/514 )
```

Those percentages describe **9 of 113 modules**. `coverage.all` is not enabled in
`vitest.config.js`, so the 104 modules no test imports are absent from the denominator.
514 measured lines against ~11,000 source lines means real tree coverage is
approximately **4.3% of lines**.

### The 9 modules actually measured

`src/app/api/newsletter/route.js` · `src/components/ads/FirstPartyData.jsx` ·
`src/components/ads/GoogleAdProvider.jsx` · `src/components/ads/HeaderAd.jsx` ·
`src/components/ads/InArticleAd.jsx` · `src/components/ads/SidebarAd.jsx` ·
`src/components/Blog/AdInjector.jsx` · `src/lib/resilience.js` · `src/lib/security.js`

### Entirely untested subsystems

`src/middleware.js` · `src/lib/config.js` · `src/lib/logger.js` ·
`src/lib/observability.js` · `src/lib/beehiiv.js` · all 7 `src/utils/*` ·
all 5 `src/hooks` + `src/components/Hooks` · all 14 `Home/` components ·
27 of 28 `Blog/` components · all `About/` `algoviz/` `Contact/` `Elements/`
`Footer/` `Header/` `MDX/` `Newsletter/` `SEO/` · 4 of 5 API routes · every page route

## 7. External dependencies at runtime

| Service | Entry point | Notes |
|---|---|---|
| Beehiiv | `src/lib/beehiiv.js`, `api/newsletter`, `api/newsletter-stats` | server-side, keyed |
| Supabase | `src/components/Blog/ViewCounter.js` | **client-side** `createClient` with `NEXT_PUBLIC_*` anon key, calls `.rpc("increment")` — a browser-reachable write path |
| Web3Forms | `src/app/api/contact/route.js` | proxied server-side |
| Google Indexing API | `src/utils/googleIndexing.js` | service-account credentials |
| GPT / AdSense | `src/components/ads/GoogleAdProvider.jsx` | ad revenue path |

## 8. Deployment

Three separate Azure Static Web Apps workflows target the same `master` branch with
**conflicting configuration**:

| Workflow | `app_location` | `output_location` |
|---|---|---|
| `azure-static-web-apps-gray-field-0aaf78910.yml` | `/` | `.next` |
| `azure-static-web-apps-kind-plant-0e951bb10.yml` | `/public` | `.next` |
| `azure-static-web-apps-nice-sea-00f006110.yml` | `/` | `""` |

All three use `submodules: true`, which interacts with [STR-02] below.

## 9. Findings register

Severity: **S1** breaks a guarantee in production or hides truth from the team ·
**S2** real defect or standards violation · **S3** hygiene.

### Gate integrity

| ID | S | Finding | Evidence |
|---|---|---|---|
| GATE-01 | S1 | `npm run lint` **exits 1 and has never linted anything**. `next lint` was removed in Next.js 16; the CLI reads `lint` as a directory argument. Error: `Invalid project directory provided, no such directory: <root>/lint`. Next installed: 16.3.2. | `npm run lint; echo $?` |
| GATE-02 | S1 | CI masks the break: `ci.yml` runs `npm run lint \|\| true` **and** `continue-on-error: true`. Coverage is masked the same way. A gate that cannot fail is not a gate. | `.github/workflows/ci.yml` |
| GATE-03 | S1 | Coverage gate measures 8% of the tree while reporting 92.44%. `coverage.all` unset. Thresholds (lines 60 / functions 60 / branches 50 / statements 60) are satisfied by 9 files. | `coverage/lcov.info` — 9 `SF:` entries |
| GATE-04 | S1 | **CI has failed on all 8 most recent pushes to `master`** — both the `CI` and `Lint Commit Messages` workflows. | `gh run list --limit 8` |
| GATE-05 | S2 | `npm test` exits 1. 572 tests pass, but 4 test files fail and 8–9 unhandled rejections are raised. | `npm test; echo $?` |
| GATE-06 | S2 | vitest has no `include`, so it collects OMC skill fixtures from `.agents/skills/**/tests/*.test.mjs` and `.claude/skills/**` — untracked, unrelated to the product. Those are the 4 failing files. | test output |
| GATE-07 | S2 | The 8 unhandled rejections are real product-test debt in `test/resilience.test.js` — unawaited promises around `CircuitOpenError` and `TimeoutError`. They persist when the fixture leak is excluded. | `vitest run --dir test` |
| GATE-08 | S3 | `vitest.config.js` uses ESM syntax but loads as CommonJS; `package.json` has no `"type": "module"`. Warning on every run. | vitest warning |

### Security

| ID | S | Finding | Evidence |
|---|---|---|---|
| SEC-01 | S1 | **CSP is defined in two places with contradictory values.** `next.config.js` sets `default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; script-src * 'unsafe-inline' 'unsafe-eval' ...` — a wildcard policy giving no XSS protection. `src/middleware.js` separately sets `cspConfig.generate(false)` from `src/lib/security.js`. Both target `/(.*)`. Two sources of truth for the most important header, and the permissive one covers paths middleware skips. | `next.config.js` headers(); `src/middleware.js` |
| SEC-02 | S2 | **The rate limiter is consumed twice per request.** `middleware.js` calls `rateLimiters.api.check(request)` once to decide the 429, then again to populate `X-RateLimit-Remaining`. Each call consumes a token, so the effective limit is half the configured value and the header is stale by one. | `src/middleware.js` |
| SEC-03 | S2 | `RateLimiter` holds counters in process memory (`src/lib/security.js:140`). Azure Static Web Apps and Vercel run many short-lived instances, so the limit is per-instance, not global, and will not hold under real abuse. | `src/lib/security.js` |
| SEC-04 | S2 | `Cross-Origin-Embedder-Policy: require-corp` in middleware blocks cross-origin frames that do not send CORP headers, which includes Google Publisher Tag / AdSense frames. On an ad-monetized site this is a revenue risk. | `src/middleware.js` |
| SEC-05 | S2 | Supabase anon key is used client-side to call an `increment` RPC (`ViewCounter.js`). Any visitor can replay that write. | `src/components/Blog/ViewCounter.js` |
| SEC-06 | S3 | 26 `console.*` calls remain in `src` after commit `6902b31` "remove all console.log anti-patterns (Principle 6)". Several were neutralised by commenting them out rather than routed through the `src/lib/logger.js` that already exists. | `grep -rnE 'console\.' src` |

### Structure

| ID | S | Finding | Evidence |
|---|---|---|---|
| STR-01 | S1 | **Two incompatible `@` alias conventions coexist.** `jsconfig.json` maps `@/*` → `./*`, so source imports read `@/src/utils/...`. `vitest.config.js` maps `@` → `./src`, so tests import `@/components/...`. The same prefix means two different roots depending on which tool resolves it; neither can resolve the other's style. Every new file is a coin flip. | `jsconfig.json`; `vitest.config.js`; import grep |
| STR-02 | S2 | `reado-ghost` is tracked as a gitlink (mode `160000`) with **no `.gitmodules`** — a phantom submodule. Fresh clones get an empty directory; all three Azure workflows pass `submodules: true`. Currently shows as modified. | `git ls-files -s reado-ghost` |
| STR-03 | S2 | 15 files exceed the 300-LOC cap (5 source, 10 test/scripts). See §5. | `wc -l` |
| STR-04 | S2 | `generate-rss` exists three times: `scripts/generate-rss.js` (51), `scripts/generate-rss.mjs` (69), `src/utils/generate-rss.js` (50). Only the `.mjs` is wired into `npm run build`. | `wc -l` |
| STR-05 | S2 | Hooks live in two locations: `src/hooks/` (1 file) and `src/components/Hooks/` (4 files). | `ls` |
| STR-06 | S2 | `FirstPartyData.test.jsx` exists twice — `test/components/` (644 LOC) and `test/components/ads/` (785 LOC) — near-duplicate suites for one component. | `find test` |
| STR-07 | S2 | Legal content is duplicated: 158 KB of root `*.html` (`privacy-policy.html`, `privacy-policy-content.html`, `terms-and-conditions.html`, `terms-and-conditions-content.html`, `disclaimer-content.html`) against the JS implementations in `src/app/(about)/*`, themselves 882 LOC with copy embedded in components. | `ls -la *.html` |
| STR-08 | S3 | Dead and stray files: `src/app/(about)/contactus/page - Copy.js`, `.velite.bak.1779017412/` (2.3 MB), `build_new.log`, `build_old.log`, `table_new.txt`, `table_old.txt`, `audit_tags.py`, `check_eng.py`, `check_tags.py`. | `ls` |
| STR-09 | S3 | 18 markdown files in the repository root, 7 of them overlapping `AD_*` reports. | `ls *.md` |
| STR-10 | S2 | **`README.md` is 4 bytes** — the literal text `hi`. | `cat README.md` |
| STR-11 | S2 | Env drift: `DATABASE_URL` and `SITE_URL` are read by source but absent from `.env.example`; `NEXT_PUBLIC_SITE_URL` and `WEBHOOK_SECRET` are documented but unread. | `grep process.env` vs `.env.example` |
| STR-12 | S2 | Three Azure workflows deploy the same branch with conflicting `app_location` / `output_location`. See §8. | `.github/workflows/` |

### Performance

| ID | S | Finding | Evidence |
|---|---|---|---|
| RISK-01 | S2 | `.velite/generated/blogs.json` is **6.8 MB** and is imported by 8 modules, two of which are `'use client'` (`Blog/SearchWrapper.js`, `Blog/RelatedPosts.js`). Unless narrowed server-side, article bodies reach the client bundle. The repo tracks Core Web Vitals (`lighthouserc.json`, `docs/performance/cwv-baseline.md`), so this is measurable. | `ls -la .velite/generated`; `grep -rl` |

### History

| ID | S | Finding | Evidence |
|---|---|---|---|
| HIST-01 | S2 | Mixed-concern commits. `5e0e47e` "fix: remove console.log from FirstPartyData.jsx" carries **+14,744 / −10,613 across 20 files**. `79ca356` "docs: add CHANGELOG and CONTRIBUTING" changed **2,578 files / −682,335 lines** (a build directory committed then removed). | `git log --shortstat` |
| HIST-02 | S3 | Non-descriptive commit subjects in history: `aws` ×11, `test`, `guardrail`, `admixture`, `aws fix`. Conventional-commit discipline starts only around `79ca356`. | `git log --oneline` |
| HIST-03 | S1 | **`TECHNICAL_DEBT.md` contradicts itself and the code.** TD-004's row and detail block both read `Open`, while the metrics block reads `Open Items: 0` and Payment History records TD-004 as paid. The document concludes "🎉 ALL TECHNICAL DEBT RESOLVED" while lint has never run, tests exit 1, and CI is red on every recent push. | `TECHNICAL_DEBT.md` vs observed gates |

## 10. Verified-good baseline

Worth stating plainly, because the refactor must not regress it:

- `npm run build` exits **0**; 201 static pages generate; compile 4.7s
- `next-sitemap` and RSS generation both succeed
- 572 tests genuinely pass
- Velite already emits `index.d.ts`, so content types exist for the TypeScript migration
- Conventional-commit tooling (`.commitlintrc.json`) is configured correctly, with a sensible `type-enum` and a 72-char header cap
- `next.config.js` already sets long-lived immutable caching for assets and avif/webp image formats

## 11. Re-verification commands

```bash
npm run build; echo "build=$?"          # expect 0
npm run lint;  echo "lint=$?"           # expect 1 until GATE-01 fixed
npm test;      echo "test=$?"           # expect 1 until GATE-05..07 fixed
npx vitest run --dir test --coverage    # measured surface = 9 files
grep -c '^SF:' coverage/lcov.info       # expect 9 until GATE-03 fixed
gh run list --limit 8                   # expect failures until GATE-04 fixed
git ls-files -s reado-ghost             # expect mode 160000
grep -rnE 'console\.' src | wc -l       # expect 26
find src -name '*.js' -o -name '*.jsx' | xargs wc -l | sort -rn | head
```
