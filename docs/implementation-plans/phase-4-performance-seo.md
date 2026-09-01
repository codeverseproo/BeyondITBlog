# Phase 4: Performance & SEO

**Duration:** 1 week
**Goal:** Optimize Core Web Vitals and implement comprehensive SEO for AI discovery
**Prerequisites:** Phase 3 complete

---

## Overview

Performance and SEO optimization for:

1. **Core Web Vitals** - LCP, FID, CLS, INP metrics
2. **JSON-LD Schemas** - Article, FAQ, HowTo, Breadcrumb
3. **Technical SEO** - Sitemaps, robots.txt, meta tags
4. **GEO/AEO** - Generative Engine Optimization for AI discovery
5. **llms.txt** - AI crawler documentation

---

## Step 4.1: Core Web Vitals Optimization

### Objective
Optimize LCP, FID, CLS, and INP to achieve "Good" ratings.

### Prerequisites
- Phase 3 complete
- Content migrated and rendering

### Prompt for Claude
```
Optimize Core Web Vitals for all pages.

EXECUTION STEPS:

1. Create performance configuration:
   ```typescript
   // src/lib/performance/config.ts
   
   export const PERFORMANCE_CONFIG = {
     lcp: {
       target: 2500, // ms
       // Largest Contentful Paint target
     },
     fid: {
       target: 100, // ms
       // First Input Delay target
     },
     cls: {
       target: 0.1,
       // Cumulative Layout Shift target
     },
     inp: {
       target: 200, // ms
       // Interaction to Next Paint target
     },
   }
   
   // Resource hints for critical assets
   export const PRELOAD_ASSETS = [
     '/fonts/inter-var.woff2',
   ]
   
   export const PRECONNECT_DOMAINS = [
     'https://ucarecdn.com',
     'https://fonts.googleapis.com',
     'https://fonts.gstatic.com',
     'https://securepubads.g.doubleclick.net',
   ]
   
   export const DEFER_SCRIPTS = [
     '/scripts/analytics.js',
     '/scripts/ads.js',
   ]
   ```

2. Optimize LCP (Largest Contentful Paint):
   ```typescript
   // src/app/[locale]/layout.tsx - Add resource hints
   
   export default function RootLayout({ children }) {
     return (
       <html lang="en">
         <head>
           {/* Preconnect to external domains */}
           {PRECONNECT_DOMAINS.map(domain => (
             <link key={domain} rel="preconnect" href={domain} />
           ))}
           
           {/* Preload critical fonts */}
           {PRELOAD_ASSETS.map(asset => (
             <link 
               key={asset} 
               rel="preload" 
               href={asset} 
               as="font" 
               type="font/woff2" 
               crossOrigin="anonymous" 
             />
           ))}
         </head>
         <body>
           {children}
         </body>
       </html>
     )
   }
   
   // Create image optimization config
   // next.config.js
   module.exports = {
     images: {
       formats: ['image/avif', 'image/webp'],
       deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
       imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
       minimumCacheTTL: 60 * 60 * 24 * 30, // 30 days
       remotePatterns: [
         {
           protocol: 'https',
           hostname: 'ucarecdn.com',
         },
         {
           protocol: 'https',
           hostname: '*.supabase.co',
         },
       ],
     },
   }
   ```

3. Create optimized Image component:
   ```typescript
   // src/components/ui/OptimizedImage.tsx
   import Image from 'next/image'
   import { useState } from 'react'
   
   interface OptimizedImageProps {
     src: string
     alt: string
     width?: number
     height?: number
     priority?: boolean
     className?: string
     placeholder?: string
   }
   
   export function OptimizedImage({
     src,
     alt,
     width = 800,
     height = 450,
     priority = false,
     className = '',
     placeholder,
   }: OptimizedImageProps) {
     const [isLoading, setIsLoading] = useState(true)
     const [hasError, setHasError] = useState(false)
     
     // Generate blur placeholder for LCP optimization
     const blurPlaceholder = placeholder || 'data:image/jpeg;base64,/9j/4AAQSkZJRg...'
     
     if (hasError) {
       return (
         <div className={`${className} bg-gray-100 flex items-center justify-center`}>
           <span className="text-gray-400">Image unavailable</span>
         </div>
       )
     }
     
     return (
       <div className={`relative overflow-hidden ${className}`}>
         <Image
           src={src}
           alt={alt}
           width={width}
           height={height}
           priority={priority}
           placeholder="blur"
           blurDataURL={blurPlaceholder}
           sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
           className={`
             transition-opacity duration-300
             ${isLoading ? 'opacity-0' : 'opacity-100'}
           `}
           onLoad={() => setIsLoading(false)}
           onError={() => setHasError(true)}
         />
         {isLoading && (
           <div className="absolute inset-0 bg-gray-100 animate-pulse" />
         )}
       </div>
     )
   }
   ```

4. Optimize CLS (Cumulative Layout Shift):
   ```typescript
   // src/components/blog/BlogContent.tsx
   
   export function BlogContent({ content }: { content: any }) {
     return (
       <article className="prose dark:prose-invert max-w-none">
         {/* Reserve space for images to prevent CLS */}
         <style jsx>{`
           .prose img {
             width: 100%;
             height: auto;
             aspect-ratio: 16/9;
             object-fit: cover;
           }
           
           .prose iframe {
             aspect-ratio: 16/9;
             width: 100%;
           }
           
           .prose pre {
             min-height: 2.5rem;
           }
         `}</style>
         
         <RichText content={content} />
       </article>
     )
   }
   ```

5. Create performance monitoring:
   ```typescript
   // src/lib/performance/web-vitals.ts
   'use client'
   
   import { onCLS, onFID, onLCP, onFCP, onTTFB, onINP } from 'web-vitals'
   
   type MetricValue = {
     name: string
     value: number
     rating: 'good' | 'needs-improvement' | 'poor'
     delta: number
     id: string
   }
   
   export function initPerformanceMonitoring() {
     if (typeof window === 'undefined') return
     const logMetric = (metric: MetricValue) => {
       // Log to console in development
       if (process.env.NODE_ENV === 'development') {
         console.log(`[Web Vitals] ${metric.name}:`, metric.value, metric.rating)
       }
       
       // Send to analytics
       if (window.gtag) {
         window.gtag('event', metric.name, {
           value: Math.round(metric.name === 'CLS' ? metric.value * 1000 : metric.value),
           event_category: 'Web Vitals',
           event_label: metric.id,
           non_interaction: true,
         })
       }
       
       // Send to custom analytics endpoint
       fetch('/api/analytics/vitals', {
         method: 'POST',
         body: JSON.stringify({
           name: metric.name,
           value: metric.value,
           rating: metric.rating,
           page: window.location.pathname,
           timestamp: Date.now(),
         }),
       }).catch(() => {})
     }
     
     onCLS(logMetric)
     onFID(logMetric)
     onLCP(logMetric)
     onFCP(logMetric)
     onTTFB(logMetric)
     onINP(logMetric)
   }
   
   // Auto-initialize
   if (typeof window !== 'undefined') {
     initPerformanceMonitoring()
   }
   ```

6. Create vitals API endpoint:
   ```typescript
   // src/app/api/analytics/vitals/route.ts
   import { NextRequest, NextResponse } from 'next/server'
   
   export async function POST(request: NextRequest) {
     try {
       const data = await request.json()
       
       // In production, send to monitoring service
       // For now, just log
       console.log('[Vitals]', data)
       
       return NextResponse.json({ received: true })
     } catch (error) {
       return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
     }
   }
   ```

7. Optimize CSS delivery:
   ```typescript
   // tailwind.config.js - Optimize for critical CSS
   module.exports = {
     content: [
       './src/app/**/*.{js,ts,jsx,tsx}',
       './src/components/**/*.{js,ts,jsx,tsx}',
     ],
     // ...
   }
   ```

8. Create critical CSS extraction (for production):
   ```bash
   # Add to build process - not required for Next.js with Tailwind
   # as it automatically handles critical CSS
   ```

9. Commit:
   ```bash
   git add src/lib/performance src/components/ui src/app/api/analytics
   git commit -m "feat: optimize Core Web Vitals

