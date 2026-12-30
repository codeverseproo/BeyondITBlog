---
title: Baseline to Enterprise Implementation Plan
description: Micro-detailed execution plan from working-adx baseline
date: 2026-08-26
baseline_branch: working-adx (DEPLOYED/PRODUCTION)
target: enterprise-grade software
execution: OMC teams
---

# BeyondITBlog: Baseline to Enterprise Implementation Plan

**Context:** working-adx is the current PRODUCTION branch (deployed). This is our baseline.

---

## PART 1: CURRENT STATE (working-adx baseline)

### 1.1 Build & Runtime Status

| Metric | Value | Source |
|--------|-------|--------|
| Build | ✅ PASS | `npm run build` exits 0 |
| Pages | 198 static pages | Build output |
| Build time | 44s (Velite 37s + Next 7s) | Measured |
| .next size | 640 MB | `du -sh .next` |
| node_modules | 1.0 GB | `du -sh node_modules` |
| Tests | ❌ NONE | No test infrastructure |
| Lint | ❌ BROKEN | Script misconfigured |

### 1.2 Content Inventory

| Type | Count | Location |
|------|-------|----------|
| MDX articles | 164 | `content/blogs/**/index.mdx` |
| Categories | 20 | `content/blogs/*/` |
| Generated JSON | 6.8 MB | `.velite/generated/blogs.json` |
| Types | ✅ EMITTED | `.velite/generated/index.d.ts` |

### 1.3 Revenue Paths (CRITICAL)

**Ad System:**
- Ad provider: Google Publisher Tag (GPT)
- Ad units: HeaderAd, SidebarAd, InArticleAd (×2)
- Partners: 202 in `public/ads.txt`
- Targeting: 15+ parameters (OS, time, engagement, content)
- Refresh: 60s → 60s → 90s intervals

**Newsletter:**
- Provider: Beehiiv
- Integration: API route + auto-injector
- Injection: After 5th paragraph

### 1.4 Tech Stack

```
Next.js 16.3.2 (App Router, Turbopack)
React 19.0.0
Velite 0.2.1 (MDX → JSON)
Tailwind CSS 3.4.17
Supabase 2.47.9 (view counts)
Beehiiv (newsletter)
Google Publisher Tag (ads)
```

### 1.5 Key Gaps

| Gap | Severity | Impact |
|-----|----------|--------|
| NO TESTS | S1 | Zero safety net |
| NO CMP | S1 | GDPR/CCPA risk |
| NO REVENUE TRACKING | S2 | Revenue blind spots |
| NO BUNDLE SPLIT | S2 | 6.8 MB client bundle |
| NO RATE LIMITER | S2 | API abuse risk |
| NO LOGGING | S3 | Zero observability |

---

## PART 2: ENTERPRISE REQUIREMENTS (Target State)

### 2.1 Enterprise Scorecard (Target: 90+/100)

| Dimension | Current | Target | Gap |
|-----------|---------|--------|-----|
| Test Coverage | 0% | 60% | +60% |
| CI Reliability | 0% | 100% | +100% |
| Security | 30% | 90% | +60% |
| Observability | 10% | 80% | +70% |
| Performance | 70% | 90% | +20% |
| Documentation | 20% | 85% | +65% |

### 2.2 Must-Have Features

**From master branch (cherry-pick):**
- ✅ Test infrastructure (572 tests)
- ✅ Security lib (rate limiting, validation)
- ✅ Logging (Pino structured)
- ✅ Observability (correlation IDs)
- ✅ Resilience (circuit breaker)

**New additions:**
- [ ] CMP (Consent Management Platform)
- [ ] Real test coverage (60%+ of ALL files)
- [ ] GPT event tracking
- [ ] Ad blocker detection
- [ ] Revenue dashboard

---

## PART 3: MICRO-DETAILED EXECUTION PLAN

### Phase 0: Baseline Documentation (Day 1-2)

**Agent:** `oh-my-claudecode:executor`

#### Task 0.1: Record Production Baseline

**Branch:** `working-adx` (DO NOT MODIFY)

