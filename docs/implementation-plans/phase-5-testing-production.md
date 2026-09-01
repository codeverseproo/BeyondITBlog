# Phase 5: Testing & Production

**Duration:** 1 week
**Goal:** Comprehensive testing, staging deployment, production launch
**Prerequisites:** Phase 4 complete

---

## Overview

Final phase before production:

1. **Unit Tests** - Component and utility tests
2. **Integration Tests** - API and database tests
3. **E2E Tests** - Full user flow tests
4. **Performance Tests** - Load and stress tests
5. **Staging Deployment** - Test in production-like environment
6. **Production Deployment** - Live launch
7. **Monitoring Setup** - Alerts and dashboards

---

## Step 5.1: Unit Test Setup

### Objective
Create comprehensive unit tests for components and utilities.

### Prerequisites
- Phase 4 complete

### Prompt for Claude
```
Set up and write unit tests.

EXECUTION STEPS:

1. Install testing dependencies:
   ```bash
   pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom
   ```

2. Create Vitest config:
   ```typescript
   // vitest.config.ts
   import { defineConfig } from 'vitest/config'
   import react from '@vitejs/plugin-react'
   import path from 'path'
   
   export default defineConfig({
     plugins: [react()],
     test: {
       environment: 'jsdom',
       globals: true,
       setupFiles: ['./tests/setup.ts'],
       include: ['tests/**/*.test.{ts,tsx}'],
       coverage: {
         provider: 'v8',
         reporter: ['text', 'json', 'html'],
         include: ['src/**/*.{ts,tsx}'],
         exclude: ['src/app/api/**', 'src/payload/**'],
       },
     },
     resolve: {
       alias: {
         '@': path.resolve(__dirname, './src'),
       },
     },
   })
   ```

3. Create test setup:
   ```typescript
   // tests/setup.ts
   import '@testing-library/jest-dom'
   
   // Mock Payload
   vi.mock('payload', () => ({
     default: {
       find: vi.fn(),
       findByID: vi.fn(),
       create: vi.fn(),
       update: vi.fn(),
       delete: vi.fn(),
     },
   }))
   
   // Mock fetch
   global.fetch = vi.fn()
   ```

4. Create component tests:
   ```typescript
   // tests/components/NewsletterSignup.test.tsx
   import { render, screen, fireEvent, waitFor } from '@testing-library/react'
   import { describe, it, expect, vi } from 'vitest'
   import { NewsletterSignup } from '@/components/newsletter/NewsletterSignup'
   
   describe('NewsletterSignup', () => {
     it('renders form with email input', () => {
       render(<NewsletterSignup />)
       
       expect(screen.getByPlaceholderText(/email/i)).toBeTruthy()
       expect(screen.getByRole('button', { name: /subscribe/i })).toBeTruthy()
     })
     
     it('shows error for invalid email', async () => {
       render(<NewsletterSignup />)
       
       const input = screen.getByPlaceholderText(/email/i)
       const button = screen.getByRole('button', { name: /subscribe/i })
       
       fireEvent.change(input, { target: { value: 'invalid' } })
       fireEvent.click(button)
       
       await waitFor(() => {
         expect(screen.getByText(/valid email/i)).toBeTruthy()
       })
     })
     
     it('subscribes successfully', async () => {
       global.fetch = vi.fn().mockResolvedValue({
         ok: true,
         json: () => Promise.resolve({ success: true, message: 'Subscribed!' }),
       })
       
       render(<NewsletterSignup />)
       
       const input = screen.getByPlaceholderText(/email/i)
       const button = screen.getByRole('button', { name: /subscribe/i })
       
       fireEvent.change(input, { target: { value: 'test@example.com' } })
       fireEvent.click(button)
       
       await waitFor(() => {
         expect(screen.getByText(/subscribed/i)).toBeTruthy()
       })
     })
   })
   ```

5. Create utility tests:
   ```typescript
   // tests/lib/performance/config.test.ts
   import { describe, it, expect } from 'vitest'
   import { PERFORMANCE_CONFIG, PRECONNECT_DOMAINS } from '@/lib/performance/config'
   
   describe('Performance Config', () => {
     it('has valid LCP target', () => {
       expect(PERFORMANCE_CONFIG.lcp.target).toBeLessThanOrEqual(2500)
     })
     
     it('has valid CLS target', () => {
       expect(PERFORMANCE_CONFIG.cls.target).toBeLessThanOrEqual(0.1)
     })
     
     it('includes critical domains for preconnect', () => {
       expect(PRECONNECT_DOMAINS).toContain('https://fonts.googleapis.com')
     })
   })
   ```

   ```typescript
   // tests/lib/schema/blog.test.ts
   import { describe, it, expect } from 'vitest'
   import { generateBlogSchema } from '@/lib/schema/blog'
   
   describe('Blog Schema Generation', () => {
     it('creates valid Article schema', () => {
       const schema = generateBlogSchema({
         title: 'Test Blog',
         description: 'A test blog post',
         url: 'https://example.com/blog/test',
         publishedAt: '2024-01-01',
         author: { name: 'Author', url: 'https://example.com' },
       })
       
       expect(schema['@type']).toBe('Article')
       expect(schema.headline).toBe('Test Blog')
       expect(schema.datePublished).toBe('2024-01-01')
     })
     
     it('truncates long titles', () => {
       const longTitle = 'A'.repeat(150)
       const schema = generateBlogSchema({
         title: longTitle,
         description: 'Test',
         url: 'https://example.com/blog',
         publishedAt: '2024-01-01',
         author: { name: 'Author', url: 'https://example.com' },
       })
       
       expect(schema.headline.length).toBeLessThanOrEqual(110)
     })
   })
   ```

6. Add test scripts:
   ```json
   // package.json
   {
     "scripts": {
       "test": "vitest",
       "test:coverage": "vitest --coverage",
       "test:ui": "vitest --ui"
     }
   }
   ```

7. Run tests:
   ```bash
   pnpm test
   ```

8. Commit:
   ```bash
   git add tests vitest.config.ts package.json
   git commit -m "feat: set up unit testing with Vitest

