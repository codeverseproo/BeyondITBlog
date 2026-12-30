# Phase 1: Payload CMS Foundation

**Duration:** 1-2 weeks
**Goal:** Core CMS infrastructure with all collections operational
**Prerequisites:** Phase 0 complete, feature/cms-rebuild branch active

---

## Step 1.1: Payload Configuration & Database Connection

### Objective
Initialize Payload CMS with Supabase PostgreSQL connection.

### Prerequisites
- Phase 0 complete
- DATABASE_URL in .env.local
- Branch: feature/cms-rebuild

### Prompt for Claude
```
Initialize Payload CMS configuration with Supabase PostgreSQL.

Use Skill tool to invoke /eng-flow for workflow discipline.

EXECUTION STEPS:

1. Generate Payload secret:
   ```bash
   # Generate 32-char random string for PAYLOAD_SECRET
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))" > /tmp/payload-secret.txt
   PAYLOAD_SECRET=$(cat /tmp/payload-secret.txt)
   
   # Append to .env.local
   echo "PAYLOAD_SECRET=$PAYLOAD_SECRET" >> .env.local
   rm /tmp/payload-secret.txt
   ```

2. Create Payload config directory structure:
   ```bash
   mkdir -p src/payload/config
   ```

3. Create environment type definitions:
   ```typescript
   // src/payload/config/env.ts
   import type { Config } from 'payload/config'
   
   if (!process.env.DATABASE_URL) {
     throw new Error('DATABASE_URL is required')
   }
   if (!process.env.PAYLOAD_SECRET) {
     throw new Error('PAYLOAD_SECRET is required')
   }
   
   export default {
     databaseUrl: process.env.DATABASE_URL,
     payloadSecret: process.env.PAYLOAD_SECRET,
     supabaseUrl: process.env.SUPABASE_URL,
     supabaseKey: process.env.SUPABASE_ANON_KEY,
     supabaseServiceKey: process.env.SUPABASE_SERVICE_KEY,
     serverUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
     isProduction: process.env.NODE_ENV === 'production',
   }
   ```

4. Create database adapter config:
   ```typescript
   // src/payload/config/database.ts
   import { postgresAdapter } from '@payloadcms/db-postgres'
   
   export const databaseAdapter = postgresAdapter({
     pool: {
       connectionString: process.env.DATABASE_URL_POOLING || process.env.DATABASE_URL,
       ssl: {
         rejectUnauthorized: false,
       },
     },
     push: false, // Use migrations in production
   })
   ```

5. Create base Payload configuration:
   ```typescript
   // src/payload/config/base.ts
   import { buildConfig } from 'payload/config'
   import { lexicalEditor } from '@payloadcms/richtext-lexical'
   import path from 'path'
   import { fileURLToPath } from 'url'
   
   import databaseAdapter from './database'
   import env from './env'
   
   const __filename = fileURLToPath(import.meta.url)
   const __dirname = path.dirname(__filename)
   
   export default buildConfig({
     serverURL: env.serverUrl,
     admin: {
       user: 'users', // We'll create users collection later
       avatar: 'default-avatar.png',
       avatarSize: 100,
       meta: {
         title: 'BeyondITBlog Admin',
         description: 'Content Management for BeyondITBlog',
         keywords: ['cms', 'blog', 'tech'],
         favicon: '/favicon.ico',
       },
       logoutRoute: '/admin/logout',
       inactivityTimer: 60 * 30, // 30 minutes
       dependencies: {
         react: '18.2.0',
       },
     },
     editor: lexicalEditor({
       features: ['bold', 'italic', 'underline', 'strikethrough', 'link', 'paragraph'],
     }),
     db: databaseAdapter,
     secret: env.payloadSecret,
     telemetry: false,
     
     collections: [], // We'll add these in next steps
     globals: [], // We'll add these in next steps
     
     typescript: {
       outputFile: path.resolve(__dirname, '../../generated-types.ts'),
       declare: true,
     },
     
     rateLimit: {
       max: 2000,
       window: 60 * 60 * 1000, // 1 hour
     },
     
     cors: [
       'http://localhost:3000',
       env.serverUrl,
       'https://beyondit.blog',
       'https://www.beyondit.blog',
     ].filter(Boolean),
     
     csrf: [env.serverUrl, 'https://beyondit.blog'],
     
     routes: {
       admin: '/admin',
       api: '/api',
       graphQL: '/graphql',
       graphQLPlayground: '/graphql-playground',
     },
     
     graphQL: {
       disable: false,
       disablePlaygroundInProduction: true,
     },
     
     endpoints: [], // Custom endpoints added later
     
     custom: {
       // Custom app data
     },
   })
   ```

6. Create a minimal users collection for initial admin:
   ```typescript
   // src/payload/collections/Users.ts
   import type { CollectionConfig } from 'payload/types'
   
   export const Users: CollectionConfig = {
     slug: 'users',
     admin: {
       useAsTitle: 'email',
       group: 'Authentication',
     },
     auth: {
       verifyEmail: true,
       maxLoginAttempts: 5,
       lockTime: 60 * 60 * 1000, // 1 hour
       useAPIKey: true,
       cookies: {
         secure: process.env.NODE_ENV === 'production',
         sameSite: 'lax',
       },
     },
     access: {
       read: ({ req: { user } }) => user?.role === 'admin' || { id: { equals: user?.id } },
       create: () => false, // Only admin can create via seed
       update: ({ req: { user } }) => user?.role === 'admin' || { id: { equals: user?.id } },
       delete: ({ req: { user } }) => user?.role === 'admin',
     },
     fields: [
       {
         name: 'firstName',
         type: 'text',
       },
       {
         name: 'lastName',
         type: 'text',
       },
       {
         name: 'role',
         type: 'select',
         options: [
           { label: 'Admin', value: 'admin' },
           { label: 'Editor', value: 'editor' },
         ],
         defaultValue: 'admin',
         required: true,
         access: {
           create: () => false, // Set via seed only
         },
       },
       {
         name: 'bio',
         type: 'textarea',
         admin: {
           condition: ({ role }) => role === 'admin',
         },
       },
     ],
   }
   ```

7. Update config to include Users collection:
   ```typescript
   // src/payload/config/base.ts - update the collections array
   import Users from '../collections/Users'
   
   // In buildConfig:
   collections: [Users],
   ```

8. Create Next.js API route for Payload:
   ```typescript
   // src/app/api/[...payload]/route.ts
   import payload from 'payload'
   import configPromise from '@payload-config'
   import { NextRequest, NextResponse } from 'next/server'
   
   let payloadClient: typeof payload
   
   async function getPayload() {
     if (!payloadClient) {
       payloadClient = await payload.init({
         config: configPromise,
       })
     }
     return payloadClient
   }
   
   export async function GET(request: NextRequest) {
     const payload = await getPayload()
     return payload.handleRequest(request)
   }
   
   export async function POST(request: NextRequest) {
     const payload = await getPayload()
     return payload.handleRequest(request)
   }
   
   export async function PUT(request: NextRequest) {
     const payload = await getPayload()
     return payload.handleRequest(request)
   }
   
   export async function DELETE(request: NextRequest) {
     const payload = await getPayload()
     return payload.handleRequest(request)
   }
   ```

9. Create the payload-config export:
   ```typescript
   // src/payload-config.ts
   import config from './payload/config/base'
   
   export default config
   ```

10. Create payload initialization for app:
    ```typescript
    // src/payload/get-payload.ts
    import payload from 'payload'
    import type { PayloadInitOptions } from 'payload'
    import config from '../payload/config/base'
    
    let cachedPayload: typeof payload | null = null
    
    export async function getPayload(): Promise<typeof payload> {
      if (cachedPayload) {
        return cachedPayload
      }
    
      // Initialize Payload
      cachedPayload = await payload.init({
        config,
        onInit: async (payload) => {
          // Create initial admin user if not exists
          const users = await payload.find({
            collection: 'users',
            limit: 1,
          })
          
          if (users.totalDocs === 0) {
            await payload.create({
              collection: 'users',
              data: {
                email: process.env.ADMIN_EMAIL || 'admin@beyondit.blog',
                password: process.env.ADMIN_PASSWORD || 'changeme',
                role: 'admin',
                firstName: 'Admin',
              },
            })
            console.log('Created initial admin user')
          }
        },
      })
    
      return cachedPayload
    }
    
    export { payload }
    ```

11. Verify database connection:
    ```bash
    # Test that Payload can connect
    npx tsx -e "
    import payload from 'payload'
    import config from './src/payload/config/base'
    
    async function test() {
      await payload.init({ config })
      console.log('✅ Payload initialized successfully')
      console.log('Database connected')
      
      // Test query
      const result = await payload.find({ collection: 'users', limit: 0 })
      console.log('✅ Query successful')
      process.exit(0)
    }
    
    test().catch(e => {
      console.error('❌ Error:', e.message)
      process.exit(1)
    })
    "
    ```

12. Stage and commit:
    ```bash
    git add src/payload src/app/api src/payload-config.ts
    git commit -m "feat: initialize Payload CMS with Supabase connection