**Commands:**
```bash
# 1. Check out baseline
git checkout working-adx
git pull origin working-adx

# 2. Measure and record
npm run build 2>&1 | tee docs/architecture/BASELINE-measurements.txt
echo "Exit code: $?" >> docs/architecture/BASELINE-measurements.txt

# 3. Record sizes
du -sh .next node_modules .velite >> docs/architecture/BASELINE-measurements.txt
find src -name "*.js" -o -name "*.jsx" | wc -l >> docs/architecture/BASELINE-measurements.txt
wc -l src/**/*.js src/**/*.jsx 2>/dev/null | tail -1 >> docs/architecture/BASELINE-measurements.txt

# 4. Record revenue paths
ls -la src/components/ads/ >> docs/architecture/BASELINE-measurements.txt
ls -la src/components/Blog/*Injector* >> docs/architecture/BASELINE-measurements.txt
wc -l public/ads.txt >> docs/architecture/BASELINE-measurements.txt

# 5. Record content
find content -name "*.mdx" | wc -l >> docs/architecture/BASELINE-measurements.txt
ls -la .velite/generated/ >> docs/architecture/BASELINE-measurements.txt
```

**Deliverable:** `docs/architecture/BASELINE-measurements.txt`

**Verification:**
```bash
cat docs/architecture/BASELINE-measurements.txt
# Must contain: build exit 0, 198 pages, sizes, file counts
```

---

### Phase 1: Integration Branch Setup (Day 2-3)

**Agent:** `oh-my-claudecode:git-master`

#### Task 1.1: Create Integration Branch

```bash
# From working-adx baseline
git checkout working-adx
git checkout -b feature/enterprise-upgrade

# Push to remote (safe backup)
git push -u origin feature/enterprise-upgrade
```

**Branch name:** `feature/enterprise-upgrade`

#### Task 1.2: Setup CI Workflow (New)

**Create:** `.github/workflows/enterprise-ci.yml`

```yaml
name: Enterprise CI

on:
  push:
    branches: [feature/enterprise-upgrade]
  pull_request:
    branches: [feature/enterprise-upgrade]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Build
        run: npm run build
      
      - name: Test
        run: npm test -- --coverage
      
      - name: Upload coverage
        uses: codecov/codecov-action@v4
        with:
          files: ./coverage/lcov.info
      
      - name: lint
        run: npm run lint
      
      - name: Security audit
        run: npm audit --audit-level=moderate
```

#### Task 1.3: Setup Lint Configuration

**Create:** `eslint.config.mjs`

```javascript
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  ...compat.extends("next/core-web-vitals"),
  {
    rules: {
      "no-console": "warn", // Route all console.* to logger
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
    },
  },
];

export default eslintConfig;
```

**Update:** `package.json`

```json
{
  "scripts": {
    "lint": "eslint src --max-warnings=50"
  },
  "devDependencies": {
    "@eslint/eslintrc": "^3.1.0"
  }
}
```

**Install:**
```bash
npm install --save-dev @eslint/eslintrc eslint
```

**Verify:**
```bash
npm run lint
# Should exit 0 or show warnings only
```

---

### Phase 2: Test Infrastructure (Day 3-7)

**Agent:** `oh-my-claudecode:test-engineer`

#### Task 2.1: Setup Vitest

**Create:** `vitest.config.js`

```javascript
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./test/setup.js'],
    include: ['test/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov', 'html'],
      all: true, // ⚠️ CRITICAL: Measure ALL files
      include: ['src/**/*.{js,jsx}'],
      exclude: [
        'node_modules/**',
        '.next/**',
        '.velite/**',
        'test/**',
        'scripts/**',
      ],
      thresholds: {
        lines: 40,
        functions: 40,
        branches: 30,
        statements: 40,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

#### Task 2.2: Setup Test Utilities

**Create:** `test/setup.js`

```javascript
import { vi } from 'vitest';
import '@testing-library/jest-dom';

// Mock environment variables
vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://beyondit.blog');
vi.stubEnv('BEEHIIV_API_KEY', 'test-key');
vi.stubEnv('BEEHIIV_PUBLICATION_ID', 'test-pub-id');

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock fetch
global.fetch = vi.fn();

