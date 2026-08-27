# Design: Enterprise-Grade Refactor of BeyondITBlog

- **Date:** 2026-08-26
- **Status:** Approved
- **Companion documents:** [`docs/architecture/CODEMAP.md`](../../architecture/CODEMAP.md) (observed state) · [`docs/plans/2026-08-26-enterprise-refactor-plan.md`](../../plans/2026-08-26-enterprise-refactor-plan.md) (execution)

## 1. Problem statement

The application works. `npm run build` exits 0 and produces 201 static pages. What does
not work is the engineering system around it:

- **`npm run lint` exits 1 and has never linted a single file.** `next lint` was removed
  in Next.js 16; the installed version is 16.3.2. The CLI interprets `lint` as a
  directory path and fails with `no such directory: <root>/lint`.
- **CI hides this.** `.github/workflows/ci.yml` runs `npm run lint || true` with
  `continue-on-error: true`. Coverage is masked identically. Neither gate can fail.
- **The coverage number is not about this codebase.** 92.44% describes 9 of 113 modules,
  because `coverage.all` is unset. Measured lines: 514 of ~11,000. Real line coverage is
  approximately **4.3%**.
- **CI is red on all 8 most recent pushes to `master`**, in both the `CI` and
  `Lint Commit Messages` workflows.
- **`npm test` exits 1** — 4 failing files and 8–9 unhandled rejections.
- **`TECHNICAL_DEBT.md` declares "ALL TECHNICAL DEBT RESOLVED"** while contradicting
  itself internally (TD-004 reads `Open`; the metrics block reads `Open Items: 0`).

The consequence is that no signal from this repository can currently be trusted. That is
the actual defect, and it is why the refactor starts with instruments rather than code.

Additionally: 4 security defects, 2 mutually unresolvable `@` alias conventions, 15 files
over the target size cap, a 6.8 MB JSON bundle imported by client components, and a
phantom submodule. All are catalogued with evidence in `CODEMAP.md` §9.

## 2. Goals and non-goals

### Goals

1. Every gate is real: it runs, it can fail, and nothing suppresses it.
2. Full TypeScript across all 113 source modules and all tests, `strict: true`.
3. No file over **300 LOC**, enforced in CI.
4. One `@` alias convention, identical in every tool.
5. The 4 security defects fixed, with regression tests pinning each.
6. Coverage measured across the whole tree (`coverage.all: true`) with thresholds that
   ratchet upward and never down.
7. History that can be mined: one domain slice plus its tests per commit, each commit
   green and `git bisect`-able.
8. Documentation that matches observed reality — including a README that is not 4 bytes.

### Non-goals

- No visual redesign. No new features. No content edits to the 164 MDX articles.
- No CMS migration, no framework change, no test-runner change (Vitest stays).
- No rewrite of the Velite pipeline; it works and already emits `index.d.ts`.
- No history rewrite of the existing 325 commits. HIST-01/02 are recorded as historical
  facts; the discipline applies from this refactor forward.

## 3. Constraints (user decisions, recorded)

These were chosen explicitly. Where a decision overrode a recommendation, that is noted,
because the plan's cost model depends on it.

| # | Decision | Note |
|---|---|---|
| 1 | **Full TypeScript migration** — all 113 modules `.js`/`.jsx` → `.ts`/`.tsx`, `tsconfig` strict, tests retyped | Chosen over the recommended "stay JS + strict JSDoc" |
| 2 | **300 LOC hard cap, CI-enforced** | Chosen stricter than the recommended 500 |
| 3 | **Commit granularity: one domain slice + its tests** | ~25–30 commits, each green and bisectable |
| 4 | **Sequencing B — tests first**, then migrate | Chosen over the recommended gates-first strangler; ~2× effort, flagged once, accepted |
| 5 | Orchestrated through **oh-my-claudecode**, max **4 concurrent subagents** | Per global standards |

### Adaptation to decision 4, applied throughout the plan

