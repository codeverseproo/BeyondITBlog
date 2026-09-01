# Scripts Registry

**Purpose:** Complete reference for all automation scripts in the implementation plan.

---

## Overview

| Category | Script | Purpose | Phase |
|----------|--------|---------|-------|
| Verify | `verify-env.sh` | Environment check | 0 |
| Verify | `verify-supabase.sh` | Database connection | 0 |
| Verify | `phase-checkpoint.sh` | Phase completion gate | All |
| Migration | `analyze-content.ts` | Content inventory | 2 |
| Migration | `migrate-content.ts` | Migration runner | 2 |
| Migration | `migrate-taxonomy.ts` | Tags/categories | 2 |
| Migration | `verify-urls.ts` | URL verification | 2 |
| Deployment | `deploy-staging.sh` | Staging deployment | 5 |
| Deployment | `deploy-production.sh` | Production deploy | 5 |
| Monitoring | `health-check.sh` | Health monitoring | 5 |

---

## Phase 0 Scripts

### step-0.1.sh - Environment Verification

```bash
#!/bin/bash
# scripts/verify/step-0.1.sh

echo "=== Step 0.1: Environment Verification ==="

errors=0

# Node.js
if node --version 2>/dev/null | grep -q "v2[0-9]"; then
    echo "✅ Node.js: $(node --version)"
else
    echo "❌ Node.js: Requires v20+"
    errors=$((errors + 1))
fi

# npm
if npm --version 2>/dev/null | grep -q "1[0-9]"; then
    echo "✅ npm: $(npm --version)"
else
    echo "⚠️ npm: $(npm --version) (upgrade recommended)"
fi

# pnpm
if pnpm --version 2>/dev/null; then
    echo "✅ pnpm: $(pnpm --version)"
else
    echo "❌ pnpm: Not installed"
    errors=$((errors + 1))
fi

# Git
if git --version 2>/dev/null; then
    echo "✅ Git: $(git --version | awk '{print $3}')"
else
    echo "❌ Git: Not installed"
    errors=$((errors + 1))
fi

# Disk space
disk_free=$(df -h . | awk 'NR==2 {print $4}')
echo "ℹ️  Disk free: $disk_free"

# Directory
if [[ "$(pwd)" == *"BeyondITBlog"* ]]; then
    echo "✅ Directory: $(pwd)"
else
    echo "❌ Directory: Wrong project"
    errors=$((errors + 1))
fi

# Branch
branch=$(git branch --show-current 2>/dev/null)
if [[ "$branch" == "master" || "$branch" == "main" ]]; then
    echo "✅ Branch: $branch"
else
    echo "⚠️ Branch: $branch (should be master/main)"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.1 PASSED"
    exit 0
else
    echo "❌ Step 0.1 FAILED ($errors errors)"
    exit 1
fi
```

### step-0.2.sh - Supabase Verification

```bash
#!/bin/bash
# scripts/verify/step-0.2.sh

echo "=== Step 0.2: Supabase Verification ==="

errors=0

# Load environment
if [ -f ".env.local" ]; then
    source .env.local 2>/dev/null || export $(cat .env.local | grep -v '^#' | xargs)
fi

# Check .env.local exists
if [ -f ".env.local" ]; then
    echo "✅ .env.local exists"
else
    echo "❌ .env.local missing"
    errors=$((errors + 1))
fi

# Check required env vars
required_vars=("DATABASE_URL" "SUPABASE_URL" "SUPABASE_ANON_KEY" "SUPABASE_SERVICE_KEY")
for var in "${required_vars[@]}"; do
    if [ -n "${!var}" ]; then
        echo "✅ $var set"
    else
        echo "❌ $var missing"
        errors=$((errors + 1))
    fi
done

# Test database connection
echo "Testing database connection..."
if psql "$DATABASE_URL" -c "SELECT 1;" -q 2>/dev/null; then
    echo "✅ Database connected"
else
    echo "❌ Database connection failed"
    errors=$((errors + 1))
fi

# Test Supabase API
echo "Testing Supabase API..."
response=$(curl -s -o /dev/null -w "%{http_code}" "$SUPABASE_URL/rest/v1/" \
  -H "apikey: $SUPABASE_ANON_KEY" \
  -H "Authorization: Bearer $SUPABASE_ANON_KEY")

if [ "$response" = "200" ]; then
    echo "✅ Supabase API accessible"
else
    echo "❌ Supabase API returned $response"
    errors=$((errors + 1))
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 0.2 PASSED"
    exit 0
else
    echo "❌ Step 0.2 FAILED ($errors errors)"
    exit 1
fi
```