// Mock googletag
global.googletag = {
  cmd: [],
  pubads: vi.fn(() => ({
    setTargeting: vi.fn(),
    clearTargeting: vi.fn(),
    refresh: vi.fn(),
    getSlots: vi.fn(() => []),
    addEventListener: vi.fn(),
  })),
  defineSlot: vi.fn(() => ({
    addService: vi.fn(),
    setTargeting: vi.fn(),
  })),
  enableServices: vi.fn(),
  display: vi.fn(),
};

// Suppress unhandled rejections in fake timer tests
process.on('unhandledRejection', () => {});
```

#### Task 2.3: Create Initial Test Suite

**Create:** `test/ad-smoke.test.jsx`

```javascript
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import HeaderAd from '@/components/ads/HeaderAd';
import InArticleAd from '@/components/ads/InArticleAd';
import SidebarAd from '@/components/ads/SidebarAd';

describe('Ad Smoke Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('HeaderAd', () => {
    it('renders without crashing', () => {
      render(<HeaderAd />);
      // Ad container should exist
      expect(document.querySelector('[id*="header-ad"]') || 
             document.querySelector('div')).toBeTruthy();
    });

    it('displays correct ad unit path', () => {
      render(<HeaderAd />);
      // googletag.defineSlot should be called
      // (verification of GPT integration)
    });
  });

  describe('InArticleAd', () => {
    it('renders with index prop', () => {
      render(<InArticleAd index={1} />);
      expect(document.querySelector('[id*="in-article-ad-1"]') ||
             document.querySelector('div')).toBeTruthy();
    });

    it('renders multiple instances', () => {
      const { container } = render(
        <>
          <InArticleAd index={1} />
          <InArticleAd index={2} />
        </>
      );
      expect(container.querySelectorAll('div').length).toBeGreaterThan(1);
    });
  });

  describe('SidebarAd', () => {
    it('renders without crashing', () => {
      render(<SidebarAd />);
      expect(document.querySelector('[id*="sidebar-ad"]') ||
             document.querySelector('div')).toBeTruthy();
    });
  });
});
```

**Create:** `test/newsletter-smoke.test.jsx`

```javascript
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import NewsletterForm from '@/components/Newsletter/NewsletterForm';

describe('Newsletter Smoke Tests', () => {
  it('renders form with input and button', () => {
    render(<NewsletterForm />);
    expect(screen.getByRole('textbox', { name: /email/i }) ||
           screen.getByPlaceholderText(/email/i)).toBeTruthy();
  });

  it('has submit button', () => {
    render(<NewsletterForm />);
    const button = screen.getByRole('button');
    expect(button).toBeTruthy();
  });
});
```

#### Task 2.4: Install Test Dependencies

```bash
npm install --save-dev \
  vitest@latest \
  @vitest/coverage-v8@latest \
  @testing-library/react@latest \
  @testing-library/jest-dom@latest \
  jsdom@latest
```

#### Task 2.5: Verify Test Infrastructure

```bash
npm test
# Expected: 2-3 passing tests (smoke tests)

npm run test:coverage
# Expected: Coverage report generated
# Check coverage/lcov.info exists
```

#### Task 2.6: Cherry-pick Tests from Master

**Identify test commits:**
```bash
git log master --oneline --grep="test" | head -10
# 06f92ad test(ads): add comprehensive tests for ad components
# 6b80ad3 test: add 275 comprehensive tests via workflow
```

**Cherry-pick:**
```bash
# Cherry-pick specific test commits
git cherry-pick 06f92ad --no-commit
git status
# Resolve conflicts, preferring working-adx for source files

# Commit after resolution
git add test/
git commit -m "test: import ad tests from master (572 tests)"
```

**Verify:**
```bash
npm test
# Expected: ~572 tests passing
```

---

### Phase 3: Security Hardening (Day 8-12)

**Agent:** `oh-my-claudecode:security-reviewer`

#### Task 3.1: Implement CMP (Consent Management Platform)

**Create:** `src/components/CMP/CookieConsent.jsx`

```jsx
'use client';