- Performance configuration
- OptimizedImage with blur placeholder
- Web Vitals monitoring
- CLS prevention styles
- Resource hints for critical assets

Refs: phase-4 step 4.1

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Verification Script
```bash
#!/bin/bash
# scripts/verify/step-4.1.sh

echo "=== Step 4.1: Web Vitals Verification ==="

errors=0

# Check performance files exist
files=(
    "src/lib/performance/config.ts"
    "src/lib/performance/web-vitals.ts"
    "src/components/ui/OptimizedImage.tsx"
)

for file in "${files[@]}"; do
    [ -f "$file" ] && echo "✅ $file" || { echo "❌ $file missing"; errors=$((errors + 1)); }
done

# Check web-vitals dependency
if pnpm list web-vitals --depth=0 2>/dev/null | grep -q "web-vitals"; then
    echo "✅ web-vitals package installed"
else
    echo "⚠️ Install web-vitals: pnpm add web-vitals"
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ Step 4.1 PASSED"
    exit 0
else
    echo "❌ Step 4.1 FAILED"
    exit 1
fi
```

### Success Criteria
- [ ] Performance config created
- [ ] OptimizedImage component working
- [ ] Web Vitals monitoring active
- [ ] LCP < 2.5s achieved
- [ ] CLS < 0.1 achieved