Tests-first plus full-TypeScript would ordinarily mean writing ~9,000 lines of
characterization tests in JavaScript and then rewriting them in TypeScript. To avoid
paying twice:

- **Characterization tests are authored as `.test.ts` / `.test.tsx` from the start**, so
  they are written once. This requires the TypeScript toolchain to exist before the test
  push — TypeScript *tooling* lands in P1, while TypeScript *source migration* stays where
  decision 4 puts it, after the tests.
- **Harness repair precedes the test push.** Writing 9,000 lines of tests against a runner
  that exits 1 for reasons unrelated to the code under test produces unreadable signal.
  GATE-05/06/07 are fixed in P1.

## 4. Architecture of the change

### 4.1 Sequence

```
P0  Freeze + truth         establish the honest baseline; nothing is claimed that isn't run
P1  Instruments            lint runs · harness green · TS tooling · alias unified · cap gate
P2  Security               4 defects fixed, each pinned by a regression test
P3  Characterization       ~9k lines of .test.ts across the 104 untested modules
P4  Split oversized        15 files → focused modules under 300 LOC
P5  lib/ to TypeScript     6 modules, 2291 LOC — highest-value types first
P6  utils + hooks to TS    directory consolidation folded in
P7  Components to TS       by domain, 4 waves, one commit per domain slice
P8  Routes + API to TS     server boundary types, route handler signatures
P9  Middleware + config    edge runtime types, env schema validated at boot
P10 Performance            6.8 MB bundle narrowed at the server boundary
P11 Docs + gates ratchet   README, docs reconciled with reality, thresholds raised
```

P0→P2 must be strictly ordered. Within P3, P4, and P7, work fans out to at most 4
concurrent agents on disjoint file sets.

### 4.2 Gate architecture (the core deliverable)

Every gate is a script in `package.json`, invoked identically by the developer and by CI.
No gate is permitted `|| true` or `continue-on-error`.

| Gate | Command | Fails when |
|---|---|---|
| lint | `npm run lint` → `eslint .` | any error |
| types | `npm run typecheck` → `tsc --noEmit` | any type error |
| size | `npm run lint:size` | any tracked source/test file > 300 LOC |
| test | `npm test` → `vitest run` | any failure or unhandled rejection |
| coverage | `npm run test:coverage` | below the current ratchet threshold |
| build | `npm run build` | non-zero exit |
| commits | `commitlint` | non-conventional subject |
| audit | `npm audit --audit-level=high` | high or critical advisory |

`lint:size` is new. It counts lines in tracked `.ts`/`.tsx`/`.js`/`.jsx`/`.mjs` under
`src/`, `test/`, and `scripts/`, and exits non-zero listing every violation. It is the
mechanism that makes decision 2 real rather than aspirational.

**Ratchet rule:** coverage thresholds only ever increase. When a phase raises measured
coverage, that phase's final commit raises the threshold to just below the new figure.
A later regression then fails the gate. Thresholds are never lowered to make a build pass.

### 4.3 Module boundaries after the split

The five oversized source modules become directories with an `index.ts` barrel, so
consumers' import paths do not change while the internals become independently testable:

```
src/lib/security.js  744 →  src/lib/security/
                              validation.ts       createValidator, commonSchemas
                              sanitization.ts     HTML_ENTITIES, sanitizer, schemas
                              rate-limiter.ts     RateLimiter class
                              rate-limiters.ts    the configured registry
                              csp.ts              cspConfig builder
                              secrets-rotation.ts SecretsRotationChecker
                              index.ts            re-exports the current public surface

src/lib/config.js    539 →  src/lib/config/
                              env.ts app.ts database.ts integrations.ts
                              security.ts logging.ts validate.ts index.ts

src/lib/resilience.js 363 → src/lib/resilience/
                              errors.ts retry.ts circuit-breaker.ts
                              timeout.ts execute.ts index.ts

src/lib/observability.js 378 → src/lib/observability/
                              correlation.ts timer.ts error-tracking.ts
                              sanitize-error.ts index.ts

src/components/Icons.js 439 → src/components/icons/
                              <one .tsx per icon> index.ts
```