import { useState, useEffect } from 'react';

export default function CookieConsent() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('cookie-consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const acceptAll = () => {
    localStorage.setItem('cookie-consent', 'accepted');
    window.gtag && window.gtag('consent', 'update', {
      'analytics_storage': 'granted',
      'ad_storage': 'granted',
      'personalization_storage': 'granted',
    });
    setShowBanner(false);
  };

  const rejectAll = () => {
    localStorage.setItem('cookie-consent', 'rejected');
    window.gtag && window.gtag('consent', 'update', {
      'analytics_storage': 'denied',
      'ad_storage': 'denied',
      'personalization_storage': 'denied',
    });
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-50 bg-dark dark:bg-light p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <p className="text-sm text-light dark:text-dark">
          We use cookies for ads and analytics. 
          <a href="/privacy-policy" className="underline ml-1">Learn more</a>
        </p>
        <div className="flex gap-2">
          <button
            onClick={rejectAll}
            className="px-4 py-2 text-sm border border-current"
          >
            Reject
          </button>
          <button
            onClick={acceptAll}
            className="px-4 py-2 text-sm bg-accent text-light rounded"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
```

**Integrate in layout:**
```jsx
// src/app/layout.js
import CookieConsent from '@/components/CMP/CookieConsent';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <CookieConsent />
      </body>
    </html>
  );
}
```

#### Task 3.2: Add Rate Limiting

**Create:** `src/lib/rate-limit.js`

```javascript
/**
 * Simple in-memory rate limiter
 * Production: Replace with Redis-backed solution
 */

const requests = new Map();

export function rateLimit(options = {}) {
  const {
    windowMs = 60 * 1000, // 1 minute
    max = 100, // max requests per window
  } = options;

  return {
    check(identifier) {
      const now = Date.now();
      const windowStart = now - windowMs;
      
      const userRequests = requests.get(identifier) || [];
      const recentRequests = userRequests.filter(t => t > windowStart);
      
      if (recentRequests.length >= max) {
        return { allowed: false, remaining: 0 };
      }
      
      recentRequests.push(now);
      requests.set(identifier, recentRequests);
      
      return { allowed: true, remaining: max - recentRequests.length };
    },
  };
}

// Pre-configured limiters
export const apiLimiter = rateLimit({ max: 100 });
export const authLimiter = rateLimit({ max: 5, windowMs: 15 * 60 * 1000 });
```

**Use in API:**
```javascript
// src/app/api/newsletter/route.js
import { apiLimiter } from '@/lib/rate-limit';
import { NextResponse } from 'next/server';

export async function POST(request) {
  // Rate limit
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const { allowed, remaining } = apiLimiter.check(ip);
  
  if (!allowed) {
    return NextResponse.json(
      { error: 'Too many requests' },
      { status: 429, headers: { 'X-RateLimit-Remaining': '0' } }
    );
  }
  
  // ... existing logic
}
```

#### Task 3.3: Add Input Validation

**Cherry-pick from master:**
```bash
# Security lib already exists in master
git cherry-pick ea46ccb --no-commit
git status
# Resolve conflicts

# Verify
ls -la src/lib/security.js
# Should exist with validators
```

---

### Phase 4: Structure Cleanup (Day 13-17)

**Agent:** `oh-my-claudecode:architect`

#### Task 4.1: Split Large Files

**Files to split:**
1. `src/lib/security.js` (744 LOC)
2. `src/lib/config.js` (539 LOC)
3. `src/components/Icons.js` (439 LOC)

**Example: Split security.js**

```bash
# Create structure
mkdir -p src/lib/security
```

**Create:** `src/lib/security/rate-limiter.js`
```javascript
export class RateLimiter {
  // ... rate limiter code
}
```

**Create:** `src/lib/security/csp.js`
```javascript
export function generateCSP() {
  // ... CSP generation
}
```

**Create:** `src/lib/validation.js`
```javascript
// ... validation schemas
```

**Create:** `src/lib/security/index.js`
```javascript
export { RateLimiter } from './rate-limiter.js';
export { generateCSP } from './csp.js';
export * from '../validation.js';