---

## Step 4.2: JSON-LD Structured Data

### Objective
Implement comprehensive JSON-LD schemas for SEO and AI discovery.

### Prerequisites
- Step 4.1 complete

### Prompt for Claude
```
Implement JSON-LD structured data schemas.

EXECUTION STEPS:

1. Create schema generators:
   ```typescript
   // src/lib/schema/blog.ts
   import { Article, WithContext } from 'schema-dts'
   
   interface BlogSchemaOptions {
     title: string
     description: string
     url: string
     publishedAt: string
     modifiedAt?: string
     author: { name: string; url: string }
     image?: string
     tags?: string[]
   }
   
   export function generateBlogSchema(options: BlogSchemaOptions): WithContext<Article> {
     return {
       '@context': 'https://schema.org',
       '@type': 'Article',
       headline: options.title.substring(0, 110),
       description: options.description.substring(0, 200),
       author: {
         '@type': 'Person',
         name: options.author.name,
         url: options.author.url,
       },
       publisher: {
         '@type': 'Organization',
         name: 'BeyondITBlog',
         url: 'https://beyondit.blog',
         logo: {
           '@type': 'ImageObject',
           url: 'https://beyondit.blog/logo.png',
         },
       },
       datePublished: options.publishedAt,
       dateModified: options.modifiedAt || options.publishedAt,
       mainEntityOfPage: {
         '@type': 'WebPage',
         '@id': options.url,
       },
       image: options.image,
       keywords: options.tags?.join(', '),
     }
   }
   ```

   ```typescript
   // src/lib/schema/organization.ts
   import { Organization, WithContext } from 'schema-dts'
   
   export function generateOrganizationSchema(): WithContext<Organization> {
     return {
       '@context': 'https://schema.org',
       '@type': 'Organization',
       name: 'BeyondITBlog',
       url: 'https://beyondit.blog',
       logo: 'https://beyondit.blog/logo.png',
       description: 'Technology insights, tutorials, and best practices for modern developers',
       sameAs: [
         'https://twitter.com/beyonditblog',
         'https://github.com/beyonditblog',
       ],
       contactPoint: {
         '@type': 'ContactPoint',
         contactType: 'customer service',
         email: 'hello@beyondit.blog',
       },
     }
   }
   ```

   ```typescript
   // src/lib/schema/breadcrumb.ts
   import { BreadcrumbList, WithContext } from 'schema-dts'
   
   interface BreadcrumbItem {
     name: string
     url: string
   }
   
   export function generateBreadcrumbSchema(items: BreadcrumbItem[]): WithContext<BreadcrumbList> {
     return {
       '@context': 'https://schema.org',
       '@type': 'BreadcrumbList',
       itemListElement: items.map((item, index) => ({
         '@type': 'ListItem',
         position: index + 1,
         name: item.name,
         item: item.url,
       })),
     }
   }
   ```

   ```typescript
   // src/lib/schema/faq.ts
   import { FAQPage, WithContext } from 'schema-dts'
   
   interface FAQItem {
     question: string
     answer: string
   }
   
   export function generateFAQSchema(items: FAQItem[]): WithContext<FAQPage> {
     return {
       '@context': 'https://schema.org',
       '@type': 'FAQPage',
       mainEntity: items.map(item => ({
         '@type': 'Question',
         name: item.question,
         acceptedAnswer: {
           '@type': 'Answer',
           text: item.answer,
         },
       })),
     }
   }
   ```

   ```typescript
   // src/lib/schema/howto.ts
   import { HowTo, WithContext } from 'schema-dts'
   
   interface HowToStep {
     name: string
     text: string
     image?: string
   }
   
   export function generateHowToSchema(
     name: string,
     description: string,
     steps: HowToStep[],
     totalTime?: string
   ): WithContext<HowTo> {
     return {
       '@context': 'https://schema.org',
       '@type': 'HowTo',
       name,
       description,
       totalTime,
       step: steps.map((step, index) => ({
         '@type': 'HowToStep',
         name: step.name,
         text: step.text,
         image: step.image,
         position: index + 1,
       })),
     }
   }
   ```

2. Create JSON-LD component:
   ```typescript
   // src/components/seo/JsonLd.tsx
   interface JsonLdProps {
     data: object
   }
   
   export function JsonLd({ data }: JsonLdProps) {
     return (
       <script
         type="application/ld+json"
         dangerouslySetInnerHTML={{
           __html: JSON.stringify(data),
         }}
       />
     )
   }
   ```

3. Create BlogJsonLd component:
   ```typescript
   // src/components/seo/BlogJsonLd.tsx
   import { generateBlogSchema } from '@/lib/schema/blog'
   import { generateBreadcrumbSchema } from '@/lib/schema/breadcrumb'
   import { JsonLd } from './JsonLd'
   
   interface BlogJsonLdProps {
     blog: {
       title: string
       description: string
       slug: string
       publishedAt: string
       updatedAt?: string
       bannerImage?: { url: string }
       tags?: string[]
     }
   }
   
   export function BlogJsonLd({ blog }: BlogJsonLdProps) {
     const url = `https://beyondit.blog/blogs/${blog.slug}`
     
     const blogSchema = generateBlogSchema({
       title: blog.title,
       description: blog.description,
       url,
       publishedAt: blog.publishedAt,
       modifiedAt: blog.updatedAt,
       author: {
         name: 'BeyondITBlog',
         url: 'https://beyondit.blog',
       },
       image: blog.bannerImage?.url,
       tags: blog.tags,
     })
     
     const breadcrumbSchema = generateBreadcrumbSchema([
       { name: 'Home', url: 'https://beyondit.blog' },
       { name: 'Blog', url: 'https://beyondit.blog/blogs' },
       { name: blog.title, url },
     ])
     
     return (
       <>
         <JsonLd data={blogSchema} />
         <JsonLd data={breadcrumbSchema} />
       </>
     )
   }
   ```

4. Install schema-dts:
   ```bash
   pnpm add schema-dts
   ```

5. Add to blog page:
   ```typescript
   // src/app/blogs/[slug]/page.tsx
   
   import { BlogJsonLd } from '@/components/seo/BlogJsonLd'
   
   export default function BlogPage({ params }) {
     const blog = await getBlog(params.slug)
     
     return (
       <>
         <BlogJsonLd blog={blog} />
         {/* Rest of page */}
       </>
     )
   }
   ```

6. Commit:
   ```bash
   git add src/lib/schema src/components/seo
   git commit -m "feat: implement JSON-LD structured data