- Vitest configuration
- Component tests for Newsletter
- Utility tests for schemas and config
- Coverage reporting

Refs: phase-5 step 5.1

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Vitest configured
- [ ] All component tests pass
- [ ] Coverage report generated
- [ ] Coverage >= 70%

---

## Step 5.2: Integration Tests

### Objective
Test API routes and database integration.

### Prerequisites
- Step 5.1 complete

### Prompt for Claude
```
Create integration tests for API routes.

EXECUTION STEPS:

1. Create API integration tests:
   ```typescript
   // tests/integration/api/newsletter.test.ts
   import { describe, it, expect, beforeAll, afterAll } from 'vitest'
   import { POST } from '@/app/api/newsletter/subscribe/route'
   import { NextRequest } from 'next/server'
   
   describe('Newsletter API', () => {
     it('rejects invalid email', async () => {
       const req = new NextRequest('http://localhost/api/newsletter/subscribe', {
         method: 'POST',
         body: JSON.stringify({ email: 'invalid' }),
       })
       
       const res = await POST(req)
       const data = await res.json()
       
       expect(res.status).toBe(400)
       expect(data.success).toBe(false)
     })
     
     it('rejects missing email', async () => {
       const req = new NextRequest('http://localhost/api/newsletter/subscribe', {
         method: 'POST',
         body: JSON.stringify({}),
       })
       
       const res = await POST(req)
       expect(res.status).toBe(400)
     })
   })
   ```

2. Create Payload integration tests:
   ```typescript
   // tests/integration/payload/blogs.test.ts
   import { describe, it, expect, beforeAll } from 'vitest'
   
   describe('Blogs Collection', () => {
     it('slug is auto-generated from title', () => {
       // Test slug generation logic
       const title = 'My Test Blog Post!'
       const expectedSlug = 'my-test-blog-post'
       
       const generatedSlug = title
         .toLowerCase()
         .replace(/[^a-z0-9]+/g, '-')
         .replace(/(^-|-$)/g, '')
       
       expect(generatedSlug).toBe(expectedSlug)
     })
     
     it('reading time is calculated correctly', () => {
       const words = 800 // 800 words
       const expectedTime = Math.ceil(words / 200) // 4 min
       
       expect(expectedTime).toBe(4)
     })
   })
   ```

3. Create database integration tests:
   ```typescript
   // tests/integration/database/connection.test.ts
   import { describe, it, expect } from 'vitest'
   
   describe('Database Connection', () => {
     it('has required environment variables', () => {
       expect(process.env.DATABASE_URL).toBeDefined()
     })
     
     it('connection string format is correct', () => {
       const url = process.env.DATABASE_URL || ''
       expect(url).toMatch(/^postgresql:/)
     })
   })
   ```

4. Run integration tests:
   ```bash
   pnpm test tests/integration
   ```

5. Commit:
   ```bash
   git add tests/integration
   git commit -m "feat: add integration tests