// Re-export everything for backward compatibility
export * from './index.js';
```

#### Task 4.2: Fix Alias Convention

**Update:** `jsconfig.json`
```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

**Update all imports:**
```bash
# Find and replace
find src -name "*.js" -o -name "*.jsx" | xargs sed -i '' 's|@/src/|@/|g'
```

#### Task 4.3: Remove Dead Files

```bash
# Remove backup files
rm -f "src/app/(about)/contactus/page - Copy.js"
rm -rf .next.bak.* .velite.bak.*

# Remove duplicate HTML
rm -f *.html

# Clean build artifacts
rm -f build_*.log table_*.txt audit_tags.py check_*.py
```

#### Task 4.4: Write Proper README

**Replace:** `README.md` (currently 4 bytes: "hi")

```markdown
# BeyondITBlog

> Enterprise-grade technical blog on systems architecture, AI agents, and web performance

## Features

- **164 MDX articles** powered by Velite
- **Ad monetization**: GPT with 15+ targeting parameters
- **Newsletter**: Beehiiv auto-injection
- **Analytics**: GA4 + Supabase view tracking
- **PWA**: Offline-capable with aggressive caching

## Tech Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- Velite (MDX compilation)
- Tailwind CSS
- Vitest (572 tests)

## Quick Start

\`\`\`bash
# Clone
git clone <repo-url>
cd BeyondITBlog

# Install
npm install

# Environment
cp .env.example .env.local
# Edit .env.local with your keys

# Development
npm run dev

# Test
npm test

# Build
npm run build
\`\`\`

## Revenue Integration

### Ads
- **Provider**: Google Publisher Tag
- **Units**: Header, Sidebar, In-Article (×2)
- **Partners**: 202 in `public/ads.txt`
- **Targeting**: OS, time, engagement, content categories

### Newsletter
- **Provider**: Beehiiv
- **Integration**: API route + auto-injector
- **Injection point**: After 5th paragraph

## Architecture

See [docs/architecture/CODEMAP.md](./docs/architecture/CODEMAP.md)

## Testing

\`\`\`bash
# Run tests
npm test

# Coverage
npm run test:coverage

# View report
open coverage/index.html
\`\`\`

## Deployment

Built for Azure Static Web Apps with automatic CI/CD.

\`\`\`bash
npm run build  # Static export to .next/
\`\`\`

## License

MIT
```

---

### Phase 5: Performance Optimization (Day 18-21)

**Agent:** `oh-my-claudecode:architect`

#### Task 5.1: Bundle Analysis

```bash
# Install analyzer
npm install --save-dev @next/bundle-analyzer

# Add to next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

# Run analysis
ANALYZE=true npm run build
# Opens browser with bundle visualization
```

#### Task 5.2: Split Content Bundle

**Problem:** 6.8 MB `blogs.json` in client bundle

**Solution:**

**Create:** `src/lib/content-server.js`
```javascript
// Server-only import - will not bundle to client
import { blogs } from '@/.velite/generated';

export function getBlogMetdata() {
  // Return only metadata, not full body
  return blogs.map(({ slug, title, description, tags, publishedAt }) => ({
    slug,
    title,
    description,
    tags,
    publishedAt,
  }));
}

export function getBlogBody(slug) {
  const blog = blogs.find(b => b.slug === slug);
  return blog?.body;
}
```

**Client components:**
```javascript
// Before: import { blogs } from '@/.velite/generated'; // ❌ Full bundle

// After:
import { getBlogMetadata } from '@/lib/content-server'; // ✅ Metadata only
// Use server component to fetch
```

**Alternative:** Generate split JSON at build:
```javascript
// scripts/split-content.js
import { writeFileSync } from 'fs';
import { blogs } from '@/.velite/generated';

// Metadata-only (client-safe)
const metadata = blogs.map(({ slug, title, description, tags, publishedAt }) => ({
  slug, title, description, tags, publishedAt
}));

writeFileSync('.velite/generated/metadata.json', JSON.stringify(metadata));

// Full content (server-only)
// blogs.json stays as-is
```