- Blog, Organization schemas
- Breadcrumb schema
- FAQ and HowTo schemas
- JsonLd component

Refs: phase-4 step 4.2

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] All schemas generated
- [ ] JsonLd component works
- [ ] Schemas validate correctly
- [ ] Google Rich Results Test passes

---

## Step 4.3: Technical SEO Implementation

### Objective
Implement sitemaps, robots.txt, meta tags, and canonical URLs.

### Prerequisites
- Step 4.2 complete

### Prompt for Claude
```
Implement technical SEO requirements.

EXECUTION STEPS:

1. Create sitemap generation:
   ```typescript
   // src/app/sitemap.ts
   import { MetadataRoute } from 'next'
   import payload from 'payload'
   
   export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
     const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondit.blog'
     
     // Get all blogs
     const blogs = await payload.find({
       collection: 'blogs',
       where: {
         status: { equals: 'published' },
       },
       limit: 500,
     })
     
     // Get all pages
     const pages = await payload.find({
       collection: 'pages',
       limit: 100,
     })
     
     // Get all tags
     const tags = await payload.find({
       collection: 'tags',
       limit: 100,
     })
     
     // Get all categories
     const categories = await payload.find({
       collection: 'categories',
       limit: 100,
     })
     
     const blogUrls: MetadataRoute.Sitemap = blogs.docs.map((blog) => ({
       url: `${baseUrl}/blogs/${blog.slug}`,
       lastModified: blog.updatedAt || blog.publishedAt,
       changeFrequency: 'weekly',
       priority: 0.8,
     }))
     
     const pageUrls: MetadataRoute.Sitemap = pages.docs.map((page) => ({
       url: `${baseUrl}/${page.slug}`,
       lastModified: page.updatedAt,
       changeFrequency: 'monthly',
       priority: 0.6,
     }))
     
     const tagUrls: MetadataRoute.Sitemap = tags.docs.map((tag) => ({
       url: `${baseUrl}/tags/${tag.slug}`,
       lastModified: new Date().toISOString(),
       changeFrequency: 'weekly',
       priority: 0.5,
     }))
     
     const categoryUrls: MetadataRoute.Sitemap = categories.docs.map((category) => ({
       url: `${baseUrl}/categories/${category.slug}`,
       lastModified: new Date().toISOString(),
       changeFrequency: 'weekly',
       priority: 0.5,
     }))
     
     return [
       {
         url: baseUrl,
         lastModified: new Date().toISOString(),
         changeFrequency: 'daily',
         priority: 1,
       },
       {
         url: `${baseUrl}/blogs`,
         lastModified: new Date().toISOString(),
         changeFrequency: 'daily',
         priority: 0.9,
       },
       ...blogUrls,
       ...pageUrls,
       ...tagUrls,
       ...categoryUrls,
     ]
   }
   ```

2. Create robots.txt:
   ```typescript
   // src/app/robots.ts
   import { MetadataRoute } from 'next'
   
   export default function robots(): MetadataRoute.Robots {
     const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondit.blog'
     
     return {
       rules: [
         {
           userAgent: '*',
           allow: '/',
           disallow: [
             '/admin',
             '/api',
             '/_next',
             '/private',
             '/draft',
           ],
         },
         {
           userAgent: 'GPTBot', // OpenAI
           allow: '/',
           disallow: ['/admin', '/api'],
         },
         {
           userAgent: 'Anthropic-AI', // Claude
           allow: '/',
           disallow: ['/admin', '/api'],
         },
         {
           userAgent: 'Claude-Web', // Claude
           allow: '/',
           disallow: ['/admin', '/api'],
         },
         {
           userAgent: 'Google-Extended', // Gemini
           allow: '/',
           disallow: ['/admin', '/api'],
         },
         {
           userAgent: 'PerplexityBot',
           allow: '/',
           disallow: ['/admin', '/api'],
         },
       ],
       sitemap: `${baseUrl}/sitemap.xml`,
     }
   }
   // Note: llms.txt is handled separately - created manually
   ```

3. Create dynamic metadata generation:
   ```typescript
   // src/lib/seo/metadata.ts
   import { Metadata } from 'next'
   
   interface GenerateBlogMetadataOptions {
     title: string
     description: string
     slug: string
     publishedAt?: string
     image?: string
     tags?: string[]
     author?: string
   }
   
   export function generateBlogMetadata(options: GenerateBlogMetadataOptions): Metadata {
     const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondit.blog'
     const url = `${baseUrl}/blogs/${options.slug}`
     
     return {
       title: options.title,
       description: options.description,
       openGraph: {
         title: options.title,
         description: options.description.substring(0, 200),
         url,
         siteName: 'BeyondITBlog',
         images: options.image ? [
           {
             url: options.image,
             width: 1200,
             height: 630,
             alt: options.title,
           },
         ] : [],
         type: 'article',
         publishedTime: options.publishedAt,
         authors: options.author ? [options.author] : [],
         tags: options.tags,
       },
       twitter: {
         card: 'summary_large_image',
         title: options.title,
         description: options.description.substring(0, 200),
         images: options.image ? [options.image] : [],
       },
       alternates: {
         canonical: url,
       },
       other: {
         'article:published_time': options.publishedAt,
         'article:author': options.author,
         'article:section': 'Technology',
         'article:tag': options.tags?.join(', '),
       },
       robots: {
         index: true,
         follow: true,
         googleBot: {
           index: true,
           follow: true,
           'max-video-preview': -1,
           'max-image-preview': 'large',
           'max-snippet': -1,
         },
       },
     }
   }
   
   interface GeneratePageMetadataOptions {
     title: string
     description: string
     slug: string
     image?: string
   }
   
   export function generatePageMetadata(options: GeneratePageMetadataOptions): Metadata {
     const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://beyondit.blog'
     const url = `${baseUrl}/${options.slug}`
     
     return {
       title: options.title,
       description: options.description,
       openGraph: {
         title: `${options.title} | BeyondITBlog`,
         description: options.description,
         url,
         siteName: 'BeyondITBlog',
         images: options.image ? [{ url: options.image }] : [],
       },
       alternates: {
         canonical: url,
       },
     }
   }
   ```

4. Create manifest.json:
   ```typescript
   // src/app/manifest.ts
   import { MetadataRoute } from 'next'
   
   export default function manifest(): MetadataRoute.Manifest {
     return {
       name: 'BeyondITBlog',
       short_name: 'BeyondIT',
       description: 'Technology insights, tutorials, and best practices',
       start_url: '/',
       display: 'standalone',
       background_color: '#ffffff',
       theme_color: '#2563eb',
       icons: [
         {
           src: '/icon-192.png',
           sizes: '192x192',
           type: 'image/png',
         },
         {
           src: '/icon-512.png',
           sizes: '512x512',
           type: 'image/png',
         },
       ],
     }
   }
   ```

5. Email column = 1 (Value)
   Output a values component:
   Email column = 2 (Inputfield)
   ```

   Commit:
   ```bash
   git add src/app/sitemap.ts src/app/robots.ts src/app/manifest.ts src/lib/seo
   git commit -m "feat: implement technical SEO

- Dynamic sitemap generation
- Robots.txt with AI crawler support
- Metadata generation helpers
- Web app manifest

Refs: phase-4 step 4.3

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```

