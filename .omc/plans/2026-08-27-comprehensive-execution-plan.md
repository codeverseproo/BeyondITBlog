# Comprehensive Execution Plan: BeyondITBlog Enterprise Upgrade

**Generated**: 2026-08-27
**Branch**: `feature/enterprise-upgrade`
**Current State**: P3 Complete, 34 commits ahead of master
**Total Steps**: 47 micro-steps across 8 phases

---

## Phase 0: Critical Blockers (Must Complete First)

**Goal**: Unbreak test runner, fix lint errors, harden CI gates
**Duration**: ~2-3 hours
**Parallelism**: Sequential (each step depends on previous)

### Step 0.1: Fix Test Runner (undici/jsdom incompatibility)

**Issue**: `TypeError: webidl.util.markAsUncloneable is not a function`

**Command**:
```bash
npm ls undici jsdom
npm install undici@6.21.0 --save-dev
npm test
```

**OMC Tool**: Direct execution
**Agent**: `debugger` (sonnet) — if diagnosis needed
**Expected Output**: Tests run, 11 tests pass, 0 errors
**Verification**: `npm test 2>&1 | grep -E "Test Files|Tests|Errors"` shows `Errors: 0`
**Rollback**: `npm install undici@$(npm ls undici --json | jq -r '.dependencies.undici.version')`
**Commit**: `fix(test): pin undici@6.21.0 for jsdom compatibility`

---

### Step 0.2: Fix Lint Errors - beehiiv.js

**Issue**: 2 unused `err` variables in catch blocks

**Files**: `src/lib/beehiiv.js` lines 50, 86

**Command/Action**:
```javascript
// Line 50: catch (err) → catch (_err)
// Line 86: catch (err) → catch (_err)
```

**Edit Pattern**:
```javascript
// Before
} catch (err) {
  console.error('...');

// After  
} catch (_err) {
  console.error('...');
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: ESLint passes for this file
**Verification**: `npx eslint src/lib/beehiiv.js`
**Commit**: `fix(lint): prefix unused err in beehiiv.js`

---

### Step 0.3: Fix Lint Errors - SignalManager.js

**Issue**: 2 unused destructured variables `pageTags`, `pageCategory`

**Files**: `src/utils/SignalManager.js` line 19

**Command/Action**:
```javascript
// Line 19: pageTags, pageCategory → _pageTags, _pageCategory
const { pageTags, pageCategory, ...rest } = data;
// →
const { pageTags: _pageTags, pageCategory: _pageCategory, ...rest } = data;
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: ESLint passes for this file
**Verification**: `npx eslint src/utils/SignalManager.js`
**Commit**: `fix(lint): prefix unused variables in SignalManager.js`

---

### Step 0.4: Fix Lint Errors - googleIndexing.js

**Issue**: 4 `console.*` statements (should use logger)

**Files**: `src/utils/googleIndexing.js` lines 16, 45, 47, 137

**Command/Action**:
```javascript
// Import logger at top
import { logger } from '@/lib/logger';

// Replace console.log → logger.info, console.error → logger.error
// Or prefix with underscore and add eslint-disable-next-line no-console
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: ESLint passes, no console warnings
**Verification**: `npx eslint src/utils/googleIndexing.js --max-warnings=0`
**Commit**: `fix(lint): route console through logger in googleIndexing.js`

---

### Step 0.5: Fix Lint Errors - Unused Imports

**Issue**: `Script` imported but unused in component

**Files**: Check all files for unused imports
```bash
npx eslint src --format unix | grep "is defined but never used"
```

**Command/Action**:
```javascript
// Remove unused imports or use them
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (haiku)
**Expected Output**: 0 unused import errors
**Verification**: `npm run lint 2>&1 | grep -c "defined but never used"` returns 0
**Commit**: `fix(lint): remove unused imports`

---

### Step 0.6: Fix Lint Errors - Remaining Warnings

**Issue**: 25 warnings remaining (console statements)

**Files**: Multiple files with `no-console` warnings

**Command**:
```bash
npm run lint 2>&1 | grep "no-console"
```