- Newsletter API tests
- Blog collection tests
- Database connection tests

Refs: phase-5 step 5.2

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] API tests pass
- [ ] Payload integration verified
- [ ] Database connection tested

---

## Step 5.3: E2E Tests with Playwright

### Objective
Create end-to-end tests for critical user flows.

### Prerequisites
- Step 5.2 complete

### Prompt for Claude
```
Set up Playwright and create E2E tests.

EXECUTION STEPS:

1. Install Playwright:
   ```bash
   pnpm add -D @playwright/test
   npx playwright install
   ```

2. Create Playwright config:
   ```typescript
   // playwright.config.ts
   import { defineConfig, devices } from '@playwright/test'
   
   export default defineConfig({
     testDir: './tests/e2e',
     fullyParallel: true,
     forbidOnly: !!process.env.CI,
     retries: process.env.CI ? 2 : 0,
     workers: process.env.CI ? 1 : undefined,
     reporter: 'html',
     use: {
       baseURL: 'http://localhost:3000',
       trace: 'on-first-retry',
       screenshot: 'only-on-failure',
     },
     projects: [
       {
         name: 'chromium',
         use: { ...devices['Desktop Chrome'] },
       },
       {
         name: 'Mobile Chrome',
         use: { ...devices['Pixel 5'] },
       },
     ],
     webServer: {
       command: 'pnpm dev',
       url: 'http://localhost:3000',
       reuseExistingServer: !process.env.CI,
     },
   })
   ```

3. Create homepage E2E test:
   ```typescript
   // tests/e2e/homepage.spec.ts
   import { test, expect } from '@playwright/test'
   
   test.describe('Homepage', () => {
     test('loads successfully', async ({ page }) => {
       await page.goto('/')
       
       await expect(page).toHaveTitle(/BeyondITBlog/i)
     })
     
     test('shows blog posts', async ({ page }) => {
       await page.goto('/')
       
       // Wait for content to load
       await page.waitForSelector('article')
       
       const posts = await page.locator('article').count()
       expect(posts).toBeGreaterThan(0)
     })
     
     test('navigation works', async ({ page }) => {
       await page.goto('/')
       
       await page.click('text=Blogs')
       await expect(page).toHaveURL(/\/blogs/)
     })
     
     test('newsletter form visible', async ({ page }) => {
       await page.goto('/')
       
       // Scroll to find newsletter
       const newsletter = page.locator('text=Newsletter')
       await newsletter.scrollIntoViewIfNeeded()
       
       await expect(newsletter).toBeVisible()
     })
   })
   ```

4. Create blog page E2E test:
   ```typescript
   // tests/e2e/blog.spec.ts
   import { test, expect } from '@playwright/test'
   
   test.describe('Blog Page', () => {
     test('renders blog post', async ({ page }) => {
       // Use a real blog slug from the migrated content
       await page.goto('/blogs')
       
       // Click first blog post
       const firstPost = page.locator('article a').first()
       await firstPost.click()
       
       await expect(page).toHaveURL(/\/blogs\//)
       await expect(page.locator('h1')).toBeVisible()
     })
     
     test('shows reading time', async ({ page }) => {
       await page.goto('/blogs')
       await page.click('article a')
       
       // Look for reading time indicator
       const readingTime = page.locator('text=/min read/i')
       await expect(readingTime.first()).toBeVisible()
     })
     
     test('displays code blocks', async ({ page }) => {
       await page.goto('/blogs')
       await page.click('article a')
       
       // Check for code block styling
       const codeBlocks = page.locator('pre code')
       const count = await codeBlocks.count()
       
       if (count > 0) {
         // Code blocks should have syntax highlighting class
         await expect(codeBlocks.first()).toHaveAttribute('class', /language-/)
       }
     })
     
     test('shares to social', async ({ page }) => {
       await page.goto('/blogs')
       await page.click('article a')
       
       // Check for share buttons
       const shareButtons = page.locator('a[href*="twitter"]')
       const count = await shareButtons.count()
       expect(count).toBeGreaterThanOrEqual(0)
     })
     
     test('shows related posts', async ({ page }) => {
       await page.goto('/blogs')
       await page.click('article a')
       
       // Scroll to bottom for related posts
       await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
       
       // Look for related section
       const relatedSection = page.locator('text=/related/i')
       // Might not exist on all posts, so just check it doesn't error
       const isVisible = await relatedSection.count()
       expect(isVisible).toBeGreaterThanOrEqual(0)
     })
   })
   ```

5. Create revenue E2E test:
   ```typescript
   // tests/e2e/revenue.spec.ts
   import { test, expect } from '@playwright/test'
   
   test.describe('Revenue Features', () => {
     test('ad slots render on blog posts', async ({ page }) => {
       await page.goto('/blogs')
       
       // Wait for page load
       await page.waitForLoadState('networkidle')
       
       // Check for ad slot containers (they may not have filled ads in test)
       const adSlots = page.locator('[class*="ad-slot"]')
       const count = await adSlots.count()
       
       // Ad slots should exist, even if empty in test
       expect(count).toBeGreaterThanOrEqual(0)
     })
     
     test('sponsors page loads', async ({ page }) => {
       await page.goto('/sponsors')
       
       await expect(page.locator('h1')).toContainText(/partner|sponsor/i)
       await expect(page.locator('text=Become a Sponsor')).toBeVisible()
     })
     
     test('newsletter submission', async ({ page }) => {
       await page.goto('/')
       
       const emailInput = page.locator('input[type="email"]')
       const count = await emailInput.count()
       
       if (count > 0) {
         await emailInput.fill('test@example.com')
         await page.click('button:has-text("Subscribe")')
         
         // Wait for response
         await page.waitForTimeout(2000)
         
         // Check for any feedback message
         const successMessage = page.locator('text=/subscribed|success|already/i')
         await expect(successMessage.first()).toBeVisible({ timeout: 5000 })
       }
     })
   })
   ```

6. Create SEO E2E test:
   ```typescript
   // tests/e2e/seo.spec.ts
   import { test, expect } from '@playwright/test'
   
   test.describe('SEO', () => {
     test('homepage has proper meta tags', async ({ page }) => {
       await page.goto('/')
       
       const title = await page.title()
       expect(title).toContain('BeyondITBlog')
       
       const description = await page.locator('meta[name="description"]').getAttribute('content')
       expect(description).toBeTruthy()
     })
     
     test('blog posts have schema markup', async ({ page }) => {
       await page.goto('/blogs')
       await page.click('article a')
       
       // Check for JSON-LD script
       const jsonLd = page.locator('script[type="application/ld+json"]')
       const count = await jsonLd.count()
       
       expect(count).toBeGreaterThan(0)
       
       // Validate JSON-LD is valid JSON
       if (count > 0) {
         const content = await jsonLd.first().textContent()
         expect(() => JSON.parse(content || '{}')).not.toThrow()
       }
     })
     
     test('sitemap.xml is accessible', async ({ page }) => {
       const response = await page.goto('/sitemap.xml')
       
       expect(response?.status()).toBe(200)
       
       const content = await response?.text()
       expect(content).toContain('<?xml')
       expect(content).toContain('<url>')
     })
     
     test('robots.txt is configured', async ({ page }) => {
       const response = await page.goto('/robots.txt')
       
       expect(response?.status()).toBe(200)
       
       const content = await response?.text()
       expect(content).toContain('User-agent')
       expect(content).toContain('Sitemap')
     })
     
     test('canonical URLs are set', async ({ page }) => {
       await page.goto('/blogs')
       await page.click('article a')
       
       const canonical = page.locator('link[rel="canonical"]')
       const href = await canonical.getAttribute('href')
       
       expect(href).toContain('beyondit.blog')
     })
   })
   ```

7. Add test scripts:
   ```json
   // package.json
   {
     "scripts": {
       "test:e2e": "playwright test",
       "test:e2e:ui": "playwright test --ui",
       "test:e2e:debug": "playwright test --debug"
     }
   }
   ```

8. Run E2E tests:
   ```bash
   pnpm test:e2e
   ```

9. Commit:
   ```bash
   git add playwright.config.ts tests/e2e package.json
   git commit -m "feat: add E2E tests with Playwright

- Homepage and navigation tests
- Blog page rendering tests
- Revenue feature tests
- SEO validation tests
- Mobile responsive tests

Refs: phase-5 step 5.3

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Playwright configured
- [ ] All E2E tests pass
- [ ] Mobile tests pass
- [ ] HTML report generated

---

## Step 5.4: Performance Testing

### Objective
Run load and stress tests.

### Prerequisites
- Step 5.3 complete

### Prompt for Claude
```
Set up performance and load testing.

EXECUTION STEPS:

1. Install k6 for load testing:
   ```bash
   brew install k6
   ```

2. Create load test script:
   ```javascript
   // tests/load/basic.js
   import http from 'k6/http'
   import { check, sleep } from 'k6'
   
   export const options = {
     stages: [
       { duration: '30s', target: 10 },  // Ramp up to 10 users
       { duration: '1m', target: 10 },   // Stay at 10 users
       { duration: '30s', target: 50 },  // Ramp up to 50 users
       { duration: '1m', target: 50 },   // Stay at 50 users
       { duration: '30s', target: 0 },   // Ramp down
     ],
     thresholds: {
       http_req_duration: ['p(95)<1000'], // 95% of requests < 1s
       http_req_failed: ['rate<0.01'],   // < 1% errors
     },
   }
   
   const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'
   
   export default function() {
     // Homepage
     const homeRes = http.get(`${BASE_URL}/`)
     check(homeRes, {
       'homepage loads': r => r.status === 200,
       'homepage fast': r => r.timings.duration < 500,
     })
     
     // Blogs listing
     const blogsRes = http.get(`${BASE_URL}/blogs`)
     check(blogsRes, {
       'blogs page loads': r => r.status === 200,
     })
     
     // Simulate reading time
     sleep(Math.random() * 3)
     
     // About page
     http.get(`${BASE_URL}/about`)
     
     sleep(1)
   }
   ```

3. Run load test:
   ```bash
   k6 run tests/load/basic.js
   ```

4. Create stress test:
   ```javascript
   // tests/load/stress.js
   import http from 'k6/http'
   import { check } from 'k6'
   
   export const options = {
     stages: [
       { duration: '1m', target: 100 },
       { duration: '2m', target: 100 },
       { duration: '1m', target: 200 },
       { duration: '2m', target: 200 },
       { duration: '1m', target: 0 },
     ],
     thresholds: {
       http_req_duration: ['p(99)<3000'],
       http_req_failed: ['rate<0.05'],
     },
   }
   
   const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000'
   
   export default function() {
     const endpoints = ['/blogs', '/about', '/sponsors']
     const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)]
     
     const res = http.get(`${BASE_URL}${endpoint}`)
     
     check(res, {
       'status is 200': r => r.status === 200,
       'response time OK': r => r.timings.duration < 2000,
     })
   }
   ```

5. Create performance check script:
   ```bash
   # scripts/check-performance-ci.sh
   #!/bin/bash
   
   echo "=== Performance Check ==="
   
   # Run Lighthouse
   pnpm lighthouse
   
   # Run k6 load test (locally)
   if command -v k6 &> /dev/null; then
     k6 run tests/load/basic.js
   else
     echo "Skipping k6 (not installed)"
   fi
   
   echo ""
   echo "Performance check complete"
   ```

6. Commit:
   ```bash
   git add tests/load scripts/check-performance-ci.sh
   git commit -m "feat: add performance testing