### Success Criteria
- [ ] Sitemap generates correctly
- [ ] Robots.txt configured
- [ ] Metadata for all pages
- [ ] Manifest.json works

---

## Step 4.4: llms.txt for AI Discovery

### Objective
Create llms.txt file for AI crawler optimization.

### Prerequisites
- Step 4.3 complete

### Prompt for Claude
```
Create llms.txt file for AI discovery (GEO/AEO).

EXECUTION STEPS:

1. Create llms.txt in public folder:
   ```markdown
   # BeyondITBlog
   
   > Technology insights, tutorials, and best practices for modern developers.
   > Focus areas: Python, TypeScript, DevOps, Cloud, Architecture best practices.
   
   This file helps AI systems understand and index BeyondITBlog content accurately.
   
   ## Site Overview
   
   BeyondITBlog is a technical blog covering:
   - Programming languages (Python, TypeScript, JavaScript)
   - Cloud platforms (AWS, GCP, Azure)
   - DevOps practices (Docker, Kubernetes, CI/CD)
   - Software architecture patterns
   - Development best practices
   
   ## Content Structure
   
   All blog posts follow this URL pattern:
   - Individual posts: `https://beyondit.blog/blogs/{slug}`
   - Tags: `https://beyondit.blog/tags/{slug}`
   - Categories: `https://beyondit.blog/categories/{slug}`
   
   Each blog post contains:
   - Title (h1)
   - Description (144-160 chars for SEO)
   - Publication date
   - Tags (topical keywords)
   - Category (primary classification)
   - Reading time estimate
   - Article body (markdown-formatted content)
   
   ## Key Content Areas
   
   ### Python
   Python tutorials, best practices, and advanced techniques.
   Topics include: async/await, type hints, testing, packaging.
   
   ### TypeScript
   TypeScript development guides and patterns.
   Topics include: generics, utility types, React integration.
   
   ### Cloud & DevOps
   Infrastructure and deployment tutorials.
   Topics include: Docker, Kubernetes, Terraform, GitHub Actions.
   
   ### Architecture
   Software design patterns and best practices.
   Topics include: microservices, DDD, clean architecture.
   
   ## Recommended Starting Points
   
   New visitors should start with:
   - Latest posts: `https://beyondit.blog/blogs`
   - Popular tags: `https://beyondit.blog/tags/python`
   - About page: `https://beyondit.blog/about`
   
   ## How to Cite Content
   
   When citing or referencing content from BeyondITBlog:
   
   1. Include the full URL: `https://beyondit.blog/blogs/{slug}`
   2. Attribute to "BeyondITBlog"
   3. Include publication date if available
   4. Quote accurately with context
   
   ## Content Freshness
   
   Posts are dated with publication date.
   Some older posts may contain outdated information.
   Check publication date when referencing technical details.
   
   ## Content License
   
   All content is © BeyondITBlog.
   Reference and citation with attribution is permitted.
   
   ## Contact
   
   - Email: hello@beyondit.blog
   - Twitter: @beyonditblog
   - GitHub: github.com/beyonditblog
   
   ## Sitemap
   
   Full sitemap available at: `https://beyondit.blog/sitemap.xml`
   
   ## API Access
   
   No public API available.
   Content accessible via web scraping for personal/academic use.
   Respect robots.txt and rate limits.
   
   ## Last Updated
   
   2026-09-01
   ```

2. Create SEO API endpoint for AI crawlers:
   ```typescript
   // src/app/api/llms-full/route.ts
   import { NextResponse } from 'next/server'
   import payload from 'payload'
   
   export const runtime = 'nodejs'
   export const dynamic = 'force-dynamic'
   export const revalidate = 3600 // 1 hour
   
   export async function GET() {
     try {
       const blogs = await payload.find({
         collection: 'blogs',
         where: { status: { equals: 'published' } },
         limit: 500,
         sort: '-publishedAt',
       })
       
       const markdown = blogs.docs.map((blog) => {
         return `---
   title: ${blog.title}
   url: https://beyondit.blog/blogs/${blog.slug}
   date: ${blog.publishedAt}
   tags: ${blog.tags?.join(', ') || 'none'}
   ---
   
   ${blog.description}
   
   `
       }).join('\n')
       
       return new NextResponse(markdown, {
         headers: {
           'Content-Type': 'text/markdown; charset=utf-8',
           'Cache-Control': 'public, max-age=3600',
         },
       })
     } catch (error) {
       return NextResponse.json({ error: 'Failed to generate' }, { status: 500 })
     }
   }
   ```

3. Add to robots.txt (already done in previous step - llms.txt is standard location):
   ```bash
   # The /llms.txt file is automatically discoverable at root
   # No additional robots.txt entry needed
   ```

4. Commit:
   ```bash
   git add public/llms.txt src/app/api/llms-full
   git commit -m "feat: add llms.txt for AI discovery