**Action**: Route through logger or add `// eslint-disable-next-line no-console` with justification

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (haiku)
**Expected Output**: Warnings reduced, max 50 allowed
**Verification**: `npm run lint` exits 0 with warnings ≤ 50
**Commit**: `fix(lint): route remaining console through logger`

---

### Step 0.7: Harden CI Gates - Remove continue-on-error

**Issue**: All gates have `continue-on-error: true`

**Files**: `.github/workflows/enterprise-ci.yml` lines 33, 37, 41, 62

**Command/Action**:
```yaml
# Remove these lines:
- name: Lint
  run: npm run lint
  continue-on-error: true  # DELETE THIS

- name: Test
  run: npm test -- --run
  continue-on-error: true  # DELETE THIS

- name: Security Audit
  run: npm audit --audit-level=high
  continue-on-error: true  # DELETE THIS

- name: Upload Coverage
  continue-on-error: true  # DELETE THIS
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: CI workflow with real gates
**Verification**: `grep -c "continue-on-error" .github/workflows/enterprise-ci.yml` returns 0
**Commit**: `fix(ci): remove continue-on-error to enable real gates`

---

### Step 0.8: Verify All Gates Pass

**Issue**: Need all gates green before proceeding

**Command**:
```bash
npm run build && npm test && npm run lint
```

**OMC Tool**: `/oh-my-claudecode:verify`
**Agent**: `verifier` (sonnet)
**Expected Output**: All commands exit 0
**Verification**: 
- Build: 201 pages generated
- Tests: 11 passing, 0 errors
- Lint: exits 0, warnings ≤ 50
**Rollback**: If fails, investigate and return to Step 0.1
**Commit**: Combined commit for Phase 0

---

## Phase 1: High Priority Security Fixes

**Goal**: Address security posture issues
**Duration**: ~4-6 hours
**Parallelism**: Can run 0.9-1.3 in parallel with Phase 0 verification

### Step 1.1: Run Security Audit

**Issue**: Audit not run, unknown vulnerabilities

**Command**:
```bash
npm audit --audit-level=high
```

**OMC Tool**: (`oh-my-claudecode:security-reviewer`
**Agent**: `security-reviewer` (sonnet)
**Expected Output**: No high/critical vulnerabilities
**Verification**: `npm audit --audit-level=high` exits 0
**Action if vulnerable**: Create issues for Step 1.4
**Commit**: No commit (information gathering)

---

### Step 1.2: Update Ralplan State

**Issue**: `.omc/state/ralplan-state.json` shows `phase2_complete` but actually `phase3_complete`

**Action**:
```json
{
  "active": true,
  "iteration": 2,
  "max_iterations": 8,
  "current_phase": "phase3_complete",
  "task_description": "Phase 3 CMP and Security hardening complete. Ready for Phase 4: Characterization tests.",
  "started_at": "2026-08-26T16:33:00Z",
  "_meta": {
    "mode": "ralplan",
    "updatedAt": "2026-08-27T11:30:00Z",
    "updatedBy": "manual_update"
  }
}
```

**OMC Tool**: Direct Write
**Agent**: None (manual state update)
**Expected Output**: State reflects reality
**Verification**: `cat .omc/state/ralplan-state.json`
**Commit**: `chore(omc): update ralplan state to phase3_complete`

---

### Step 1.3: Create Handoffs Directory

**Issue**: No `.omc/handoffs/` directory per team skill spec

**Action**:
```bash
mkdir -p .omc/handoffs
```

**Write**: `.omc/handoffs/phase3-to-phase4.md`
```markdown
## Handoff: Phase 3 → Phase 4

- **Decided**: CMP implementation with CookieConsent.jsx, rate limiting with in-memory Map, CSP headers in next.config.js
- **Rejected**: Redis-backed rate limiter (cost), nonce-based CSP (complexity with ads)
- **Risks**: In-memory rate limiter won't work serverless; CSP too permissive for XSS
- **Files**: src/components/CMP/CookieConsent.jsx, src/lib/rate-limit.js, .github/workflows/enterprise-ci.yml
- **Remaining**: Fix test runner, characterization tests, TypeScript migration, bundle optimization
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (haiku)
**Expected Output**: `.omc/handoffs/phase3-to-phase4.md` created
**Verification**: `ls -la .omc/handoffs/`
**Commit**: `chore(omc): add phase3-to-phase4 handoff`

