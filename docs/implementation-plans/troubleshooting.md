# Troubleshooting Guide

**Purpose:** Common issues and solutions for CMS rebuild implementation.

---

## Quick Reference

| Issue Type | Common Problems | Resolution |
|------------|-----------------|------------|
| Environment | Node version, env vars | See Phase 0 troubleshooting |
| Database | Connection, SSL, pooling | See Database section |
| Payload | Config errors, collections | See Payload section |
| Migration | Content errors, images | See Migration section |
| Deployment | Build errors, Vercel | See Deployment section |
| Performance | Core Web Vitals | See Performance section |

---

## Phase 0: Environment Issues

### Node.js Version Mismatch

**Problem:** Node.js version is below 20.

```bash
node --version
# v18.x.x
```

**Solution:**
```bash
# Install nvm if not present
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
source ~/.zshrc

# Install Node 20
nvm install 20
nvm use 20
nvm alias default 20

# Verify
node --version  # Should show v20.x.x
```

---

### pnpm Not Found

**Problem:**
```bash
pnpm: command not found
```

**Solution:**
```bash
npm install -g pnpm

# Verify
pnpm --version
```

---

### Environment Variables Missing

**Problem:**
```
Error: DATABASE_URL is required
```

**Solution:**
```bash
# Check .env.local exists
ls -la .env.local

# If missing, create from example
cp .env.example .env.local

# Edit with your values
nano .env.local
```

**Required Variables:**
```bash
DATABASE_URL=postgresql://postgres:PASSWORD@db.xxx.supabase.co:5432/postgres
DATABASE_URL_POOLING=postgresql://postgres:PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
PAYLOAD_SECRET=your-64-char-secret-here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## Database Issues

### Connection Refused

**Problem:**
```
Error: connect ECONNREFUSED
```

**Causes & Solutions:**

1. **Supabase project is paused (free tier):**
   - Go to https://supabase.com/dashboard
   - Click "Restore" on your paused project
   - Wait for project to wake up

2. **Wrong host in connection string:**
   ```bash
   # Check host
   echo $DATABASE_URL | sed 's/.*@\(.*\):.*/\1/'
   
   # Should show: db.xxx.supabase.co
   ```

3. **Firewall blocking:**
   - Supabase free tier allows all IPs by default
   - Check if corporate firewall blocks PostgreSQL port 5432

---

### SSL Certificate Error

**Problem:**
```
Error: self signed certificate
```

**Solution:**
```bash
# Add sslmode to connection string
DATABASE_URL="postgresql://...?sslmode=no-verify"
```

**Or in database config:**
```typescript
// src/payload/config/database.ts
export const databaseAdapter = postgresAdapter({
  pool: {
    connectionString: process.env.DATABASE_URL,
    ssl: {
      rejectUnauthorized: false,
    },
  },
})
```

---

### Pooling Connection Issues

**Problem:**
```
Error: too many connections
```

**Solution:**
```bash
# Use pooling URL for serverless
DATABASE_URL_POOLING=postgresql://postgres:PASSWORD@aws-0-region.pooler.supabase.com:6543/postgres

# In database config, use pooling URL
export const databaseAdapter = postgresAdapter({
  pool: {
    connectionString: process.env.DATABASE_URL_POOLING || process.env.DATABASE_URL,
  },
})
```

---

### Authentication Failed

**Problem:**
```
Error: password authentication failed for user "postgres"
```

**Solutions:**

1. **Check password is correct:**
   - Login to Supabase dashboard
   - Go to Project Settings > Database
   - Reset password if needed

2. **Check for special characters:**
   ```bash
   # If password has @ or #, URL encode it
   # @ → %40
   # # → %23
   ```

3. **Verify connection string format:**
   ```
   postgresql://postgres:PASSWORD@HOST:PORT/DATABASE
   ```

---

## Payload CMS Issues

### Payload Won't Initialize

**Problem:**
```
Error: Payload initialization failed
```

**Debug Steps:**
```bash
# Check all env vars
./scripts/check-env.sh

# Check database
psql "$DATABASE_URL" -c "SELECT 1;"

# Check Payload secret length
echo $PAYLOAD_SECRET | wc -c  # Should be 64+
```

---

### Collection Not Found

**Problem:**
```
Error: Collection with slug "blogs" not found
```

**Solution:**
```typescript
// Verify collection is imported in config
// src/payload/config/base.ts

import Blogs from '../collections/Blogs'
import Users from '../collections/Users'
// ... all collections

export default buildConfig({
  collections: [Users, Blogs, /* all collections */],
})
```

---

### Access Denied

**Problem:**
```
Error: You are not allowed to perform this action
```

**Solution:**
```typescript
// Check access control in collection
// src/payload/collections/Blogs.ts

export const Blogs: CollectionConfig = {
  // ...
  access: {
    read: () => true,  // Public read
    create: ({ req: { user } }) => Boolean(user),  // Authenticated users
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => user?.role === 'admin',  // Admin only
  },
}
```

---

### Rich Text Not Rendering

**Problem:** Content shows as JSON instead of rendered HTML.

**Solution:**
```typescript
// Use Lexical renderer component
import { RichText } from '@payloadcms/richtext-lexical'