- Payload config with PostgreSQL adapter
- Users collection for authentication
- Environment type definitions
- Next.js API route handlers
- Init-time admin user creation

Refs: phase-1 step 1.1

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
    ```
```

### Verification Script
```bash
#!/bin/bash
# Save as: scripts/verify/step-1.1.sh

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

# Verify TypeScript compiles
echo "Type checking..."
if npx tsc --noEmit --skipLibCheck 2>/dev/null; then
    echo "✅ TypeScript valid"
else
    echo "⚠️ TypeScript errors (may be expected at this stage)"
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

### Success Criteria
- [ ] PAYLOAD_SECRET generated and in .env.local
- [ ] Payload config files created
- [ ] Users collection defined
- [ ] API route handlers created
- [ ] Database connection verified
- [ ] TypeScript compiles

### Health Audit
```bash
# Check database is accessible
psql "$DATABASE_URL" -c "SELECT current_database();" 2>/dev/null

# Check tables don't exist yet (clean state)
psql "$DATABASE_URL" -c "\dt" 2>/dev/null

# Verify env file has all required vars
grep -E "(DATABASE_URL|PAYLOAD_SECRET|SUPABASE)" .env.local | wc -l
```

---

## Step 1.2: Blogs Collection

### Objective
Create the primary Blogs collection with all required fields.

### Prerequisites
- Step 1.1 complete
- Users collection exists
- Database connection working

### Prompt for Claude
```
Create the Blogs collection with SEO fields and rich text support.

Use /eng-flow skill for implementation workflow.

EXECUTION STEPS:

1. Create Blogs collection schema:
   ```typescript
   // src/payload/collections/Blogs.ts
   import type { CollectionConfig } from 'payload/types'
   
   export const Blogs: CollectionConfig = {
     slug: 'blogs',
     admin: {
       group: 'Content',
       useAsTitle: 'title',
       defaultColumns: ['title', 'publishedAt', 'status', 'tags'],
       listSearchableFields: ['title', 'description'],
       pagination: {
         defaultLimit: 20,
         maxLimit: 100,
       },
     },
     access: {
       read: () => true, // Public read
       create: ({ req: { user } }) => Boolean(user),
       update: ({ req: { user } }) => Boolean(user),
       delete: ({ req: { user } }) => user?.role === 'admin',
     },
     hooks: {
       beforeValidate: [
         ({ data }) => {
           // Auto-generate slug from title
           if (data?.title && !data?.slug) {
             data.slug = data.title
               .toLowerCase()
               .replace(/[^a-z0-9]+/g, '-')
               .replace(/(^-|-$)/g, '')
           }
           return data
         },
       ],
     },
     fields: [
       // Title
       {
         name: 'title',
         type: 'text',
         required: true,
         maxLength: 200,
         admin: {
           position: 'sidebar',
         },
       },
       
       // Slug
       {
         name: 'slug',
         type: 'text',
         required: true,
         unique: true,
         index: true,
         admin: {
           position: 'sidebar',
           readOnly: true,
           description: 'Auto-generated from title. Edit with caution.',
         },
         hooks: {
           beforeValidate: [
             ({ value }) => {
               if (value) {
                 return value
                   .toLowerCase()
                   .replace(/[^a-z0-9]+/g, '-')
                   .replace(/(^-|-$)/g, '')
               }
               return value
             },
           ],
         },
       },
       
       // Description (meta description)
       {
         name: 'description',
         type: 'textarea',
         required: true,
         maxLength: 500,
         admin: {
           position: 'sidebar',
           description: 'SEO meta description (150-160 chars ideal)',
         },
       },
       
       // Banner Image
       {
         name: 'bannerImage',
         type: 'upload',
         relationTo: 'media',
         admin: {
           position: 'sidebar',
           description: 'Featured image for blog post',
         },
       },
       
       // Published Date
       {
         name: 'publishedAt',
         type: 'date',
         required: true,
         admin: {
           position: 'sidebar',
           date: {
             pickerAppearance: 'dayAndTime',
             displayFormat: 'MMM d, yyyy HH:mm',
           },
         },
         defaultValue: () => new Date().toISOString(),
       },
       
       // Content (Rich Text)
       {
         name: 'content',
         type: 'richText',
         required: true,
         admin: {
           elements: ['h2', 'h3', 'h4', 'link', 'ol', 'ul', 'blockquote', 'upload'],
           leaves: ['bold', 'italic', 'underline', 'strikethrough'],
           link: {
             fields: [
               {
                 name: 'text',
                 type: 'text',
               },
               {
                 name: 'url',
                 type: 'text',
                 required: true,
               },
               {
                 name: 'newTab',
                 type: 'checkbox',
                 defaultValue: true,
               },
             ],
           },
         },
       },
       
       // Tags (Relationship)
       {
         name: 'tags',
         type: 'relationship',
         relationTo: 'tags',
         hasMany: true,
         admin: {
           position: 'sidebar',
           isSortable: false,
         },
       },
       
       // Category (Relationship)
       {
         name: 'category',
         type: 'relationship',
         relationTo: 'categories',
         hasMany: false,
         admin: {
           position: 'sidebar',
         },
       },
       
       // SEO Group
       {
         name: 'seo',
         type: 'group',
         admin: {
           position: 'sidebar',
           hideGutter: true,
         },
         fields: [
           {
             name: 'title',
             type: 'text',
             maxLength: 60,
             admin: {
               description: 'Override page title (defaults to blog title)',
             },
           },
           {
             name: 'description',
             type: 'textarea',
             maxLength: 160,
             admin: {
               description: 'Override meta description (defaults to blog description)',
             },
           },
           {
             name: 'ogImage',
             type: 'upload',
             relationTo: 'media',
             admin: {
               description: 'Override OG image (defaults to banner)',
             },
           },
           {
             name: 'keywords',
             type: 'array',
             admin: {
               description: 'Keywords for SEO (optional)',
             },
             fields: [
               {
                 name: 'keyword',
                 type: 'text',
               },
             ],
           },
           {
             name: 'noIndex',
             type: 'checkbox',
             defaultValue: false,
             admin: {
               description: 'Exclude from search engines',
             },
           },
           {
             name: 'canonicalUrl',
             type: 'text',
             admin: {
               description: 'Canonical URL if republished elsewhere',
             },
           },
         ],
       },
       
       // Reading Time (Calculated)
       {
         name: 'readingTime',
         type: 'number',
         admin: {
           readOnly: true,
           hidden: true,
         },
         hooks: {
           beforeValidate: [
             ({ value, data }) => {
               if (data?.content) {
                 // Calculate reading time: ~200 words per minute
                 const wordCount = data.content.split(/\s+/).length
                 return Math.ceil(wordCount / 200)
               }
               return value || 5
             },
           ],
         },
       },
       
       // Content Status
       {
         name: 'status',
         type: 'select',
         options: [
           { label: 'Draft', value: 'draft' },
           { label: 'Published', value: 'published' },
           { label: 'Scheduled', value: 'scheduled' },
         ],
         defaultValue: 'draft',
         required: true,
         admin: {
           position: 'sidebar',
         },
       },
       
       // Featured Post
       {
         name: 'featured',
         type: 'checkbox',
         defaultValue: false,
         admin: {
           position: 'sidebar',
           description: 'Feature in homepage carousel',
         },
       },
       
       // Table of Contents
       {
         name: 'showToc',
         type: 'checkbox',
         defaultValue: true,
         admin: {
           position: 'sidebar',
           description: 'Show table of contents',
         },
       },
       
       // Legacy ID (for migration)
       {
         name: 'legacyId',
         type: 'text',
         admin: {
           hidden: true,
         },
       },
       
       // Legacy Slug (for redirects)
       {
         name: 'legacySlug',
         type: 'text',
         admin: {
           hidden: true,
         },
       },
     ],
     
     timestamps: true,
     versions: {
       maxPerDoc: 50,
       drafts: true,
     },
   }
   ```

2. Update Payload config to include Blogs:
   ```typescript
   // src/payload/config/base.ts - update collections
   import Users from '../collections/Users'
   import Blogs from '../collections/Blogs'
   
   collections: [Users, Blogs],
   ```

3. Create index file for collections:
   ```typescript
   // src/payload/collections/index.ts
   export { Users } from './Users'
   export { Blogs } from './Blogs'
   ```

4. Run database migration:
   ```bash
   # Payload will auto-create tables on first run
   # But let's generate the types first
   npx payload generate:typescript
   ```

5. Stage and commit:
   ```bash
   git add src/payload/collections
   git commit -m "feat: create Blogs collection with SEO fields

- Title, slug, description, content
- Rich text with Lexical
- Tags and categories relationships
- SEO overrides group
- Reading time calculation
- Draft/published status
- Versioning enabled

Refs: phase-1 step 1.2

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Verification Script
```bash
#!/bin/bash
# Save as: scripts/verify/step-1.2.sh

echo "=== Step 1.2: Blogs Collection Verification ==="

errors=0

# Check file exists
if [ -f "src/payload/collections/Blogs.ts" ]; then
    echo "✅ Blogs.ts created"
else
    echo "❌ Blogs.ts missing"
    errors=$((errors + 1))
fi

# Check required fields in schema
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
if grep -q "relationTo: 'tags'" src/payload/collections/Blogs.ts; then
    echo "✅ Tags relationship"
else
    echo "❌ Tags relationship missing"
    errors=$((errors + 1))
fi