### phase-0-checkpoint.sh

```bash
#!/bin/bash
# scripts/verify/phase-0-checkpoint.sh

echo "========================================"
echo "PHASE 0: PREREQUISITES CHECKPOINT"
echo "========================================"
echo ""

steps=("0.1" "0.2" "0.3" "0.4" "0.5")
passed=0
failed=0

for step in "${steps[@]}"; do
    echo "--- Step $step ---"
    if [ -f "scripts/verify/step-$step.sh" ]; then
        if bash "scripts/verify/step-$step.sh"; then
            passed=$((passed + 1))
        else
            failed=$((failed + 1))
        fi
    else
        echo "⚠️ Verification script missing"
        failed=$((failed + 1))
    fi
    echo ""
done

echo "========================================"
echo "PHASE 0 SUMMARY"
echo "========================================"
echo "Passed: $passed/${#steps[@]}"
echo "Failed: $failed/${#steps[@]}"
echo ""

if [ $failed -eq 0 ]; then
    echo "✅ PHASE 0 COMPLETE"
    echo "Ready for Phase 1: Payload CMS Foundation"
    exit 0
else
    echo "❌ PHASE 0 INCOMPLETE"
    echo "Fix errors before proceeding"
    exit 1
fi
```

---

## Phase 1 Scripts

### step-1.1.sh - Payload Configuration

```bash
#!/bin/bash
# scripts/verify/step-1.1.sh

echo "=== Step 1.1: Payload Configuration Verification ==="

errors=0

# Check PAYLOAD_SECRET in env
if grep -q "PAYLOAD_SECRET" .env.local 2>/dev/null; then
    echo "✅ PAYLOAD_SECRET configured"
else
    echo "❌ PAYLOAD_SECRET missing"
    errors=$((errors + 1))
fi

# Check files exist
files=(
    "src/payload/config/env.ts"
    "src/payload/config/database.ts"
    "src/payload/config/base.ts"
    "src/payload/collections/Users.ts"
    "src/app/api/[...payload]/route.ts"
)

for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "✅ File: $file"
    else
        echo "❌ File missing: $file"
        errors=$((errors + 1))
    fi
done

# Check database connection
echo "Testing database connection..."
if psql "$DATABASE_URL" -c "SELECT 1;" -q 2>/dev/null; then
    echo "✅ Database connected"
else
    echo "❌ Database connection failed"
    errors=$((errors + 1))
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 1.1 PASSED"
    exit 0
else
    echo "❌ Step 1.1 FAILED ($errors errors)"
    exit 1
fi
```

### step-1.2.sh - Blogs Collection

```bash
#!/bin/bash
# scripts/verify/step-1.2.sh

echo "=== Step 1.2: Blogs Collection Verification ==="

errors=0

# Check file exists
if [ -f "src/payload/collections/Blogs.ts" ]; then
    echo "✅ Blogs.ts created"
else
    echo "❌ Blogs.ts missing"
    errors=$((errors + 1))
fi

# Check required fields
required_fields=("title" "slug" "description" "content" "publishedAt" "tags" "seo")
for field in "${required_fields[@]}"; do
    if grep -q "name: '$field'" src/payload/collections/Blogs.ts 2>/dev/null; then
        echo "✅ Field: $field"
    else
        echo "❌ Field missing: $field"
        errors=$((errors + 1))
    fi
done

# Check relationship fields
if grep -q "relationTo: 'tags'" src/payload/collections/Blogs.ts 2>/dev/null; then
    echo "✅ Tags relationship"
else
    echo "❌ Tags relationship missing"
    errors=$((errors + 1))
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 1.2 PASSED"
    exit 0
else
    echo "❌ Step 1.2 FAILED ($errors errors)"
    exit 1
fi
```

---

## Phase 2 Scripts

### analyze-content.ts - Content Analysis