function BlogPost({ blog }) {
  return (
    <article>
      <RichText content={blog.content} />
    </article>
  )
}
```

---

## Migration Issues

### Content Not Migrating

**Problem:**
```
Migration shows 0 blogs migrated
```

**Debug Steps:**
```bash
# Check inventory exists
ls -la migration-inventory.json

# Check content directory
ls content/blogs/ | wc -l  # Should show 164+

# Run analysis
npx tsx scripts/migration/analyze-content.ts

# Check report
cat migration-report.json | jq '.totalBlogs'
```

---

### Code Blocks Missing Language

**Problem:** Code blocks show as plain text.

**Solution:**
```typescript
// Ensure language is set in conversion
// scripts/migration/content-converter.ts

case 'code':
  return {
    type: 'code-block',
    language: node.lang || 'text',  // Default to 'text'
    code: node.value,
  }
```

**Post-migration fix:**
```typescript
// Fix code blocks without language
const blogs = await payload.find({
  collection: 'blogs',
  where: {
    'content.children.type': { equals: 'code-block' },
  },
})

for (const blog of blogs.docs) {
  // Update language field
}
```

---

### Images Not Loading

**Problem:**
```
404 on image URLs
```

**Checklist:**

1. **External images (ucarecdn):**
   ```bash
   # Verify URL is correct
   curl -I https://ucarecdn.com/xxx/image.jpg
   ```

2. **Uploaded images:**
   ```bash
   # Check Supabase storage
   # Go to Supabase Dashboard > Storage > blog-media
   ```

3. **Check media collection:**
   ```typescript
   // Verify media is linked correctly
   const media = await payload.find({
     collection: 'media',
     where: { url: { contains: 'example.jpg' } },
   })
   ```

---

### Slug Conflicts

**Problem:**
```
Error: A blog with this slug already exists
```

**Solution:**
```bash
# Find duplicates in migration
cat migration-inventory.json | jq '.[].slug' | sort | uniq -d

# Fix before migration or merge duplicates
```

---

## Build & Deployment Issues

### Build Fails

**Problem:**
```
Error: Build failed
```

**Debug Steps:**
```bash
# Run build locally
pnpm build

# Check for TypeScript errors
pnpm tsc --noEmit

# Check for ESLint errors
pnpm lint

# Check for missing dependencies
pnpm install
```

---

### Environment Variables Not Set

**Problem:**
```
 ReferenceError: process.env.DATABASE_URL is undefined
```

**Solution in Vercel:**
1. Go to Project Settings > Environment Variables
2. Add all required variables
3. Redeploy

```bash
# Via CLI
vercel env add DATABASE_URL
vercel env add SUPABASE_URL
# ... etc
```

---

### Vercel Memory Limit

**Problem:**
```
Error: Exceeded memory limit
```

**Solution:**
```javascript
// next.config.js
module.exports = {
  // Increase memory for serverless functions
  experimental: {
    serverComponentsExternalPackages: ['payload'],
  },
}
```

**Or use ISR instead of SSR:**
```typescript
// src/app/blogs/[slug]/page.tsx
export const revalidate = 3600 // Revalidate every hour

export default async function BlogPage({ params }) {
  // Static generation with revalidation
}
```

---

### API Route Timeout

**Problem:**
```
Error: Function timed out
```

**Solution:**
```typescript
// Increase timeout in route
export const maxDuration = 30 // seconds

export async function GET(request: NextRequest) {
  // Your handler
}
```

---

## Performance Issues

### LCP Too High

**Problem:** LCP > 2500ms

**Solutions:**

1. **Optimize images:**
   ```typescript
   // Use next/image with priority
   <Image 
     src={banner} 
     alt={title}
     priority  // Preload LCP image
     sizes="(max-width: 768px) 100vw, 50vw"
   />
   ```

2. **Preconnect to origins:**
   ```typescript
   // In layout.tsx
   <head>
     <link rel="preconnect" href="https://ucarecdn.com" />
     <link rel="preconnect" href="https://fonts.googleapis.com" />
   </head>
   ```

3. **Use blur placeholder:**
   ```typescript
   <Image
     placeholder="blur"
     blurDataURL={generateBlurDataURL()}
   />
   ```

---

### CLS Issues

**Problem:** CLS > 0.1

**Solutions:**

1. **Set image dimensions:**
   ```typescript
   // Always provide width/height
   <Image src={src} width={800} height={450} />
   ```

2. **Reserve space for dynamic content:**
   ```css
   .ad-slot {
     min-height: 250px;
   }
   ```

3. **Use CSS aspect-ratio:**
   ```css
   .video-embed {
     aspect-ratio: 16/9;
   }
   ```

---

### JavaScript Too Large

**Problem:** Bundle size > 200KB

**Solutions:**

1. **Analyze bundle:**
   ```bash
   ANALYZE=true pnpm build
   ```

2. **Dynamic imports:**
   ```typescript
   // Replace heavy imports with dynamic
   const HeavyComponent = dynamic(() => import('./Heavy'), {
     loading: () => <Skeleton />,
   })
   ```

3. **Tree-shake unused code:**
   ```typescript
   // Import only what you need
   import { format } from 'date-fns'
   // NOT: import * as dateFns from 'date-fns'
   ```

---

## SEO Issues

### JSON-LD Invalid

**Problem:** Google Rich Results Test fails

**Debug:**
```typescript
// Log generated schema
console.log(JSON.stringify(schema, null, 2))