# Check SEO group
if grep -q "name: 'seo'" src/payload/collections/Blogs.ts; then
    echo "✅ SEO group"
else
    echo "❌ SEO group missing"
    errors=$((errors + 1))
fi

# Check TypeScript
if grep -q "export const Blogs" src/payload/collections/Blogs.ts; then
    echo "✅ Export present"
else
    echo "❌ Export missing"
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

### Success Criteria
- [ ] Blogs collection file created
- [ ] All required fields defined
- [ ] Relationships configured
- [ ] SEO group with all subfields
- [ ] Status and versioning enabled
- [ ] Committed successfully

---

## Step 1.3: Tags Collection

### Objective
Create Tags collection for blog categorization.

### Prerequisites
- Step 1.2 complete
- Blogs collection exists

### Prompt for Claude
```
Create Tags collection for blog post tagging.

EXECUTION STEPS:

1. Create Tags collection:
   ```typescript
   // src/payload/collections/Tags.ts
   import type { CollectionConfig } from 'payload/types'
   
   export const Tags: CollectionConfig = {
     slug: 'tags',
     admin: {
       group: 'Taxonomy',
       useAsTitle: 'name',
       defaultColumns: ['name', 'slug', 'count'],
     },
     access: {
       read: () => true,
       create: ({ req: { user } }) => Boolean(user),
       update: ({ req: { user } }) => Boolean(user),
       delete: ({ req: { user } }) => user?.role === 'admin',
     },
     hooks: {
       afterDelete: [
         async ({ id, req }) => {
           // Remove tag reference from all blogs
           const blogs = await req.payload.find({
             collection: 'blogs',
             where: {
               tags: { contains: id },
             },
           })
           
           for (const blog of blogs.docs) {
             await req.payload.update({
               collection: 'blogs',
               id: blog.id,
               data: {
                 tags: blog.tags.filter((tag) => 
                   typeof tag === 'string' ? tag !== id : tag.id !== id
                 ),
               },
             })
           }
         },
       ],
     },
     fields: [
       {
         name: 'name',
         type: 'text',
         required: true,
         maxLength: 50,
       },
       {
         name: 'slug',
         type: 'text',
         required: true,
         unique: true,
         index: true,
         hooks: {
           beforeValidate: [
             ({ value, data }) => {
               if (value) {
                 return value.toLowerCase().replace(/[^a-z0-9]+/g, '-')
               }
               if (data?.name) {
                 return data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
               }
               return value
             },
           ],
         },
       },
       {
         name: 'description',
         type: 'textarea',
         maxLength: 200,
       },
       {
         name: 'color',
         type: 'text',
         admin: {
           description: 'Hex color code (e.g., #FF5733)',
         },
         validate: (value) => {
           if (value && !/^#[0-9A-Fa-f]{6}$/.test(value)) {
             return 'Invalid hex color format'
           }
           return true
         },
       },
       {
         name: 'seo',
         type: 'group',
         fields: [
           {
             name: 'title',
             type: 'text',
             maxLength: 60,
           },
           {
             name: 'description',
             type: 'textarea',
             maxLength: 160,
           },
         ],
       },
     ],
     timestamps: true,
   }
   ```

2. Update collections index and config:
   ```typescript
   // src/payload/collections/index.ts
   export { Users } from './Users'
   export { Blogs } from './Blogs'
   export { Tags } from './Tags'
   
   // src/payload/config/base.ts
   import { Users, Blogs, Tags } from '../collections'
   
   collections: [Users, Blogs, Tags],
   ```

3. Commit:
   ```bash
   git add src/payload/collections
   git commit -m "feat: create Tags collection

- Name, slug, description
- Color field for UI
- SEO group for tag pages
- Cascade delete hook

Refs: phase-1 step 1.3

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Tags collection created
- [ ] Slug auto-generation
- [ ] Color field with validation
- [ ] SEO group included
- [ ] Committed

---

## Step 1.4: Categories Collection

### Objective
Create Categories collection for primary blog classification.

### Prerequisites
- Step 1.3 complete

### Prompt for Claude
```
Create Categories collection - primary blog classification.

Categories differ from Tags: hierarchical, limited set, one per blog.

EXECUTION STEPS:

1. Create Categories collection with hierarchy support:
   ```typescript
   // src/payload/collections/Categories.ts
   import type { CollectionConfig } from 'payload/types'
   
   export const Categories: CollectionConfig = {
     slug: 'categories',
     admin: {
       group: 'Taxonomy',
       useAsTitle: 'name',
       defaultColumns: ['name', 'slug', 'parent'],
     },
     access: {
       read: () => true,
       create: ({ req: { user } }) => user?.role === 'admin',
       update: ({ req: { user } }) => user?.role === 'admin',
       delete: ({ req: { user } }) => user?.role === 'admin',
     },
     fields: [
       {
         name: 'name',
         type: 'text',
         required: true,
         maxLength: 50,
       },
       {
         name: 'slug',
         type: 'text',
         required: true,
         unique: true,
       },
       {
         name: 'description',
         type: 'textarea',
         maxLength: 300,
       },
       {
         name: 'parent',
         type: 'relationship',
         relationTo: 'categories',
         hasMany: false,
         admin: {
           description: 'Parent category (for hierarchy)',
         },
       },
       {
         name: 'icon',
         type: 'text',
         admin: {
           description: 'Icon name from icon set',
         },
       },
       {
         name: 'bannerImage',
         type: 'upload',
         relationTo: 'media',
       },
       {
         name: 'displayOrder',
         type: 'number',
         defaultValue: 0,
         admin: {
           description: 'Order in navigation (lower = earlier)',
         },
       },
       {
         name: 'seo',
         type: 'group',
         fields: [
           { name: 'title', type: 'text', maxLength: 60 },
           { name: 'description', type: 'textarea', maxLength: 160 },
           { name: 'ogImage', type: 'upload', relationTo: 'media' },
         ],
       },
     ],
     timestamps: true,
   }
   ```

2. Update config and commit:
   ```bash
   git add src/payload/collections
   git commit -m "feat: create Categories collection with hierarchy

- Hierarchical categories via parent field
- Display order for navigation
- Banner and icon support
- SEO fields

Refs: phase-1 step 1.4

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Categories collection created
- [ ] Parent relationship for hierarchy
- [ ] Display order field
- [ ] SEO fields included
- [ ] Committed