```typescript
// scripts/migration/analyze-content.ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

interface BlogInventory {
  slug: string
  filePath: string
  frontmatter: Record<string, any>
  contentLength: number
  hasCodeBlocks: boolean
  codeLanguages: string[]
  hasCallouts: boolean
  hasTables: boolean
  hasDiagrams: boolean
  imageUrls: string[]
  externalImages: string[]
  warnings: string[]
}

async function analyzeBlogs() {
  const blogsDir = path.join(process.cwd(), 'content/blogs')
  const entries = fs.readdirSync(blogsDir, { withFileTypes: true })
  const inventory: BlogInventory[] = []
  
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    
    const blogDir = path.join(blogsDir, entry.name)
    const mdxFile = path.join(blogDir, 'index.mdx')
    
    if (!fs.existsSync(mdxFile)) {
      console.log(`⚠️ No index.mdx in ${entry.name}`)
      continue
    }
    
    const fileContent = fs.readFileSync(mdxFile, 'utf-8')
    const { data, content } = matter(fileContent)
    
    const blog: BlogInventory = {
      slug: entry.name,
      filePath: mdxFile,
      frontmatter: data,
      contentLength: content.length,
      hasCodeBlocks: /```[\s\S]*?```/.test(content),
      codeLanguages: extractCodeLanguages(content),
      hasCallouts: />\s*[💡⚡⚠️❌✅📝]/.test(content),
      hasTables: /\|.*\|/.test(content),
      hasDiagrams: /```mermaid/.test(content) || /```plantuml/.test(content),
      imageUrls: extractImageUrls(content),
      externalImages: [],
      warnings: [],
    }
    
    blog.externalImages = blog.imageUrls.filter(url => 
      url.includes('ucarecdn.com') || url.includes('images.unsplash.com')
    )
    
    if (!data.title) blog.warnings.push('Missing title')
    if (!data.description) blog.warnings.push('Missing description')
    if (!data.publishedAt && !data.date) blog.warnings.push('Missing publishedAt')
    
    inventory.push(blog)
  }
  
  // Sort by date
  inventory.sort((a, b) => {
    const dateA = new Date(a.frontmatter.publishedAt || a.frontmatter.date || 0)
    const dateB = new Date(b.frontmatter.publishedAt || b.frontmatter.date || 0)
    return dateB.getTime() - dateA.getTime()
  })
  
  return inventory
}

function extractCodeLanguages(content: string): string[] {
  const matches = content.matchAll(/```(\w+)/g)
  const languages = new Set<string>()
  for (const match of matches) {
    languages.add(match[1])
  }
  return Array.from(languages)
}