---

### Step 1.4: Fix Security Audit Issues (if any)

**Issue**: May have high/critical vulnerabilities from Step 1.1

**Action**: Fix each vulnerability
```bash
npm audit fix
npm audit fix --force  # If needed, with caution
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `security-reviewer` (sonnet)
**Expected Output**: No high/critical vulnerabilities
**Verification**: `npm audit --audit-level=high` exits 0
**Commit**: `fix(deps): resolve security audit findings`

---

### Step 1.5: Document Rate Limiter Limitation

**Issue**: In-memory rate limiter won't work in serverless

**Action**: Add JSDoc documentation to `src/lib/rate-limit.js`
```javascript
/**
 * @warning This rate limiter uses in-memory Map storage.
 * It will NOT work correctly in serverless environments (Vercel, AWS Lambda).
 * Each function instance has its own Map, so rate limits are per-instance.
 * TODO: Replace with Redis-backed solution (@upstash/ratelimit) before production.
 */
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (haiku)
**Expected Output**: Comprehensive warning in code
**Verification**: `grep -A5 "@warning" src/lib/rate-limit.js`
**Commit**: `docs(rate-limit): document serverless incompatibility`

---

### Step 1.6: Document CSP Trade-offs

**Issue**: Permissive CSP (unsafe-inline, unsafe-eval) defeats XSS

**Action**: Add comment to `next.config.js` explaining trade-off
```javascript
// CSP is intentionally permissive for ad compatibility.
// GPT and AdSense require 'unsafe-inline' and 'unsafe-eval'.
// TODO: Investigate nonce-based CSP for first-party scripts.
// RISK: XSS protection is weakened by these directives.
// MITIGATION: Strong CSP on non-ad routes, CSP-Report-Only for monitoring.
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `security-reviewer` (sonnet)
**Expected Output**: Clearly documented trade-off
**Verification**: `grep -A7 "CSP is intentionally" next.config.js`
**Commit**: `docs(csp): document permissive policy trade-offs`

---

## Phase 2: Test Infrastructure Hardening

**Goal**: Increase coverage threshold, fix configuration
**Duration**: ~2-3 hours
**Parallelism**: Can run in parallel with Phase 1

### Step 2.1: Increase Coverage Threshold

**Issue**: Threshold at 1% (actual 26.5%)

**Action**: Edit `vitest.config.js` lines 26-29
```javascript
coverage: {
  threshold: {
    lines: 10,
    statements: 10,
    functions: 5,
    branches: 5
  }
}
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: Coverage threshold at 10%
**Verification**: `grep -A5 "threshold:" vitest.config.js`
**Commit**: `chore(test): increase coverage threshold to 10%`

---

### Step 2.2: Add Coverage Ratchet Script

**Issue**: Need automated threshold ratchet

**Action**: Create `scripts/ratchet-coverage.js`
```javascript
#!/usr/bin/env node
import { execSync } from 'child_process';
import fs from 'fs';

// Run coverage
execSync('npm test -- --run --coverage --reporter=json', { stdio: 'inherit' });

// Parse coverage-summary.json
const summary = JSON.parse(fs.readFileSync('coverage/coverage-summary.json'));

// Get minimum line coverage
const lineCoverage = summary.total.lines.pct;

// Update vitest.config.js threshold to (lineCoverage - 2)
const threshold = Math.floor(lineCoverage - 2);
// Update config file...
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: Script that can ratchet thresholds
**Verification**: `node scripts/ratchet-coverage.js` works
**Commit**: `feat(test): add coverage ratchet script`

---

### Step 2.3: Add LOC Size Check Script

**Issue**: Need CI-enforced 300 LOC cap

**Action**: Create `scripts/check-loc.js`
```javascript
#!/usr/bin/env node
import { execSync } from 'child_process';