// Validate with schema.org
// https://validator.schema.org/
```

**Common fixes:**
```typescript
// Ensure @context is set
{
  "@context": "https://schema.org",
  "@type": "Article",
  // ...
}

// Don't include undefined fields
const schema = {
  headline: title,
  ...(description && { description }),  // Only if exists
}
```

---

### Sitemap Not Generating

**Problem:**
```
// sitemap.xml returns 404
```

**Solution:**
```bash
# Check sitemap.ts location
ls src/app/sitemap.ts

# Must be in app directory (or src/app for src dir)

# Test locally
curl http://localhost:3000/sitemap.xml
```

---

### robots.txt Blocking Too Much

**Problem:** Legitimate bots blocked

**Solution:**
```typescript
// src/app/robots.ts
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api'],  // Only disallow what's needed
      },
      // Allow AI crawlers explicitly
      {
        userAgent: 'GPTBot',
        allow: '/',
      },
    ],
  }
}
```

---

## Admin Panel Issues

### Can't Login

**Problem:**
```
Invalid credentials
```

**Solution:**
```bash
# Create new admin user via script
npx tsx scripts/create-admin.ts
```

```typescript
// scripts/create-admin.ts
import payload from 'payload'
import config from '../src/payload/config/base'

async function createAdmin() {
  await payload.init({ config })
  
  const existing = await payload.find({
    collection: 'users',
    where: { role: { equals: 'admin' } },
    limit: 1,
  })
  
  if (existing.totalDocs > 0) {
    console.log('Admin already exists:', existing.docs[0].email)
    return
  }
  
  const admin = await payload.create({
    collection: 'users',
    data: {
      email: 'admin@beyondit.blog',
      password: 'changeme',
      role: 'admin',
      firstName: 'Admin',
    },
  })
  
  console.log('Admin created:', admin.email)
}

createAdmin()
```

---

### Admin Panel Slow

**Problem:** Admin panel takes > 5s to load

**Solutions:**

1. **Use database pooling:**
   ```typescript
   // In Payload config
   db: postgresAdapter({
     pool: {
       connectionString: process.env.DATABASE_URL_POOLING,
     },
   })
   ```

2. **Reduce default columns:**
   ```typescript
   admin: {
     defaultColumns: ['title', 'publishedAt'],  // Fewer columns
   }
   ```

3. **Add database indexes:**
   ```sql
   CREATE INDEX idx_blogs_slug ON blogs(slug);
   CREATE INDEX idx_blogs_published ON blogs(publishedAt);
   ```

---

### Media Upload Fails

**Problem:**
```
Error uploading file
```

**Debug:**
```bash
# Check Supabase credentials
echo $SUPABASE_URL
echo $SUPABASE_SERVICE_KEY | head -c 20

# Test storage
curl -X POST "$SUPABASE_URL/storage/v1/bucket/blog-media/upload" \
  -H "apikey: $SUPABASE_SERVICE_KEY" \
  -H "Authorization: Bearer $SUPABASE_SERVICE_KEY"
```

---

## Recovery Procedures

### Database Rollback

**Problem:** Need to undo migration

**Steps:**
```bash
# 1. Supabase Dashboard > Database > Backups
# 2. Select backup before migration
# 3. Click "Restore"

# Or use Point-in-Time Recovery (PITR)
# Supabase Dashboard > Database > PITR
```

---

### Code Rollback

**Problem:** Need to revert deployment

**Via Vercel:**
```bash
vercel rollback
```

**Via Git:**
```bash
# Find previous good commit
git log --oneline -10

# Reset to that commit
git reset --hard <commit-hash>

# Force push
git push --force origin master
```

---

### Emergency Mode

**Problem:** Site completely broken

**Steps:**
```bash
# 1. Point DNS to fallback (if available)

# 2. Or deploy last known good version
git checkout <last-good-tag>
git checkout -b hotfix
git push origin hotfix
vercel --prod

# 3. Debug in staging
# Don't debug in production

# 4. Post-mortem after fix
```

---

## Getting Help

### Before Asking

1. **Check logs:**
   ```bash
   # Vercel logs
   vercel logs
   
   # Build logs
   vercel build-logs
   ```

2. **Search existing issues:**
   - Payload Discord: https://discord.gg/payload
   - Payload GitHub: https://github.com/payloadcms/payload/issues
   - Supabase Discord: https://discord.supabase.com

3. **Prepare info:**
   - Error message (full)
   - Steps to reproduce
   - Environment (Node version, OS)
   - Recent changes

### Support Channels

- **Payload CMS:** Discord, GitHub Issues
- **Supabase:** Discord, GitHub Issues
- **Vercel:** Support (paid), Discord
- **Next.js:** GitHub Discussions

---

**Keep this guide updated as new issues are discovered during implementation.**