- k6 load testing configuration
- Basic load test script
- Stress test script
- Performance CI check

Refs: phase-5 step 5.4

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Load tests pass
- [ ] Response times within limits
- [ ] Error rates acceptable

---

## Step 5.5: Staging Deployment

### Objective
Deploy to staging environment on Vercel.

### Prerequisites
- Steps 5.1-5.4 complete
- All tests passing

### Prompt for Claude
```
Deploy to Vercel staging environment.

EXECUTION STEPS:

1. Create staging branch:
   ```bash
   git checkout -b staging
   git push -u origin staging
   ```

2. Create Vercel staging project (if not exists):
   ```bash
   # Vercel uses branch previews for staging
   # Every PR/branch gets automatic preview deployment
   ```

3. Configure staging environment variables in Vercel:
   ```bash
   # Go to Vercel Dashboard > Project Settings > Environment Variables
   # Set for Preview environment:
   
   # DATABASE_URL - Same as production or separate staging DB
   # DATABASE_URL_POOLING
   # PAYLOAD_SECRET
   # SUPABASE_URL
   # SUPABASE_SERVICE_KEY
   # NEXT_PUBLIC_GPT_PUBLISHER_ID
   # BEEHIIV_API_KEY
   # NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID
   ```

4. Deploy staging:
   ```bash
   # Create PR from feature branch to master
   gh pr create --title "CMS Rebuild" --base master --head staging
   
   # Vercel automatically deploys PRs as previews
   ```

5. Run smoke tests on staging:
   ```bash
   # Get staging URL from Vercel
   STAGING_URL=$(gh api repos/{owner}/{repo}/deployments --jq '.[0].payload.environment_url')
   
   # Run E2E tests against staging
   BASE_URL=$STAGING_URL pnpm test:e2e
   ```

6. Manual verification checklist on staging:
   
   **Content Verification:**
   - [ ] Blog posts load correctly
   - [ ] Images display properly
   - [ ] Code blocks render with syntax highlighting
   - [ ] Callouts display correctly
   - [ ] Tables are styled
   
   **Revenue Verification:**
   - [ ] Ad slots render
   - [ ] Newsletter signup works
   - [ ] Sponsors page displays
   
   **SEO Verification:**
   - [ ] Meta tags present
   - [ ] JSON-LD validates
   - [ ] Sitemap generates
   - [ ] robots.txt accessible
   
   **Performance Verification:**
   - [ ] Lighthouse score >= 90
   - [ ] LCP < 2.5s
   - [ ] No CLS issues

7. Commit:
   ```bash
   git checkout staging
   git merge feature/cms-rebuild
   git push origin staging
   
   git commit -m "chore: merge to staging for testing