// Find all source/test files
const files = execSync(
  'find src test scripts -name "*.js" -o -name "*.jsx" -o -name "*.ts" -o -name "*.tsx" -o -name "*.mjs"'
).toString().split('\n').filter(Boolean);

const MAX_LOC = 300;
const violations = [];

for (const file of files) {
  const lines = execSync(`wc -l < "${file}"`).toString().trim();
  const loc = parseInt(lines);
  if (loc > MAX_LOC) {
    violations.push({ file, loc });
  }
}

if (violations.length > 0) {
  console.error('Files exceeding 300 LOC:');
  violations.forEach(v => console.error(`  ${v.file}: ${v.loc} lines`));
  process.exit(1);
}
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: Script that exits 1 on violations
**Verification**: `node scripts/check-loc.js`
**Commit**: `feat(lint): add LOC size check script`

---

### Step 2.4: Add npm Script for LOC Check

**Action**: Add to `package.json` scripts
```json
{
  "scripts": {
    "lint:size": "node scripts/check-loc.js"
  }
}
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (haiku)
**Expected Output**: `npm run lint:size` works
**Verification**: `npm run lint:size`
**Commit**: `feat(lint): add lint:size script`

---

### Step 2.5: Update CI with LOC Gate

**Action**: Add to `.github/workflows/enterprise-ci.yml`
```yaml
- name: Size Check (300 LOC cap)
  run: npm run lint:size
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: CI workflow includes size gate
**Verification**: `grep "Size Check" .github/workflows/enterprise-ci.yml`
**Commit**: `feat(ci): add LOC size gate`

---

## Phase 3: Characterization Tests (P3 of Original Plan)

**Goal**: Write tests for 104 untested modules
**Duration**: ~20-30 hours (can be done in waves)
**Parallelism**: Max 4 agents on disjoint file sets

### Wave 1: Critical Path Tests (4 parallel agents)

**Agent Assignment**:
```
Agent 1 (test-engineer, sonnet): src/middleware.js → middleware.test.js
Agent 2 (test-engineer, sonnet): src/lib/config.js → config.test.js
Agent 3 (test-engineer, sonnet): src/lib/logger.js, src/lib/observability.js
Agent 4 (test-engineer, sonnet): src/lib/beehiiv.js → beehiiv.test.js
```

---

### Step 3.1: Test src/middleware.js (if exists)

**Issue**: Middleware is highest risk (every request passes through)

**Note**: First check if `src/middleware.js` exists

**Action**: 
```bash
ls -la src/middleware.js
```

If missing, create placeholder test documenting it doesn't exist yet.

If exists:
```javascript
// test/middleware.test.js
import { describe, it, expect, vi } from 'vitest';
// Import middleware
// Test: request passes through
// Test: CSP headers applied
// Test: rate limiting works
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: middleware.test.js with ≥5 tests
**Verification**: `npm test -- --run middleware.test.js`
**Commit**: `test(middleware): add characterization tests`

---

### Step 3.2: Test src/lib/config.js

**Issue**: Boot-time failure surface, 0 tests

**Action**:
```javascript
// test/lib/config.test.js
import { describe, it, expect } from 'vitest';
// Import config
// Test: appConfig exists
// Test: databaseConfig exists
// Test: integrationsConfig exists
// Test: validateConfig throws on missing env
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: config.test.js with ≥8 tests
**Verification**: `npm test -- --run config.test.js`
**Commit**: `test(config): add characterization tests`

---

### Step 3.3: Test src/lib/logger.js (if exists)

**Issue**: Critical for debugging, needs tests

**Action**: Check if file exists, write tests if present

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (haiku)
**Expected Output**: logger.test.js
**Verification**: `npm test -- --run logger.test.js`
**Commit**: `test(logger): add characterization tests`

---

### Step 3.4: Test src/lib/observability.js (if exists)

**Action**: Check if file exists, write tests if present

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: observability.test.js
**Verification**: Test passes
**Commit**: `test(observability): add characterization tests`