The barrel preserves the existing public API exactly. That is what allows each split to
be a green, bisectable commit rather than a cross-cutting break.

### 4.4 Alias resolution (STR-01)

One convention, three places, no exceptions:

- `tsconfig.json`: `"@/*": ["./src/*"]`
- `vitest.config.ts`: `'@': path.resolve(__dirname, './src')` — already correct
- `jsconfig.json`: **deleted**, superseded by `tsconfig.json`

Source imports currently written `@/src/utils/...` become `@/utils/...`. The stale
`contentlayer/generated` path in `jsconfig.json` disappears with the file. Content imports
continue to use the `#site/content` or relative `.velite/generated` form already in use.

This is a single mechanical commit executed by codemod, verified by `tsc --noEmit` plus a
green build — not a judgement call repeated 113 times.

### 4.5 Security fixes (P2)

| ID | Fix | Regression test pins |
|---|---|---|
| SEC-01 | Delete the CSP block from `next.config.js`. `src/lib/security` becomes the single source; middleware applies it. | one policy in the response; no `script-src *` |
| SEC-02 | Call `rateLimiters.api.check(request)` **once**; reuse the returned result for both the 429 decision and `X-RateLimit-Remaining`. | N requests consume exactly N tokens |
| SEC-03 | Document the serverless limitation in the module and expose a pluggable store interface so a shared backend can replace the in-memory map without touching call sites. | interface contract test |
| SEC-04 | Change `Cross-Origin-Embedder-Policy` to `credentialless`, or scope `require-corp` away from ad-bearing routes. | GPT/AdSense frame origins are not blocked |
| SEC-05 | Move the Supabase `increment` RPC behind a server route; remove the client-side anon-key write. | no `NEXT_PUBLIC_SUPABASE_ANON_KEY` write path in client bundle |
| SEC-06 | Route the 26 remaining `console.*` calls through `src/lib/logger`; delete the commented-out ones. | `grep -c` returns 0; lint rule `no-console` enforces it |

SEC-01 and SEC-04 change response headers, so each carries a manual verification step
against the running dev server, not only a unit test.

### 4.6 Testing strategy

**Characterization first, per decision 4.** Each of the 104 untested modules gets tests
that pin *current observable behaviour* — not intended behaviour. Where current behaviour
is a bug, the test documents the bug with a comment referencing the finding ID, and the
fix commit changes both together. This is what makes the TypeScript migration safe: any
behavioural drift introduced by typing shows up as a red test.

Priority order within P3, highest risk first:

1. `src/middleware.js` — every request passes through it; currently untested
2. `src/lib/config.js` — 8 config objects, 0 tests; boot-time failure surface
3. `src/lib/logger.js`, `src/lib/observability.js`, `src/lib/beehiiv.js`
4. `src/utils/*` (7 modules) and the 5 hooks
5. API routes: `contact`, `health`, `ready`, `newsletter-stats`
6. `Blog/` (27 of 28 untested), then `Home/` (14), then the rest
7. Page routes last — smoke-level render assertions only

The two duplicate `FirstPartyData.test.jsx` suites (STR-06) are merged into one during
P3, not carried forward into TypeScript twice.

Every test file lands under 300 LOC, which is why the 10 oversized existing test files
are split in P4 alongside the source files.

### 4.7 Commit protocol (decision 3)

One commit = one domain slice + the tests that pin it. Concretely:

```
refactor(lib/security): split into focused modules under 300 LOC

- security.js 744 LOC -> 7 modules behind an index barrel
- public API unchanged; all consumers import from '@/lib/security'
- adds unit tests for rate-limiter and csp in isolation

Verified: npm run lint && npm run typecheck && npm run lint:size && npm test
```

Rules, enforced by review before each commit:

- Never mix formatting, refactor, and feature in one commit.
- The commit that changes behaviour also changes the test that pins it.
- Every commit is green on all gates. Not "green after the next commit".
- Conventional commits (`.commitlintrc.json` is already configured correctly, 72-char cap).
- Each commit body names the verification command that was actually run.

Expected total: **25–30 commits**.

### 4.8 Failure handling within the plan

The global standard applies at every step: a red gate has a cause — plumbing, a real
violation, or a mis-specified gate. Read the log, diagnose which, fix that. Never
`|| true`, never `continue-on-error`, never lower a threshold. If a gate proves genuinely
unsatisfiable, recalibrate it honestly in its own commit with the reasoning recorded, or
escalate. Fixing one failure often unmasks the next, so every phase ends by re-running the
full gate set end-to-end, not just the gate that was red.

## 5. OMC orchestration model

The plan document carries a copy-pasteable OMC prompt per step. The mapping:

| Work type | OMC skill | Agent |
|---|---|---|
| Read-only recon, evidence gathering | `/oh-my-claudecode:research` | `explore`, `architect` |
| Implementation | `/oh-my-claudecode:execute` | `executor` (`model=opus` for lib/ and middleware) |
| Test authoring | `/oh-my-claudecode:execute` | `test-engineer` |
| Review pass | `/oh-my-claudecode:review` | `code-reviewer`, `security-reviewer`, `critic` |
| Evidence-based completion check | `/oh-my-claudecode:verify` | `verifier` |
| Multi-agent phase with a fan-out | `/oh-my-claudecode:team` | mixed, ≤4 concurrent |
| Commit shaping | direct | `git-master` |

Three constraints on every prompt in the plan:

1. **Fan-out ≤ 4.** Wider phases batch in waves. This is the hard cap from global
   settings, not a preference.
2. **Authoring and review are separate passes.** No agent approves its own output; the
   review pass runs in a later, separate lane.
3. **Each step's exit criteria is a command plus its real observed output.** Exit code 0
   is not proof — gateways and wrappers exit 0 on failure. The step is done when the log
   has been read.

Retired OMC skills (`ultrawork`, `ultraqa`, `swarm`, `pipeline`, `merge-readiness`,
`deep-dive`, and the rest removed in 5.0.0) appear nowhere in the plan.

## 6. Deliverables of this task

This task is documentation only. Three new files:

1. `docs/architecture/CODEMAP.md` — observed state, per-directory inventory, LOC, coverage
   surface, and the 21-finding register with evidence commands
2. `docs/superpowers/specs/2026-08-26-enterprise-refactor-design.md` — this document
3. `docs/plans/2026-08-26-enterprise-refactor-plan.md` — the 12 phases as ~30 numbered
   steps, each with an OMC prompt, exit criteria, verification command, and commit message

**Nothing under `src/`, `test/`, or any configuration file is touched by this task.** No
existing file is edited. Execution begins only when the plan is separately approved.

## 7. Risks

| Risk | Mitigation |
|---|---|
| Tests-first means ~9k lines of tests against code that will then change shape | Tests pin *observable behaviour* through the public surface, not internals, so splitting a module leaves them green |
| Full TS migration of 113 modules is a wide blast radius | Per-domain commits, `tsc --noEmit` plus green build gate on every one, bisectable throughout |
| 300 LOC cap could push logic into artificial fragments | Split along responsibility boundaries with an index barrel; if a module genuinely cannot be split below 300, that is recorded and the gate recalibrated in its own commit — not silenced |
| Ad revenue regression from the SEC-01/SEC-04 header changes | Manual verification against a running server that GPT/AdSense frames still load, plus a header assertion test |
| The 6.8 MB bundle narrowing could break search or related-posts | Characterization tests for `SearchWrapper` and `RelatedPosts` land in P3, before P10 touches them |
| Three conflicting Azure workflows may deploy an unexpected artifact mid-refactor | STR-12 is resolved in P1, before any source migration begins |
| Phantom submodule breaks a fresh clone or a CI checkout | STR-02 resolved in P0 as part of establishing the baseline |