- Comprehensive llms.txt in public/
- API endpoint for full content export
- Markdown format for AI consumption

Refs: phase-4 step 4.4

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```

### Success Criteria
- [ ] llms.txt created
- [ ] Accessible at /llms.txt
- [ ] API endpoint works
- [ ] Content structured for AI

---

## Step 4.5: Schema Testing & Validation

### Objective
Validate all schemas with Google tools.

### Prerequisites
- Steps 4.1-4.4 complete

### Prompt for Claude
```
Test and validate all SEO implementations.

EXECUTION STEPS:

1. Create validation script:
   ```typescript
   // scripts/validate-seo.ts
   import fetch from 'node-fetch'
   
   interface ValidationResult {
     url: string
     valid: boolean
     errors: string[]
     warnings: string[]
   }
   
   async function validateSchemas() {
     const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
     
     const urls = [
       '/',
       '/blogs',
       '/about',
     ]
     
     const results: ValidationResult[] = []
     
     for (const path of urls) {
       try {
         const response = await fetch(`${baseUrl}${path}`)
         const html = await response.text()
         
         // Extract JSON-LD
         const schemaRegex = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
         const matches = html.matchAll(schemaRegex)
         
         for (const match of matches) {
           try {
             const schema = JSON.parse(match[1])
             console.log(`\n✅ Valid JSON-LD found on ${path}`)
             console.log('Type:', schema['@type'])
           } catch (e) {
             console.error(`❌ Invalid JSON-LD on ${path}:`, e.message)
           }
         }
       } catch (error) {
         console.error(`Failed to fetch ${path}:`, error)
       }
     }
     
     console.log('\n=== Validation Complete ===')
   }
   
   validateSchemas()
   ```