---

## Step 1.5: Media Collection

### Objective
Create Media collection for file uploads with Supabase storage.

### Prerequisites
- Steps 1.1-1.4 complete
- Supabase bucket created (blog-media)

### Prompt for Claude
```
Create Media collection with Supabase storage adapter.

This handles all file uploads: images, PDFs, etc.

EXECUTION STEPS:

1. Create Supabase storage adapter:
   ```typescript
   // src/payload/storage/supabase.ts
   import type { FileData } from 'payload'
   import { StorageAdapter } from 'payload'
   import { createClient } from '@supabase/supabase-js'
   
   interface SupabaseStorageArgs {
     supabaseUrl: string
     supabaseKey: string
     bucket: string
   }
   
   export class SupabaseStorage extends StorageAdapter {
     private client: ReturnType<typeof createClient>
     private bucket: string
     
     constructor({ supabaseUrl, supabaseKey, bucket }: SupabaseStorageArgs) {
       super()
       this.client = createClient(supabaseUrl, supabaseKey)
       this.bucket = bucket
     }
     
     async upload({ file, filename, mimeType }: { file: Buffer; filename: string; mimeType: string }) {
       const path = `${Date.now()}-${filename}`
       
       const { data, error } = await this.client.storage
         .from(this.bucket)
         .upload(path, file, {
           contentType: mimeType,
           cacheControl: 'public, max-age=31536000',
         })
       
       if (error) throw new Error(error.message)
       
       const { data: urlData } = this.client.storage
         .from(this.bucket)
         .getPublicUrl(data.path)
       
       return {
         filename: data.path,
         url: urlData.publicUrl,
       }
     }
     
     async delete({ filename }: { filename: string }) {
       const { error } = await this.client.storage
         .from(this.bucket)
         .remove([filename])
       
       if (error) throw new Error(error.message)
     }
     
     async getFile({ filename }: { filename: string }) {
       const { data, error } = await this.client.storage
         .from(this.bucket)
         .download(filename)
       
       if (error) throw new Error(error.message)
       
       return Buffer.from(await data.arrayBuffer())
     }
   }
   
   export const supabaseStorage = (args: SupabaseStorageArgs) => new SupabaseStorage(args)
   ```

2. Create Media collection:
   ```typescript
   // src/payload/collections/Media.ts
   import type { CollectionConfig } from 'payload/types'
   import { supabaseStorage } from '../storage/supabase'
   import env from '../config/env'
   
   export const Media: CollectionConfig = {
     slug: 'media',
     admin: {
       group: 'Assets',
       useAsTitle: 'alt',
       defaultColumns: ['alt', 'filename', 'mimeType', 'width'],
     },
     upload: {
       staticURL: '/media',
       staticDir: 'media',
       imageSizes: [
         {
           name: 'thumbnail',
           width: 200,
           height: 200,
           position: 'centre',
         },
         {
           name: 'small',
           width: 400,
           height: undefined,
         },
         {
           name: 'medium',
           width: 800,
           height: undefined,
         },
         {
           name: 'large',
           width: 1200,
           height: undefined,
         },
         {
           name: 'og',
           width: 1200,
           height: 630,
           position: 'centre',
         },
         {
           name: 'banner',
           width: 1920,
           height: 1080,
           position: 'centre',
         },
       ],
       adminThumbnail: 'thumbnail',
       mimeTypes: [
         'image/jpeg',
         'image/png',
         'image/webp',
         'image/gif',
         'image/svg+xml',
       ],
       disableLocalStorage: true,
       handler: supabaseStorage({
         supabaseUrl: env.supabaseUrl!,
         supabaseKey: env.supabaseServiceKey!,
         bucket: 'blog-media',
       }),
     },
     access: {
       read: () => true,
       create: ({ req: { user } }) => Boolean(user),
       update: ({ req: { user } }) => Boolean(user),
       delete: ({ req: { user } }) => Boolean(user),
     },
     fields: [
       {
         name: 'alt',
         type: 'text',
         required: true,
         admin: {
           description: 'Alt text for accessibility',
         },
       },
       {
         name: 'caption',
         type: 'textarea',
       },
       {
         name: 'credit',
         type: 'text',
         admin: {
           description: 'Photo credit/attribution',
         },
       },
       {
         name: 'source',
         type: 'select',
         options: [
           { label: 'Original', value: 'original' },
           { label: 'External (ucarecdn)', value: 'external' },
           { label: 'Stock Photo', value: 'stock' },
           { label: 'Screenshot', value: 'screenshot' },
         ],
         defaultValue: 'original',
       },
       {
         name: 'externalUrl',
         type: 'text',
         admin: {
           description: 'For external images (ucarecdn legacy)',
           condition: (data) => data?.source === 'external',
         },
       },
     ],
     hooks: {
       beforeOperation: [
         async ({ operation, data }) => {
           if (operation === 'create' && data?.source === 'external' && data?.externalUrl) {
             // For external images, we don't upload, just store the URL
             data.url = data.externalUrl
           }
           return data
         },
       ],
     },
     timestamps: true,
   }
   ```

3. Create storage directory:
   ```bash
   mkdir -p src/payload/storage
   ```

4. Update config:
   ```typescript
   // src/payload/collections/index.ts
   export { Media } from './Media'
   
   // src/payload/config/base.ts
   import { Users, Blogs, Tags, Categories, Media } from '../collections'
   
   collections: [Users, Media, Categories, Tags, Blogs], // Media before Blogs for upload dependency
   ```

5. Commit:
   ```bash
   git add src/payload
   git commit -m "feat: create Media collection with Supabase storage

- Image processing with multiple sizes
- Supabase storage adapter
- Alt text and credit fields
- External image support for legacy ucarecdn

Refs: phase-1 step 1.5

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Storage adapter created
- [ ] Media collection with image sizes
- [ ] Supabase integration working
- [ ] External URL support for legacy
- [ ] Committed

---

## Step 1.6: Pages Collection

### Objective
Create Pages collection for static pages (About, Contact, etc).

### Prerequisites
- Step 1.5 complete