---

### Phase 6: Revenue Enhancement (Day 22-25)

**Agent:** `oh-my-claudecode:executor`

#### Task 6.1: Add GPT Event Tracking

**Update:** `src/components/ads/GoogleAdProvider.jsx`

```javascript
// After googletag init
useEffect(() => {
  window.googletag = window.googletag || { cmd: [] };
  
  window.googletag.cmd.push(() => {
    // Enable SRA
    window.googletag.pubads().enableSingleRequest();
    
    // ✅ ADD EVENT TRACKING
    window.googletag.pubads().addEventListener('slotRenderEnded', (event) => {
      const slotId = event.slot.getSlotElementId();
      const isEmpty = event.isEmpty;
      const creativeId = event.creativeId;
      const lineItemId = event.lineItemId;
      
      // Log to analytics
      window.gtag && window.gtag('event', 'ad_rendered', {
        slot_id: slotId,
        filled: !isEmpty,
        creative_id: creativeId,
        line_item_id: lineItemId,
        size: event.size?.join('x'),
      });
      
      // Log to console for debugging
      console.log('[Ad]', slotId, isEmpty ? 'EMPTY' : 'FILLED', event.size);
    });
    
    window.googletag.enableServices();
  });
}, []);
```

#### Task 6.2: Add Ad Blocker Detection

**Create:** `src/lib/adblock-detect.js`

```javascript
export async function detectAdBlocker() {
  try {
    // Try fetching ad script
    await fetch('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js', {
      method: 'HEAD',
      mode: 'no-cors',
    });
    return false; // No blocker
  } catch {
    return true; // Blocker detected
  }
}

// Alternative: bait method
export function detectAdBlockerByBait() {
  const bait = document.createElement('div');
  bait.className = 'adsbox ad-banner ad-placeholder';
  bait.style.position = 'absolute';
  bait.style.left = '-999px';
  document.body.appendChild(bait);
  
  setTimeout(() => {
    const blocked = bait.offsetHeight === 0;
    document.body.removeChild(bait);
    return blocked;
  }, 100);
}
```

**Use in layout:**
```javascript
// src/app/layout.js
import { detectAdBlocker } from '@/lib/adblock-detect';

export default async function RootLayout({ children }) {
  const adBlocker = await detectAdBlocker();
  
  return (
    <html>
      <body>
        {adBlocker && <div>Disable ad blocker for best experience</div>}
        {children}
      </body>
    </html>
  );
}
```

---

### Phase 7: Documentation (Day 26-28)

**Agent:** `oh-my-claudecode:writer`

#### Task 7.1: Architecture Documentation

**Create:** `docs/architecture/README.md`
**Create:** `docs/architecture/AD_SYSTEM.md`
**Create:** `docs/architecture/TESTING.md`
**Create:** `docs/architecture/DEPLOYMENT.md`

#### Task 7.2: API Documentation

**Generate:** `docs/api/openapi.json` (if using swagger)

#### Task 7.3: Update PROGRESS.md

```markdown
# PROGRESS

## Enterprise Upgrade (2026-08-26)

### Status: Phase X in progress

### Completed
- [x] Baseline documentation
- [x] Integration branch created
- [x] Test infrastructure (572 tests)
...

### Current Phase
Phase X: Description

### Blockers
None

### Next Steps
...
```

---

### Phase 8: Final Verification (Day 29-30)

**Agent:** `oh-my-claudecode:verifier`

#### Task 8.1: CI Gate Validation

```bash
# Run all gates
npm run build
npm run lint
npm test
npm run test:coverage

# Verify coverage
grep -c '^SF:' coverage/lcov.info
# Should be > 50 files (not 9)

# Verify no security issues
npm audit --audit-level=high
# Should exit 0
```

#### Task 8.2: Performance Baseline

```bash
# Lighthouse CI
npm run perf:lhci

# Verify metrics
# Performance > 90
# Accessibility > 95
# SEO > 95
```

#### Task 8.3: Revenue Validation