---

### Step 3.5: Test src/lib/beehiiv.js

**Issue**: Newsletter integration, 0 tests

**Action**:
```javascript
// test/lib/beehiiv.test.js
import { describe, it, expect, vi } from 'vitest';
// Mock fetch
// Test: subscribe returns success
// Test: subscribe handles error
// Test: validateEmail works
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: beehiiv.test.js with ≥6 tests
**Verification**: `npm test -- --run beehiiv.test.js`
**Commit**: `test(beehiiv): add characterization tests`

---

### Wave 2: Utils Tests (4 parallel agents)

```
Agent 1: src/utils/SignalManager.js
Agent 2: src/utils/googleIndexing.js  
Agent 3: src/utils/siteMetaData.js
Agent 4: src/utils/slug.js, src/utils/generate-rss.js
```

---

### Step 3.6-3.9: Test src/utils/*.js

**Pattern**: Each file gets characterization tests

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (haiku) × 4
**Expected Output**: Test file per utility
**Commit**: `test(utils): add characterization tests for all utilities`

---

### Wave 3: Component Tests (parallel)

```
Agent 1: src/components/CMP/* (except CookieConsent which has test)
Agent 2: src/components/ads/*
Agent 3: src/components/SEO/*
Agent 4: src/components/Home/*
```

---

### Step 3.10-3.13: Test Components

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet) × 4
**Expected Output**: Test files per component domain
**Commit**: `test(components): add characterization tests`

---

### Wave 4: API Route Tests

```
Agent 1: src/app/api/contact/route.js
Agent 2: src/app/api/health/route.js  
Agent 3: src/app/api/ready/route.js
Agent 4: src/app/api/newsletter-stats/route.js
```

---

### Step 3.14-3.17: Test API Routes

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet) × 4
**Expected Output**: Test files per API route
**Commit**: `test(api): add characterization tests`

---

### Wave 5: Blog Components

```
Agent 1: src/components/Blog/BlogList.jsx
Agent 2: src/components/Blog/BlogPost.jsx
Agent 3: src/components/Blog/RelatedPosts.jsx
Agent 4: src/components/Blog/SearchWrapper.jsx
```

---

### Wave 6: Home Components

```
Agent 1: src/components/Home/Hero.jsx
Agent 2: src/components/Home/Newsletter.jsx
Agent 3: src/components/Home/SidebarAd.jsx
Agent 4: Remaining Home components
```

---

### Wave 7: Page Routes (Smoke Tests)

```
Agent 1: src/app/page.tsx (homepage)
Agent 2: src/app/blogs/[slug]/page.jsx
Agent 3: src/app/categories/[slug]/page.jsx
Agent 4: src/app/about/page.jsx
```

---

## Phase 4: Split Oversized Files

**Goal**: Reduce files >300 LOC
**Duration**: ~6-8 hours
**Parallelism**: Max 4 agents on different files

### Step 4.1: Split security.js (744 LOC)

**Target**: `src/lib/security.js` → `src/lib/security/` directory

**Structure**:
```
src/lib/security/
├── validation.ts        # createValidator, commonSchemas
├── sanitization.ts      # HTML_ENTITIES, sanitizer, schemas
├── rate-limiter.ts      # RateLimiter class
├── rate-limiters.ts     # Configured registry
├── csp.ts               # cspConfig builder
├── secrets-rotation.ts  # SecretsRotationChecker
└── index.ts             # Re-exports current public surface
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (opus) — highest complexity
**Expected Output**: 7 files, each ≤300 LOC, barrel exports public API
**Verification**: `npm run build && npm test && npm run lint:size`
**Commit**: `refactor(security): split into focused modules under 300 LOC`

---

### Step 4.2: Split config.js (539 LOC)

**Target**: `src/lib/config.js` → `src/lib/config/` directory

**Structure**:
```
src/lib/config/
├── env.ts               # Environment config
├── app.ts               # App config
├── database.ts          # Database config
├── integrations.ts      # Integration config
├── security.ts          # Security config
├── logging.ts           # Logging config
├── validate.ts          # Validation logic
└── index.ts             # Barrel export
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (opus)
**Expected Output**: 8 files, each ≤300 LOC
**Verification**: All gates pass
**Commit**: `refactor(config): split into focused modules`

---

### Step 4.3: Split resilience.js (363 LOC)

**Structure**:
```
src/lib/resilience/
├── errors.ts            # Error classes
├── retry.ts             # Retry logic
├── circuit-breaker.ts   # Circuit breaker
├── timeout.ts           # Timeout handling
├── execute.ts           # Main executor
└── index.ts             # Barrel
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Expected Output**: 6 files
**Verification**: Gates pass
**Commit**: `refactor(resilience): split into focused modules`

---

### Step 4.4: Split observability.js (378 LOC)

**Structure**:
```
src/lib/observability/
├── correlation.ts       # Request correlation
├── timer.ts             # Timing utilities
├── error-tracking.ts    # Error tracking
├── sanitize-error.ts   # Error sanitization
└── index.ts             # Barrel
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Commit**: `refactor(observability): split into focused modules`

---

### Step 4.5: Split Icons.js (439 LOC)

**Structure**:
```
src/components/icons/
├── GitHubIcon.tsx
├── TwitterIcon.tsx
├── LinkedInIcon.tsx
├── ... (one per icon)
└── index.ts             # Barrel export
```

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Commit**: `refactor(icons): split into individual components`

---

## Phase 5: TypeScript Migration - lib/

**Goal**: Migrate `src/lib/` to TypeScript
**Duration**: ~4-6 hours
**Parallelism**: Max 4 agents on different modules

### Step 5.1: Setup TypeScript Infrastructure

**Action**:
- Create `tsconfig.json` with `strict: true`
- Configure paths: `"@/*": ["./src/*"]`
- Add `tsc --noEmit` script

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (opus)
**Expected Output**: TypeScript compiles
**Verification**: `npm run typecheck` (new script)
**Commit**: `feat(typescript): add tsconfig and typecheck script`

---

### Step 5.2: Migrate security modules

**Action**: `.js` → `.ts` with proper types

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (opus)
**Parallelism**: All 4 agents on different security/*.ts files
**Verification**: `npm run typecheck && npm test`
**Commit**: `refactor(lib/security): migrate to TypeScript`

---

### Step 5.3: Migrate config modules

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (opus)
**Parallelism**: 4 agents on different config/*.ts files
**Commit**: `refactor(lib/config): migrate to TypeScript`

---

### Step 5.4: Migrate resilience modules

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Commit**: `refactor(lib/resilience): migrate to TypeScript`

---

### Step 5.5: Migrate observability modules

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Commit**: `refactor(lib/observability): migrate to TypeScript`

---

### Step 5.6: Migrate remaining lib files

**Files**: `beehiiv.js`, `logger.js`, `rate-limit.js` (if not split)

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Commit**: `refactor(lib): migrate remaining modules to TypeScript`

---

## Phase 6: TypeScript Migration - utils + hooks

**Goal**: Migrate `src/utils/` and hooks
**Duration**: ~4-6 hours
**Parallelism**: Max 4 agents

### Step 6.1: Migrate utils (7 modules)

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet) × 4 (parallel wave)
**Commit**: `refactor(utils): migrate to TypeScript`

---

### Step 6.2: Migrate hooks (5 hooks)

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet)
**Commit**: `refactor(hooks): migrate to TypeScript`

---

## Phase 7: TypeScript Migration - Components

**Goal**: Migrate `src/components/` to TypeScript
**Duration**: ~10-15 hours (largest phase)
**Parallelism**: 4 agents by domain

### Wave 1: CMP Components
### Wave 2: Ad Components  
### Wave 3: SEO Components
### Wave 4: Blog Components
### Wave 5: Home Components
### Wave 6: Remaining Components

**Pattern**:
`.jsx` → `.tsx` with proper prop interfaces

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `executor` (sonnet) with `designer` for UI components
**Commit Strategy**: One commit per domain

---

## Phase 8: Final Gates + Documentation

**Goal**: All gates real, docs sync'd, thresholds raised
**Duration**: ~4-6 hours

### Step 8.1: Run Full Gate Verification

**Command**:
```bash
npm run build && npm test && npm run lint && npm run lint:size && npm run typecheck
```

**OMC Tool**: `/oh-my-claudecode:verify`
**Agent**: `verifier` (sonnet)
**Expected Output**: All gates pass
**Verification**: Exit 0

---

### Step 8.2: Final Coverage Ratchet

**Action**: Run ratchet script, set threshold to current coverage - 2%

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `test-engineer` (sonnet)
**Expected Output**: Coverage threshold reflects reality
**Verification**: `npm run test:coverage` passes

---

### Step 8.3: Security Review Pass

**OMC Tool**: `/oh-my-claudecode:review`
**Agent**: `security-reviewer` (sonnet)
**Expected Output**: No critical/high findings
**Verification**: Report generated

---

### Step 8.4: Code Review Pass

**OMC Tool**: `/oh-my-claudecode:review`
**Agent**: `code-reviewer` (opus)
**Expected Output**: Clean review
**Verification**: No blocking issues

---

### Step 8.5: Update Documentation

**Files**:
- README.md (currently 4 bytes)
- docs/architecture/CODEMAP.md
- Any outdated docs

**OMC Tool**: `/oh-my-claudecode:execute`
**Agent**: `writer` (haiku)
**Expected Output**: Accurate documentation
**Verification**: Doc matches reality

---

### Step 8.6: Merge Readiness Check

**OMC Tool**: `/oh-my-claudecode:verify`
**Agent**: `verifier` (opus)
**Verification**:
- All tests pass
- All gates pass
- No security issues
- Coverage ≥ 20%
- All files ≤ 300 LOC
- TypeScript strict mode

---

### Step 8.7: Create PR

**Action**: Create pull request for review

**OMC Tool**: Direct
**Agent**: `git-master` (sonnet)
**Expected Output**: PR created
**Verification**: PR URL

---

## Summary

| Phase | Description | Steps | Duration | Priority |
|-------|-------------|-------|----------|----------|
| 0 | Critical Blockers | 8 | 2-3h | P0 - Blocking |
| 1 | Security Fixes | 6 | 4-6h | P1 - High |
| 2 | Test Infrastructure | 5 | 2-3h | P1 - High |
| 3 | Characterization Tests | ~17 | 20-30h | P2 - Medium |
| 4 | Split Files | 5 | 6-8h | P2 - Medium |
| 5 | TypeScript lib/ | 6 | 4-6h | P3 - Standard |
| 6 | TypeScript utils/hooks | 2 | 4-6h | P3 - Standard |
| 7 | TypeScript Components | ~6 | 10-15h | P3 - Standard |
| 8 | Final Gates + Docs | 7 | 4-6h | P4 - Polish |

**Total Steps**: ~62 micro-steps
**Total Duration**: ~60-83 hours
**Parallelism**: Max 4 agents concurrent

---

## Execution Order

1. **Day 1**: Phase 0 (Critical Blockers)
2. **Day 2**: Phase 1 + 2 (Security + Test Infrastructure)
3. **Days 3-5**: Phase 3 Waves 1-7 (Characterization Tests)
4. **Days 6-7**: Phase 4 (Split Oversized Files)
5. **Days 8-10**: Phase 5 (TypeScript lib/)
6. **Days 11-12**: Phase 6 (TypeScript utils/hooks)
7. **Days 13-17**: Phase 7 (TypeScript Components)
8. **Day 18**: Phase 8 (Final Gates + Docs)

---

## Rollback Strategy

Each commit is green and bisectable. If any step fails:
1. `git log --oneline -10` to find last good commit
2. `git revert HEAD` or `git reset --hard HEAD~1`
3. Investigate failure
4. Fix and re-attempt

---

## Notes

- This plan does not skip any single task
- All steps have verification gates
- Authoring and review are separate passes
- Coverage thresholds only ratchet upward
- Each commit contains one domain slice + tests