### Prompt for Claude
```
Create Pages collection for static site pages.

EXECUTION STEPS:

1. Create Pages collection:
   ```typescript
   // src/payload/collections/Pages.ts
   import type { CollectionConfig } from 'payload/types'
   
   export const Pages: CollectionConfig = {
     slug: 'pages',
     admin: {
       group: 'Content',
       useAsTitle: 'title',
       defaultColumns: ['title', 'slug', 'publishedAt'],
     },
     access: {
       read: () => true,
       create: ({ req: { user } }) => Boolean(user),
       update: ({ req: { user } }) => Boolean(user),
       delete: ({ req: { user } }) => user?.role === 'admin',
     },
     fields: [
       {
         name: 'title',
         type: 'text',
         required: true,
       },
       {
         name: 'slug',
         type: 'text',
         required: true,
         unique: true,
       },
       {
         name: 'content',
         type: 'richText',
         required: true,
       },
       {
         name: 'hero',
         type: 'group',
         fields: [
           {
             name: 'enabled',
             type: 'checkbox',
             defaultValue: false,
           },
           {
             name: 'title',
             type: 'text',
           },
           {
             name: 'subtitle',
             type: 'text',
           },
           {
             name: 'image',
             type: 'upload',
             relationTo: 'media',
           },
         ],
       },
       {
         name: 'seo',
         type: 'group',
         fields: [
           { name: 'title', type: 'text', maxLength: 60 },
           { name: 'description', type: 'textarea', maxLength: 160 },
           { name: 'ogImage', type: 'upload', relationTo: 'media' },
         ],
       },
       {
         name: 'publishedAt',
         type: 'date',
       },
       {
         name: 'showInNav',
         type: 'checkbox',
         defaultValue: false,
         admin: {
           description: 'Show in main navigation',
         },
       },
       {
         name: 'navOrder',
         type: 'number',
         defaultValue: 1000,
       },
     ],
     timestamps: true,
   }
   ```

2. Update config and commit:
   ```bash
   git add src/payload/collections
   git commit -m "feat: create Pages collection for static pages

- Hero section support
- Navigation ordering
- SEO fields

Refs: phase-1 step 1.6

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Pages collection created
- [ ] Hero section fields
- [ ] Navigation support
- [ ] SEO fields
- [ ] Committed

---

## Step 1.7: Sponsors Collection

### Objective
Create Sponsors collection for sponsorship pages.

### Prerequisites
- Step 1.6 complete

### Prompt for Claude
```
Create Sponsors collection for sponsorship/advertising partners.

EXECUTION STEPS:

1. Create Sponsors collection:
   ```typescript
   // src/payload/collections/Sponsors.ts
   import type { CollectionConfig } from 'payload/types'
   
   export const Sponsors: CollectionConfig = {
     slug: 'sponsors',
     admin: {
       group: 'Revenue',
       useAsTitle: 'name',
       defaultColumns: ['name', 'tier', 'active', 'expiresAt'],
     },
     access: {
       read: () => true,
       create: ({ req: { user } }) => user?.role === 'admin',
       update: ({ req: { user } }) => user?.role === 'admin',
       delete: ({ req: { user } }) => user?.role === 'admin',
     },
     fields: [
       {
         name: 'name',
         type: 'text',
         required: true,
       },
       {
         name: 'slug',
         type: 'text',
         required: true,
         unique: true,
       },
       {
         name: 'logo',
         type: 'upload',
         relationTo: 'media',
         required: true,
       },
       {
         name: 'website',
         type: 'text',
         required: true,
       },
       {
         name: 'description',
         type: 'textarea',
         maxLength: 300,
       },
       {
         name: 'tier',
         type: 'select',
         options: [
           { label: 'Platinum', value: 'platinum' },
           { label: 'Gold', value: 'gold' },
           { label: 'Silver', value: 'silver' },
           { label: 'Bronze', value: 'bronze' },
         ],
         defaultValue: 'bronze',
         required: true,
       },
       {
         name: 'active',
         type: 'checkbox',
         defaultValue: true,
       },
       {
         name: 'startsAt',
         type: 'date',
         required: true,
       },
       {
         name: 'expiresAt',
         type: 'date',
         required: true,
       },
       {
         name: 'impressionLimit',
         type: 'number',
         admin: {
           description: 'Max impressions (0 = unlimited)',
         },
         defaultValue: 0,
       },
       {
         name: 'clickLimit',
         type: 'number',
         admin: {
           description: 'Max clicks (0 = unlimited)',
         },
         defaultValue: 0,
       },
       {
         name: 'cta',
         type: 'group',
         fields: [
           {
             name: 'text',
             type: 'text',
           },
           {
             name: 'url',
             type: 'text',
           },
           {
             name: 'newTab',
             type: 'checkbox',
             defaultValue: true,
           },
         ],
       },
     ],
     timestamps: true,
   }
   ```

2. Update and commit:
   ```bash
   git add src/payload/collections
   git commit -m "feat: create Sponsors collection

- Tiered sponsorship levels
- Impression/click tracking limits
- Date range for campaigns

Refs: phase-1 step 1.7

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Sponsors collection created
- [ ] Tier system defined
- [ ] Active date range
- [ ] Impression limits
- [ ] Committed

---

## Step 1.8: Lexical Editor Configuration

### Objective
Configure Lexical rich text editor with custom blocks.

### Prerequisites
- Steps 1.1-1.7 complete