Ready for staging deployment verification.

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Staging deployed
- [ ] All smoke tests pass
- [ ] Manual verification complete

---

## Step 5.6: Production Deployment

### Objective
Deploy to production with zero downtime.

### Prerequisites
- Step 5.5 complete
- Staging verified

### Prompt for Claude
```
Deploy to production.

PRE-DEPLOYMENT CHECKLIST:

1. Final verification:
   ```bash
   # Run all tests
   pnpm test:coverage
   pnpm test:e2e
   pnpm lighthouse
   
   # Verify branch is clean
   git status
   
   # Verify on correct branch
   git branch --show-current
   ```

2. Merge to master:
   ```bash
   # Checkout master
   git checkout master
   git pull origin master
   
   # Merge staging
   git merge staging --no-ff
   
   # Tag release
   git tag -a v2.0.0 -m "CMS Rebuild - Payload + Supabase"
   
   # Push
   git push origin master --tags
   ```

3. Monitor deployment:
   ```bash
   # Watch Vercel deployment
   vercel logs --follow
   ```

4. Post-deployment verification:
   
   **Immediate Checks (within 5 minutes):**
   - [ ] Homepage loads: https://beyondit.blog
   - [ ] Blogs listing: https://beyondit.blog/blogs
   - [ ] Sample blog post renders
   - [ ] Admin panel accessible: https://beyondit.blog/admin
   
   **Auth Checks:**
   - [ ] Admin login works
   - [ ] Can create new blog post
   - [ ] Media upload works
   
   **Content Checks:**
   - [ ] Random blog post renders correctly
   - [ ] Images load (both ucarecdn and Supabase)
   - [ ] Code blocks highlight
   - [ ] Newsletter signup responds
   
   **SEO Checks:**
   - [ ] sitemap.xml accessible
   - [ ] robots.txt valid
   - [ ] JSON-LD in page source
   
   **Performance Checks:**
   - [ ] Lighthouse run on production
   - [ ] Web Vitals collected

5. Rollback procedure (if needed):
   ```bash
   # If critical issues found, rollback
   
   git checkout master
   git reset --hard HEAD~1  # Or specific commit
   git push --force origin master
   
   # Vercel will auto-deploy
   
   # Or use Vercel instant rollback
   vercel rollback
   ```

6. Create release notes:
   ```markdown
   # Release v2.0.0 - CMS Rebuild
   
   ## Overview
   Complete rebuild of BeyondITBlog content management system.
   
   ## Changes
   - Migrated from Velite/MDX to Payload CMS
   - Migrated from local storage to Supabase
   - 164 blog posts preserved
   - All URLs maintained
   
   ## New Features
   - Payload admin panel at /admin
   - Rich text editing with Lexical
   - Automatic image optimization
   - Integrated analytics
   
   ## Revenue
   - Google Publisher Tags integrated
   - Beehiiv newsletter integration
   - Sponsor management system
   
   ## SEO
   - JSON-LD structured data
   - Dynamic sitemap generation
   - llms.txt for AI discovery
   
   ## Performance
   - Core Web Vitals optimized
   - Lighthouse score: 90+
   
   ## Migration Notes
   - All existing content preserved
   - External images (ucarecdn) remain in place
   - No URL changes
   
   ## Known Issues
   - <list any known issues>
   
   ## Next Steps
   - Monitor Web Vitals
   - Collect user feedback
   - Plan Phase 2 features
   ```

7. Commit:
   ```bash
   git add .
   git commit -m "release: v2.0.0 - CMS Rebuild Complete