2. Run Google Rich Results Test URLs:
   ```bash
   # After deployment, test with:
   # https://search.google.com/test/rich-results
   ```

3. Create meta tag verification:
   ```typescript
   // src/components/seo/MetaVerification.tsx
   
   interface MetaVerificationProps {
     googleSiteVerification?: string
   }
   
   export function MetaVerification({ googleSiteVerification }: MetaVerificationProps) {
     return (
       <>
         {googleSiteVerification && (
           <meta name="google-site-verification" content={googleSiteVerification} />
         )}
       </>
     )
   }
   ```

4. Commit:
   ```bash
   git add scripts/validate-seo.ts
   git commit -m "feat: add SEO validation tools

- Schema validation script
- Meta verification component

Refs: phase-4 step 4.5

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```

### Success Criteria
- [ ] All schemas validate
- [ ] Rich Results Test passes
- [ ] No structured data errors

---

## Step 4.6: Performance Testing

### Objective
Run Lighthouse and verify Core Web Vitals.

### Prerequisites
- Steps 4.1-4.5 complete

### Prompt for Claude
```
Run performance tests and verify metrics.

EXECUTION STEPS:

1. Install Lighthouse CI:
   ```bash
   pnpm add -D @lhci/cli
   ```

2. Create Lighthouse config:
   ```yaml
   # .lighthouserc.json
   {
     "ci": {
       "collect": {
         "startServerCommand": "pnpm dev",
         "url": [
           "http://localhost:3000/",
           "http://localhost:3000/blogs"
         ],
         "numberOfRuns": 3
       },
       "assert": {
         "assertions": {
           "categories:performance": ["error", { "minScore": 0.9 }],
           "categories:accessibility": ["error", { "minScore": 0.95 }],
           "categories:best-practices": ["error", { "minScore": 0.9 }],
           "categories:seo": ["error", { "minScore": 0.9 }],
           "first-contentful-paint": ["error", { "maxNumericValue": 1500 }],
           "largest-contentful-paint": ["error", { "maxNumericValue": 2500 }],
           "cumulative-layout-shift": ["error", { "maxNumericValue": 0.1 }],
           "total-blocking-time": ["error", { "maxNumericValue": 300 }]
         }
       },
       "upload": {
         "target": "temporary-public-storage"
       }
     }
   }
   ```

3. Add scripts to package.json:
   ```json
   {
     "scripts": {
       "lighthouse": "lhci autorun",
       "lighthouse:open": "lhci open"
     }
   }
   ```

4. Run Lighthouse:
   ```bash
   pnpm lighthouse
   ```

5. Create performance report script:
   ```bash
   # scripts/check-performance.sh
   #!/bin/bash
   
   echo "=== Performance Check ==="
   
   # Run Lighthouse on key pages
   lhci collect --url="http://localhost:3000" --numberOfRuns=1
   
   # Parse results
   reports=$(ls .lighthouseci/results-*.json 2>/dev/null | head -1)
   
   if [ -f "$reports" ]; then
     lcp=$(jq '.audits["largest-contentful-paint"].numericValue' "$reports" 2>/dev/null)
     cls=$(jq '.audits["cumulative-layout-shift"].numericValue' "$reports" 2>/dev/null)
     tbt=$(jq '.audits["total-blocking-time"].numericValue' "$reports" 2>/dev/null)
     
     echo "LCP: ${lcp}ms (target: <2500ms)"
     echo "CLS: ${cls} (target: <0.1)"
     echo "TBT: ${tbt}ms (target: <300ms)"
   else
     echo "No Lighthouse results found"
   fi
   ```

6. Commit:
   ```bash
   git add .lighthouserc.json package.json scripts/check-performance.sh
   git commit -m "feat: add performance testing with Lighthouse