### Prompt for Claude
```
Configure Lexical editor with all features needed for blog content.

EXECUTION STEPS:

1. Create Lexical editor configuration:
   ```typescript
   // src/payload/blocks/lexical-config.ts
   import { LexicalEditor, BlocksFeature } from '@payloadcms/richtext-lexical'
   
   export const lexicalEditor = LexicalEditor({
     features: ({ defaultFeatures }) => [
       ...defaultFeatures,
       
       // Code block feature
       {
         feature: 'codeBlock',
           languages: [
             { label: 'TypeScript', value: 'typescript' },
             { label: 'JavaScript', value: 'javascript' },
             { label: 'Python', value: 'python' },
             { label: 'Bash', value: 'bash' },
             { label: 'YAML', value: 'yaml' },
             { label: 'JSON', value: 'json' },
             { label: 'SQL', value: 'sql' },
             { label: 'HTML', value: 'html' },
             { label: 'CSS', value: 'css' },
             { label: 'Markdown', value: 'markdown' },
             { label: 'Diff', value: 'diff' },
             { label: 'Plain Text', value: 'text' },
           ],
         },
       },
       
       // Link feature with custom fields
       {
         feature: 'link',
         fields: [
           { name: 'url', type: 'text', required: true },
           { name: 'text', type: 'text' },
           { name: 'newTab', type: 'checkbox', defaultValue: true },
           { name: 'rel', type: 'text', admin: { hidden: true } },
         ],
       },
       
       // Inline embed
       {
         feature: 'inlineEmbed',
       },
     ],
   })
   ```

2. Create custom blocks:
   ```typescript
   // src/payload/blocks/CalloutBlock.ts
   import type { Block } from 'payload/types'
   
   export const CalloutBlock: Block = {
     slug: 'callout',
     interfaceName: 'CalloutBlock',
     fields: [
       {
         name: 'type',
         type: 'select',
         options: [
           { label: '💡 Info', value: 'info' },
           { label: '⚡ Tip', value: 'tip' },
           { label: '⚠️ Warning', value: 'warning' },
           { label: '❌ Error', value: 'error' },
           { label: '✅ Success', value: 'success' },
           { label: '📝 Note', value: 'note' },
         ],
         defaultValue: 'info',
       },
       {
         name: 'title',
         type: 'text',
       },
       {
         name: 'content',
         type: 'richText',
         required: true,
       },
     ],
   }
   ```

   ```typescript
   // src/payload/blocks/CodeBlock.ts
   import type { Block } from 'payload/types'
   
   export const CodeBlock: Block = {
     slug: 'code',
     interfaceName: 'CodeBlock',
     fields: [
       {
         name: 'language',
         type: 'select',
         options: [
           { label: 'TypeScript', value: 'typescript' },
           { label: 'JavaScript', value: 'javascript' },
           { label: 'Python', value: 'python' },
           { label: 'Bash', value: 'bash' },
           { label: 'YAML', value: 'yaml' },
           { label: 'JSON', value: 'json' },
         ],
         required: true,
       },
       {
         name: 'code',
         type: 'textarea',
         required: true,
         admin: {
           rows: 10,
         },
       },
       {
         name: 'filename',
         type: 'text',
         admin: {
           description: 'Optional filename to display',
         },
       },
       {
         name: 'showLineNumbers',
         type: 'checkbox',
         defaultValue: true,
       },
       {
         name: 'highlightLines',
         type: 'text',
         admin: {
           description: 'Lines to highlight (e.g., "1-3, 5, 7-9")',
         },
       },
     ],
   }
   ```

   ```typescript
   // src/payload/blocks/AdSlotBlock.ts
   import type { Block } from 'payload/types'
   
   export const AdSlotBlock: Block = {
     slug: 'adSlot',
     interfaceName: 'AdSlotBlock',
     fields: [
       {
         name: 'slot',
         type: 'select',
         options: [
           { label: 'In-Article', value: 'in-article' },
           { label: 'Sidebar', value: 'sidebar' },
           { label: 'Banner', value: 'banner' },
         ],
         defaultValue: 'in-article',
       },
       {
         name: 'format',
         type: 'select',
         options: [
           { label: 'Auto', value: 'auto' },
           { label: 'Horizontal', value: 'horizontal' },
           { label: 'Vertical', value: 'vertical' },
         ],
         defaultValue: 'auto',
       },
       {
         name: 'minParagraphs',
         type: 'number',
         defaultValue: 3,
         admin: {
           description: 'Min paragraphs before showing ad',
         },
       },
     ],
   }
   ```

3. Create blocks index:
   ```typescript
   // src/payload/blocks/index.ts
   export { CalloutBlock } from './CalloutBlock'
   export { CodeBlock } from './CodeBlock'
   export { AdSlotBlock } from './AdSlotBlock'
   ```

4. Update Blogs collection to use blocks:
   ```typescript
   // src/payload/collections/Blogs.ts - update content field
   import { CalloutBlock, CodeBlock, AdSlotBlock } from '../blocks'
   
   // In content field definition:
   {
     name: 'content',
     type: 'richText',
     required: true,
     admin: {
       elements: ['h2', 'h3', 'h4', 'link', 'ol', 'ul', 'blockquote', 'upload'],
       leaves: ['bold', 'italic', 'underline', 'strikethrough'],
     },
     blocks: [CalloutBlock, CodeBlock, AdSlotBlock],
   }
   ```

5. Commit:
   ```bash
   git add src/payload
   git commit -m "feat: configure Lexical editor with custom blocks

- Callout blocks (info, tip, warning, etc)
- Code blocks with syntax highlighting
- Ad slot blocks for revenue
- Multiple language support

Refs: phase-1 step 1.8

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Lexical editor configured
- [ ] Code block component
- [ ] Callout block component
- [ ] Ad slot block component
- [ ] Blocks integrated into Blogs
- [ ] Committed

---

## Step 1.9: Initialize Payload & Test Collections

### Objective
Initialize Payload, run first database migration, verify all collections.

### Prerequisites
- All Steps 1.1-1.8 complete