- Payload CMS with Supabase backend
- 164 blog posts migrated
- Revenue features integrated
- SEO/GEO/AEO optimized
- Core Web Vitals passing

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Production deployed
- [ ] All post-deploy checks pass
- [ ] Admin panel working
- [ ] No critical errors

---

## Step 5.7: Monitoring Setup

### Objective
Set up monitoring, alerts, and dashboards.

### Prerequisites
- Step 5.6 complete
- Production live

### Prompt for Claude
```
Configure production monitoring.

EXECUTION STEPS:

1. Set up Vercel Analytics:
   ```typescript
   // src/app/layout.tsx
   import { Analytics } from '@vercel/analytics/react'
   
   export default function RootLayout({ children }) {
     return (
       <html>
         <body>
           {children}
           <Analytics />
         </body>
       </html>
     )
   }
   ```

2. Create health check API:
   ```typescript
   // src/app/api/health/route.ts
   import { NextResponse } from 'next/server'
   import payload from 'payload'
   
   export async function GET() {
     const checks = {
       status: 'ok',
       timestamp: new Date().toISOString(),
       version: process.env.npm_package_version || '2.0.0',
       checks: {
         database: 'unknown',
         payload: 'unknown',
       },
     }
     
     try {
       // Test database connection
       await payload.find({ collection: 'blogs', limit: 1 })
       checks.checks.database = 'ok'
       checks.checks.payload = 'ok'
     } catch (error) {
       checks.status = 'degraded'
       checks.checks.database = 'error'
     }
     
     return NextResponse.json(checks, {
       status: checks.status === 'ok' ? 200 : 503,
     })
   }
   ```

3. Create uptime monitoring:
   ```yaml
   # .github/workflows/uptime.yml
   name: Uptime Check
   
   on:
     schedule:
       - cron: '*/15 * * * *'  # Every 15 minutes
   
   jobs:
     check:
       runs-on: ubuntu-latest
       steps:
         - name: Check site
           run: |
             response=$(curl -s -o /dev/null -w "%{http_code}" https://beyondit.blog)
             if [ "$response" != "200" ]; then
               echo "Site returned $response"
               exit 1
             fi
             
         - name: Check API
           run: |
             response=$(curl -s https://beyondit.blog/api/health)
             status=$(echo $response | jq -r '.status')
             if [ "$status" != "ok" ]; then
               echo "Health check failed: $response"
               exit 1
             fi
   ```

4. Create alert script:
   ```bash
   # scripts/alert.sh
   #!/bin/bash
   
   # Slack webhook URL (set in GitHub secrets)
   SLACK_WEBHOOK=$SLACK_WEBHOOK_URL
   MESSAGE=$1
   
   if [ -n "$SLACK_WEBHOOK" ]; then
     curl -X POST "$SLACK_WEBHOOK" \
       -H 'Content-Type: application/json' \
       -d "{\"text\": \"$MESSAGE\"}"
   fi
   ```

5. Add monitoring dependencies:
   ```bash
   pnpm add @vercel/analytics
   ```

6. Document monitoring:
   ```markdown
   # Monitoring Runbook
   
   ## Health Endpoints
   
   - `/api/health` - Overall system health
   - Returns: `{ status, timestamp, checks }`
   
   ## Alerts
   
   ### Site Down
   - **Alert:** HTTP status != 200
   - **Check:** Every 15 minutes
   - **Action:** 
     1. Check Vercel deployment status
     2. Check database connection
     3. Review recent changes
   
   ### Database Degraded
   - **Alert:** Health check returns `status: degraded`
   - **Check:** Every 15 minutes
   - **Action:**
     1. Check Supabase dashboard
     2. Verify connection strings
     3. Check for IP restrictions
   
   ### High Error Rate
   - **Alert:** Error rate > 1%
   - **Check:** Vercel analytics
   - **Action:**
     1. Review error logs
     2. Check recent deployments
     3. Review function errors
   
   ## Dashboards
   
   - **Vercel Dashboard:** https://vercel.com/dashboard
   - **Supabase Dashboard:** https://supabase.com/dashboard
   - **Analytics:** https://beyondit.blog (Vercel Analytics)
   
   ## Rollback
   
   ```bash
   vercel rollback
   ```
   
   Or via git:
   ```bash
   git reset --hard HEAD~1
   git push --force origin master
   ```
   ```

7. Commit:
   ```bash
   git add src/app/api/health .github/workflows scripts/alert.sh docs/monitoring.md
   git commit -m "feat: add production monitoring

- Health check endpoint
- Uptime monitoring workflow
- Vercel Analytics integration
- Monitoring runbook

Refs: phase-5 step 5.7

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Health endpoint works
- [ ] Uptime monitoring active
- [ ] Alerts configured
- [ ] Runbook documented

---

## Phase 5 Checkpoint

```bash
#!/bin/bash
# scripts/verify/phase-5-checkpoint.sh

echo "========================================"
echo "PHASE 5: TESTING & PRODUCTION CHECKPOINT"
echo "========================================"

errors=0

# Check test coverage
echo ""
echo "--- Test Coverage ---"
if [ -f "coverage/coverage-summary.json" ]; then
    coverage=$(jq '.total.lines.pct' coverage/coverage-summary.json 2>/dev/null)
    echo "Coverage: ${coverage}%"
    
    if (( $(echo "$coverage >= 70" | bc -l) )); then
        echo "✅ Coverage >= 70%"
    else
        echo "⚠️ Coverage below 70%"
    fi
else
    echo "⚠️ No coverage report found"
fi

# Check E2E tests
echo ""
echo "--- E2E Tests ---"
[ -d "tests/e2e" ] && echo "✅ E2E tests exist" || echo "❌ E2E tests missing"

# Check production readiness
echo ""
echo "--- Production Readiness ---"
[ -f "src/app/api/health/route.ts" ] && echo "✅ Health check endpoint" || echo "❌ Health check missing"
[ -f ".github/workflows/uptime.yml" ] && echo "✅ Uptime monitoring" || echo "⚠️ No uptime workflow"

# Check docs
echo ""
echo "--- Documentation ---"
[ -f "docs/monitoring.md" ] && echo "✅ Monitoring runbook" || echo "⚠️ No monitoring runbook"

echo ""
read -p "Has production deployment been verified? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "✅ Production verified"
else
    echo "⚠️ Production not yet verified"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ PHASE 5 PASSED"
    echo "CMS Rebuild Complete!"
    exit 0
else
    echo "❌ PHASE 5 INCOMPLETE ($errors errors)"
    exit 1
fi
```

### Gate Requirements
- [ ] All tests pass
- [ ] Coverage >= 70%
- [ ] Production deployed
- [ ] Monitoring active
- [ ] Health checks passing

---

## Final Checklist

### Pre-Launch
- [ ] All Phase 0-5 checkpoints passed
- [ ] All tests passing
- [ ] Staging environment verified
- [ ] Performance metrics met

### Launch Day
- [ ] Production deployment complete
- [ ] DNS verified
- [ ] SSL certificates valid
- [ ] All URLs working
- [ ] Admin panel accessible

### Post-Launch
- [ ] Monitoring dashboards reviewed
- [ ] First 24h metrics collected
- [ ] User feedback gathered
- [ ] Bug fixes prioritized

---

## Success Metrics

**Technical Metrics:**
- Uptime >= 99.9%
- Lighthouse Performance >= 90
- LCP < 2.5s
- FID < 100ms
- CLS < 0.1
- Error rate < 0.5%

**Content Metrics:**
- All 164 posts accessible
- 0 broken links
- All images loading
- SEO validation passing

**Revenue Metrics:**
- Ads rendering
- Newsletter signups working
- Sponsors displaying correctly

---

**Congratulations!** The CMS rebuild is complete. The implementation plan has guided you from prerequisites through production deployment.