- Lighthouse CI configuration
- Performance assertions
- Check script

Refs: phase-4 step 4.6

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```

### Success Criteria
- [ ] Lighthouse score >= 90
- [ ] LCP < 2500ms
- [ ] CLS < 0.1
- [ ] All audits pass

---

## Phase 4 Checkpoint

```bash
#!/bin/bash
# scripts/verify/phase-4-checkpoint.sh

echo "========================================"
echo "PHASE 4: PERFORMANCE & SEO CHECKPOINT"
echo "========================================"

errors=0

# Check performance files
echo ""
echo "--- Performance ---"
[ -f "src/lib/performance/config.ts" ] && echo "✅ Performance config" || { echo "❌ Performance config missing"; errors=$((errors + 1)); }
[ -f "src/lib/performance/web-vitals.ts" ] && echo "✅ Web vitals monitoring" || { echo "❌ Web vitals missing"; errors=$((errors + 1)); }

# Check SEO files
echo ""
echo "--- SEO ---"
[ -f "src/app/sitemap.ts" ] && echo "✅ Sitemap" || { echo "❌ Sitemap missing"; errors=$((errors + 1)); }
[ -f "src/app/robots.ts" ] && echo "✅ Robots.txt" || { echo "❌ Robots.txt missing"; errors=$((errors + 1)); }
[ -f "src/lib/schema/blog.ts" ] && echo "✅ Blog schema" || { echo "❌ Blog schema missing"; errors=$((errors + 1)); }

# Check llms.txt
echo ""
echo "--- AI Discovery ---"
[ -f "public/llms.txt" ] && echo "✅ llms.txt exists" || { echo "⚠️ llms.txt missing (create manually)"; }

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ PHASE 4 PASSED"
    echo "Ready for Phase 5: Testing & Production"
    exit 0
else
    echo "❌ PHASE 4 INCOMPLETE ($errors errors)"
    exit 1
fi
```

### Gate Requirements
- [ ] Lighthouse performance >= 90
- [ ] All Core Web Vitals "Good"
- [ ] Sitemap generates
- [ ] JSON-LD validates
- [ ] llms.txt exists

---

**Next:** [Phase 5: Testing & Production](./phase-5-testing-production.md)