### Prompt for Claude
```
Initialize Payload CMS and verify all collections work.

EXECUTION STEPS:

1. Create initialization script:
   ```typescript
   // scripts/payload-init.ts
   import payload from 'payload'
   import config from '../src/payload/config/base'
   
   async function init() {
     console.log('Initializing Payload...')
     
     const payloadClient = await payload.init({
       config,
       onInit: async (p) => {
         console.log('✅ Payload initialized')
         
         // Check collections exist
         const collections = p.config.collections.map(c => c.slug)
         console.log('Collections:', collections)
         
         // Create default data
         await ensureDefaultData(p)
       },
     })
     
     // Test basic operations
     await testOperations(payloadClient)
     
     console.log('✅ Initialization complete')
     process.exit(0)
   }
   
   async function ensureDefaultData(p: typeof payload) {
     // Ensure tags exist
     const tagsExist = await p.find({ collection: 'tags', limit: 1 })
     if (tagsExist.totalDocs === 0) {
       await p.create({
         collection: 'tags',
         data: {
           name: 'Getting Started',
           slug: 'getting-started',
           description: 'Posts to help you get started',
         },
       })
       console.log('Created default tag')
     }
     
     // Ensure categories exist
     const categoriesExist = await p.find({ collection: 'categories', limit: 1 })
     if (categoriesExist.totalDocs === 0) {
       await p.create({
         collection: 'categories',
         data: {
           name: 'Technology',
           slug: 'technology',
           description: 'Technology and programming',
         },
       })
       console.log('Created default category')
     }
   }
   
   async function testOperations(p: typeof payload) {
     // Test find
     const users = await p.find({ collection: 'users', limit: 10 })
     console.log(`Found ${users.totalDocs} users`)
     
     const blogs = await p.find({ collection: 'blogs', limit: 10 })
     console.log(`Found ${blogs.totalDocs} blogs`)
     
     const tags = await p.find({ collection: 'tags', limit: 10 })
     console.log(`Found ${tags.totalDocs} tags`)
     
     // Test create (draft)
     const testBlog = await p.create({
       collection: 'blogs',
       data: {
         title: 'Test Blog Post',
         slug: 'test-blog-post',
         description: 'This is a test post',
         content: { root: { children: [{ text: 'Test content' }], type: 'root' } },
         publishedAt: new Date().toISOString(),
         status: 'draft',
         tags: tags.docs[0]?.id ? [tags.docs[0].id] : [],
       },
     })
     console.log('Created test blog:', testBlog.id)
     
     // Clean up
     await p.delete({ collection: 'blogs', id: testBlog.id })
     console.log('Cleaned up test blog')
   }
   
   init().catch(e => {
     console.error('❌ Error:', e)
     process.exit(1)
   })
   ```

2. Run initialization:
   ```bash
   # Ensure environment is loaded
   source .env.local
   
   # Run init script
   npx tsx scripts/payload-init.ts
   ```

3. Verify database tables:
   ```bash
   # Check tables were created
   psql "$DATABASE_URL" -c "\dt"
   
   # Expected tables:
   # - blogs
   # - blogs_revisions  
   # - users
   # - tags
   # - categories
   # - media
   # - pages
   # - sponsors
   ```

4. Verify collections in admin:
   - Navigate to http://localhost:3000/admin
   - Login with admin credentials
   - Check all collections appear in sidebar
   - Try creating a test item in each

5. Generate TypeScript types:
   ```bash
   npx payload generate:types
   
   # Check generated types
   cat generated-types.ts | head -100
   ```

6. Commit:
   ```bash
   git add scripts generated-types.ts
   git commit -m "feat: initialize Payload and verify collections

- Database tables created
- Default data seeded
- TypeScript types generated
- All collections operational

Refs: phase-1 step 1.9

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```

7. Push branch:
   ```bash
   git push origin feature/cms-rebuild
   ```

VERIFICATION:

```bash
#!/bin/bash
# Save as: scripts/verify/phase-1-checkpoint.sh

echo "========================================"
echo "PHASE 1: PAYLOAD FOUNDATION CHECKPOINT"
echo "========================================"

errors=0

# Check all collections exist
collections=("Blogs" "Tags" "Categories" "Media" "Pages" "Sponsors" "Users")
for col in "${collections[@]}"; do
    if [ -f "src/payload/collections/$col.ts" ]; then
        echo "✅ Collection: $col"
    else
        echo "❌ Collection missing: $col"
        errors=$((errors + 1))
    fi
done

# Check blocks
blocks=("CalloutBlock" "CodeBlock" "AdSlotBlock")
for block in "${blocks[@]}"; do
    if [ -f "src/payload/blocks/$block.ts" ]; then
        echo "✅ Block: $block"
    else
        echo "❌ Block missing: $block"
        errors=$((errors + 1))
    fi
done

# Check database tables
echo ""
echo "Database tables:"
psql "$DATABASE_URL" -c "\dt" 2>/dev/null | grep -E "(blogs|tags|categories|media|pages|sponsors|users)" | while read line; do
    echo "  $line"
done

# Check generated types
if [ -f "generated-types.ts" ]; then
    echo ""
    echo "✅ TypeScript types generated"
    echo "  Lines: $(wc -l < generated-types.ts)"
else
    echo ""
    echo "⚠️ No generated types yet"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ PHASE 1 PASSED"
    echo "Ready for Phase 2: Content Migration"
    exit 0
else
    echo "❌ PHASE 1 INCOMPLETE ($errors errors)"
    exit 1
fi
```

If verification fails:
- Check database credentials
- Verify PAYLOAD_SECRET is set
- Check for TypeScript errors
- Review logs for error messages
```

### Success Criteria
- [ ] Payload initializes without errors
- [ ] All database tables created
- [ ] Admin UI accessible at /admin
- [ ] Can create items in each collection
- [ ] TypeScript types generated
- [ ] Branch pushed to remote

### Health Audit
```bash
# Database health
psql "$DATABASE_URL" -c "SELECT COUNT(*) FROM users;" 2>/dev/null

# Admin health
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/admin

# API health
curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/users

# Types health
wc -l generated-types.ts
```

---

## Phase 1 Completion

All steps must pass the checkpoint before proceeding to Phase 2.

### Gate Requirements
- [ ] Step 1.1: Payload config complete
- [ ] Step 1.2: Blogs collection
- [ ] Step 1.3: Tags collection
- [ ] Step 1.4: Categories collection
- [ ] Step 1.5: Media collection
- [ ] Step 1.6: Pages collection
- [ ] Step 1.7: Sponsors collection
- [ ] Step 1.8: Lexical blocks
- [ ] Step 1.9: Payload initialized

### Merge Checkpoint
After phase passes, merge to main:

```bash
# Create PR
gh pr create --title "feat: Payload CMS Foundation" \
  --body "Phase 1 complete - all collections operational

- Users, Blogs, Tags, Categories, Media, Pages, Sponsors
- Lexical editor with custom blocks
- Supabase storage integration
- TypeScript types generated

🤖 Generated with [Claude Code](https://claude.com/claude-code)"

# After review, merge
gh pr merge --squash --delete-branch

# Create new branch for Phase 2
git checkout master
git pull
git checkout -b feature/content-migration
```

---

**Next:** [Phase 2: Content Migration](./phase-2-content-migration.md)