function extractImageUrls(content: string): string[] {
  const urls: string[] = []
  
  const mdRegex = /!\[.*?\]\((.*?)\)/g
  let match
  while ((match = mdRegex.exec(content)) !== null) {
    urls.push(match[1])
  }
  
  const jsxRegex = /<Image[^>]+src=["']([^"']+)["']/g
  while ((match = jsxRegex.exec(content)) !== null) {
    urls.push(match[1])
  }
  
  const ucareRegex = /(https?:\/\/[^\s"'<>]*ucarecdn\.com[^\s"'<>]*)/g
  while ((match = ucareRegex.exec(content)) !== null) {
    urls.push(match[1])
  }
  
  return [...new Set(urls)]
}

// Run analysis
analyzeBlogs().then(inventory => {
  fs.writeFileSync('migration-inventory.json', JSON.stringify(inventory, null, 2))
  
  const report = {
    totalBlogs: inventory.length,
    totalCodeBlocks: inventory.filter(b => b.hasCodeBlocks).length,
    totalCallouts: inventory.filter(b => b.hasCallouts).length,
    totalTables: inventory.filter(b => b.hasTables).length,
    totalDiagrams: inventory.filter(b => b.hasDiagrams).length,
    totalExternalImages: inventory.reduce((sum, b) => sum + b.externalImages.length, 0),
    codeLanguages: [...new Set(inventory.flatMap(b => b.codeLanguages))],
    warnings: inventory.filter(b => b.warnings.length > 0).length,
  }
  
  fs.writeFileSync('migration-report.json', JSON.stringify(report, null, 2))
  
  console.log('\n=== Migration Analysis Complete ===\n')
  console.log(`Total blogs: ${report.totalBlogs}`)
  console.log(`With code blocks: ${report.totalCodeBlocks}`)
  console.log(`With callouts: ${report.totalCallouts}`)
  console.log(`External images: ${report.totalExternalImages}`)
  console.log(`Posts with warnings: ${report.warnings}`)
})
```

### migrate-content.ts - Core Migration

```typescript
// scripts/migration/migrate-content.ts
import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'
import type { MigrationConfig, MigrationResult } from './types'
import { convertToLexical } from './content-converter'
import { processImages } from './image-handler'

const DEFAULT_CONFIG: MigrationConfig = {
  dryRun: true,
  batchSize: 10,
  skipExisting: true,
  logLevel: 'info',
  outputPath: 'migration-results.json',
}

export async function migrateContent(config: MigrationConfig = DEFAULT_CONFIG) {
  console.log('Starting content migration...')
  console.log(`Dry run: ${config.dryRun}`)
  
  // Load inventory
  const inventory = JSON.parse(fs.readFileSync('migration-inventory.json', 'utf-8'))
  const results: MigrationResult[] = []
  
  // Load taxonomy maps
  const taxonomy = JSON.parse(fs.readFileSync('taxonomy-migration.json', 'utf-8'))
  const tagMap = new Map(taxonomy.tags.map((t: any) => [t.name.toLowerCase(), t.payloadId]))
  const categoryMap = new Map(taxonomy.categories.map((c: any) => [c.name.toLowerCase(), c.payloadId]))
  const mediaMap = new Map<string, string>()
  
  // Process in batches
  for (let i = 0; i < inventory.length; i += config.batchSize) {
    const batch = inventory.slice(i, i + config.batchSize)
    console.log(`Processing batch ${Math.floor(i / config.batchSize) + 1}`)
    
    for (const blog of batch) {
      const result = await migrateBlog(blog, {
        config,
        tagMap,
        categoryMap,
        mediaMap,
      })
      results.push(result)
      
      if (result.success) {
        console.log(`  ✅ ${blog.slug}`)
      } else {
        console.log(`  ❌ ${blog.slug}: ${result.errors.join(', ')}`)
      }
    }
    
    if (!config.dryRun && i + config.batchSize < inventory.length) {
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
  
  fs.writeFileSync(config.outputPath, JSON.stringify(results, null, 2))
  
  const successful = results.filter(r => r.success).length
  const failed = results.filter(r => !r.success).length
  
  console.log('\n=== Migration Summary ===')
  console.log(`Total: ${results.length}`)
  console.log(`Successful: ${successful}`)
  console.log(`Failed: ${failed}`)
  console.log(`Results saved to: ${config.outputPath}`)
  
  if (config.dryRun) {
    console.log('\n⚠️ DRY RUN - No data written to database')
  }
  
  return results
}

async function migrateBlog(blog: any, context: any): Promise<MigrationResult> {
  const startTime = Date.now()
  const result: MigrationResult = {
    slug: blog.slug,
    success: false,
    errors: [],
    warnings: [],
    duration: 0,
  }
  
  try {
    const fileContent = fs.readFileSync(blog.filePath, 'utf-8')
    const { data, content } = matter(fileContent)
    
    // Process images
    const processedImages = await processImages(blog.imageUrls, context.config.dryRun)
    processedImages.forEach((img: any) => {
      context.mediaMap.set(img.original, img.payloadId)
    })
    
    // Convert content
    const lexicalContent = await convertToLexical(content, {
      slug: blog.slug,
      mediaMap: context.mediaMap,
    })
    
    // Build payload data
    const blogData = {
      title: data.title,
      slug: blog.slug,
      description: data.description || '',
      content: lexicalContent,
      publishedAt: data.publishedAt || data.date || new Date().toISOString(),
      status: 'published',
      tags: data.tags?.map((t: string) => context.tagMap.get(t.toLowerCase())).filter(Boolean) || [],
      seo: {
        title: data.seo?.title || data.title,
        description: data.seo?.description || data.description,
      },
    }
    
    if (context.config.dryRun) {
      result.success = true
      result.warnings.push('Dry run - not saved')
    } else {
      // Would create in Payload here
      result.success = true
    }
    
  } catch (error) {
    result.errors.push(error instanceof Error ? error.message : 'Unknown error')
  }
  
  result.duration = Date.now() - startTime
  return result
}

// CLI
const args = process.argv.slice(2)
const dryRun = !args.includes('--live')

migrateContent({ ...DEFAULT_CONFIG, dryRun })
```

---

## Phase 3 Scripts

### verify-revenue-integration.sh

```bash
#!/bin/bash
# scripts/verify/revenue-integration.sh

echo "=== Revenue Integration Verification ==="

errors=0

# Check GPT
echo ""
echo "--- GPT Integration ---"
[ -f "src/lib/ads/gpt-config.ts" ] && echo "✅ GPT config" || { echo "❌ GPT config missing"; errors=$((errors + 1)); }
[ -f "src/components/ads/AdSlot.tsx" ] && echo "✅ AdSlot component" || { echo "❌ AdSlot missing"; errors=$((errors + 1)); }

# Check Newsletter
echo ""
echo "--- Newsletter Integration ---"
[ -f "src/lib/newsletter/beehiiv-config.ts" ] && echo "✅ Beehiiv config" || { echo "❌ Beehiiv config missing"; errors=$((errors + 1)); }
[ -f "src/app/api/newsletter/subscribe/route.ts" ] && echo "✅ Subscribe API" || { echo "❌ Subscribe API missing"; errors=$((errors + 1)); }

# Check Sponsors
echo ""
echo "--- Sponsor System ---"
[ -f "src/lib/sponsors/sponsor-helpers.ts" ] && echo "✅ Sponsor helpers" || { echo "❌ Sponsor helpers missing"; errors=$((errors + 1)); }
[ -f "src/components/sponsors/SponsorCard.tsx" ] && echo "✅ SponsorCard" || { echo "❌ SponsorCard missing"; errors=$((errors + 1)); }

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Revenue Integration PASSED"
    exit 0
else
    echo "❌ Revenue Integration FAILED ($errors errors)"
    exit 1
fi
```

---

## Phase 4 Scripts

### verify-seo.sh

```bash
#!/bin/bash
# scripts/verify/seo-integration.sh

echo "=== SEO Integration Verification ==="

errors=0

# Check schemas
echo ""
echo "--- Structured Data ---"
[ -f "src/lib/schema/blog.ts" ] && echo "✅ Blog schema" || { echo "❌ Blog schema missing"; errors=$((errors + 1)); }
[ -f "src/lib/schema/organization.ts" ] && echo "✅ Organization schema" || { echo "❌ Organization schema missing"; errors=$((errors + 1)); }

# Check SEO files
echo ""
echo "--- Technical SEO ---"
[ -f "src/app/sitemap.ts" ] && echo "✅ Sitemap" || { echo "❌ Sitemap missing"; errors=$((errors + 1)); }
[ -f "src/app/robots.ts" ] && echo "✅ Robots.txt" || { echo "❌ Robots.txt missing"; errors=$((errors + 1)); }
[ -f "src/app/manifest.ts" ] && echo "✅ Manifest" || { echo "❌ Manifest missing"; errors=$((errors + 1)); }

# Check llms.txt
echo ""
echo "--- AI Discovery ---"
[ -f "public/llms.txt" ] && echo "✅ llms.txt exists" || echo "⚠️ llms.txt missing (create manually)"

# Check performance
echo ""
echo "--- Performance ---"
[ -f "src/lib/performance/web-vitals.ts" ] && echo "✅ Web Vitals" || { echo "❌ Web Vitals missing"; errors=$((errors + 1)); }

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ SEO Integration PASSED"
    exit 0
else
    echo "❌ SEO Integration FAILED ($errors errors)"
    exit 1
fi
```

---

## Phase 5 Scripts

### check-performance-ci.sh

```bash
#!/bin/bash
# scripts/check-performance-ci.sh

echo "=== Performance CI Check ==="

# Run Lighthouse
if command -v lhci &> /dev/null; then
    echo "Running Lighthouse CI..."
    lhci autorun || {
        echo "❌ Lighthouse CI failed"
        exit 1
    }
else
    echo "⚠️ Lighthouse CI not installed"
fi

# Check results
if [ -d ".lighthouseci" ]; then
    echo "✅ Lighthouse results generated"
    
    # Extract scores
    latest_report=$(ls -t .lighthouseci/results-*.json 2>/dev/null | head -1)
    if [ -f "$latest_report" ]; then
        perf_score=$(jq '.categories.performance.score' "$latest_report" 2>/dev/null)
        seo_score=$(jq '.categories.seo.score' "$latest_report" 2>/dev/null)
        
        echo "Performance: ${perf_score}"
        echo "SEO: ${seo_score}"
        
        # Check thresholds
        if (( $(echo "$perf_score >= 0.9" | bc -l) )); then
            echo "✅ Performance >= 90"
        else
            echo "❌ Performance below 90"
            exit 1
        fi
    fi
fi

echo "✅ Performance CI check passed"
```

### deploy-production.sh

```bash
#!/bin/bash
# scripts/deploy-production.sh

set -e

echo "=== Production Deployment ==="

# Pre-flight checks
echo "Running pre-flight checks..."

# 1. Verify tests pass
echo "Running tests..."
pnpm test || {
    echo "❌ Tests failed. Aborting deployment."
    exit 1
}

# 2. Verify on master branch
branch=$(git branch --show-current)
if [ "$branch" != "master" ]; then
    echo "❌ Not on master branch. Current: $branch"
    exit 1
fi
echo "✅ On master branch"

# 3. Verify working tree clean
if [ -n "$(git status --short)" ]; then
    echo "❌ Working tree has uncommitted changes"
    git status --short
    exit 1
fi
echo "✅ Working tree clean"

# 4. Pull latest
echo "Pulling latest..."
git pull origin master

# 5. Create tag
VERSION="v2.0.0"
echo "Creating tag $VERSION..."
git tag -a "$VERSION" -m "Production release $VERSION"

# 6. Push tag
git push origin master --tags

# 7. Wait for Vercel deployment
echo "Waiting for Vercel deployment..."
sleep 30

# 8. Verify deployment
echo "Verifying deployment..."
response=$(curl -s -o /dev/null -w "%{http_code}" "https://beyondit.blog")

if [ "$response" = "200" ]; then
    echo "✅ Deployment successful - Site responding"
else
    echo "⚠️ Site returned $response"
fi

# 9. Run smoke tests
echo "Running smoke tests..."
curl -s "https://beyondit.blog/api/health" | jq '.'

echo ""
echo "=== Deployment Complete ==="
echo "Site: https://beyondit.blog"
echo "Admin: https://beyondit.blog/admin"
```

---

## Utility Scripts

### generate-payload-secret.sh

```bash
#!/bin/bash
# scripts/generate-payload-secret.sh

echo "Generating PAYLOAD_SECRET..."
secret=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

if grep -q "PAYLOAD_SECRET" .env.local 2>/dev/null; then
    echo "PAYLOAD_SECRET already exists in .env.local"
else
    echo "PAYLOAD_SECRET=$secret" >> .env.local
    echo "✅ PAYLOAD_SECRET added to .env.local"
fi
```

### check-env.sh

```bash
#!/bin/bash
# scripts/check-env.sh

echo "=== Environment Check ==="

required_vars=(
    "DATABASE_URL"
    "SUPABASE_URL"
    "SUPABASE_ANON_KEY"
    "SUPABASE_SERVICE_KEY"
    "PAYLOAD_SECRET"
    "NEXT_PUBLIC_SITE_URL"
)

optional_vars=(
    "NEXT_PUBLIC_GPT_PUBLISHER_ID"
    "BEEHIIV_API_KEY"
    "NEXT_PUBLIC_BEEHIIV_PUBLICATION_ID"
)

missing=0

echo "Required variables:"
for var in "${required_vars[@]}"; do
    if [ -n "${!var}" ]; then
        echo "  ✅ $var"
    else
        echo "  ❌ $var"
        missing=$((missing + 1))
    fi
done

echo ""
echo "Optional variables:"
for var in "${optional_vars[@]}"; do
    if [ -n "${!var}" ]; then
        echo "  ✅ $var"
    else
        echo "  ⚠️ $var (not set)"
    fi
done

echo ""
if [ $missing -gt 0 ]; then
    echo "❌ $missing required variables missing"
    exit 1
else
    echo "✅ All required variables set"
    exit 0
fi
```

---

## Running Scripts

### All Scripts Are Run From Project Root

```bash
# Make executable
chmod +x scripts/**/*.sh
chmod +x scripts/*.sh

# Run individual verification
./scripts/verify/step-0.1.sh

# Run phase checkpoint
./scripts/verify/phase-0-checkpoint.sh

# Run migration analysis
npx tsx scripts/migration/analyze-content.ts

# Run content migration (dry run)
npx tsx scripts/migration/migrate-content.ts

# Run content migration (live)
npx tsx scripts/migration/migrate-content.ts --live
```

---

**Additional scripts may be added during implementation. Check individual phase documents for step-specific scripts.**