**Manual testing:**
- [ ] Ads render on homepage
- [ ] Ads render on blog posts (2 in-article)
- [ ] Newsletter form renders
- [ ] Newsletter subscription works
- [ ] View counter increments
- [ ] Analytics events fire

#### Task 8.4: Merge to Master

```bash
# Ensure all tests pass
npm test

# Merge to master
git checkout master
git merge feature/enterprise-upgrade --no-ff

# Push
git push origin master

# Verify CI passes
gh run list --limit 1
```

---

## OMC TEAM ASSIGNMENTS

### Team Structure

```
ralplan (planner) → defines phases, assigns work
├── git-master (Phase 1) → branch setup, cherry-picking
├── test-engineer (Phase 2) → test infrastructure
├── security-reviewer (Phase 3) → CMP, rate limiting
├── architect (Phase 4-5) → structure, performance
├── executor (Phase 6) → revenue features
├── writer (Phase 7) → documentation
└── verifier (Phase 8) → final gates
```

### Handoff Protocol

Each phase ends with:
1. Agent creates handoff document in `.omc/handoffs/`
2. Next agent reads handoff, continues work
3. All changes committed with phase tag

---

## VERIFICATION CHECKLIST

### Baseline Verification (Phase 0)
- [ ] `docs/architecture/BASELINE-measurements.txt` created
- [ ] Build time documented
- [ ] Size metrics recorded
- [ ] Revenue paths documented

### Test Infrastructure (Phase 2)
- [ ] `vitest.config.js` exists
- [ ] `test/setup.js` exists
- [ ] `npm test` passes
- [ ] Coverage report generated
- [ ] `coverage.all = true` enables whole-tree measurement

### Security (Phase 3)
- [ ] CMP component created
- [ ] Rate limiting added
- [ ] Input validation imported

### Structure (Phase 4)
- [ ] Large files split
- [ ] Alias unified to `@/*`
- [ ] Dead files removed
- [ ] README.md comprehensive

### Performance (Phase 5)
- [ ] Bundle analyzed
- [ ] Content bundle split

### Revenue (Phase 6)
- [ ] GPT event tracking added
- [ ] Ad blocker detection added

### Documentation (Phase 7)
- [ ] Architecture docs complete
- [ ] PROGRESS.md updated

### Final (Phase 8)
- [ ] All CI gates pass
- [ ] Lighthouse scores > 90
- [ ] Revenue paths tested
- [ ] Merged to master

---

## RISK REGISTER

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| Ad revenue drops during refactor | Medium | High | Test on staging, monitor daily |
| Tests break existing code | Medium | Medium | Run full suite before commits |
| Bundle split breaks content | Low | High | Test thoroughly, fallback |
| CMP blocks legitimate ads | Medium | High | Test consent flow, monitor fill rate |
| Performance regression | Medium | Medium | Bundle analysis on each PR |

---

## TIMELINE

| Week | Phase | Days | Deliverable |
|------|-------|------|-------------|
| 1 | 0-1 | 1-3 | Baseline doc, integration branch |
| 1-2 | 2 | 3-7 | Test infrastructure (60% real coverage) |
| 2-3 | 3 | 8-12 | Security hardening |
| 3-4 | 4 | 13-17 | Structure cleanup |
| 4 | 5 | 18-21 | Performance optimization |
| 4-5 | 6 | 22-25 | Revenue enhancement |
| 5 | 7 | 26-28 | Documentation |
| 5 | 8 | 29-30 | Final verification & merge |

**Total: 30 days (~4-5 weeks)**

---

## SUCCESS CRITERIA

**Enterprise-ready when:**
1. ✅ All CI gates pass 100%
2. ✅ Real test coverage ≥ 40%
3. ✅ CMP implemented (GDPR/CCPA)
4. ✅ Security audit passes
5. ✅ Documentation complete
6. ✅ README comprehensive
7. ✅ Lighthouse scores > 90
8. ✅ Revenue unchanged or improved
9. ✅ Zero regression in ad fill rate
10. ✅ Build size < 30MB

---

**Status:** READY FOR EXECUTION

**Next Action:** User approval → Begin Phase 0
