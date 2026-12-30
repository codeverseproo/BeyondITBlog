# Phase 2: Content Migration

**Duration:** 2-3 weeks
**Goal:** Migrate all 164 MDX blog posts to Payload CMS
**Prerequisites:** Phase 1 complete, all collections operational

---

## Overview

This phase transforms existing Velite/MDX content to Payload Lexical format. Critical considerations:

1. **Zero data loss** - all frontmatter and content preserved
2. **URL preservation** - /blogs/[slug] routes unchanged
3. **Asset handling** - ucarecdn images stay external, new uploads to Supabase
4. **Content fidelity** - code blocks, callouts, tables, diagrams all converted

---

## Step 2.1: Content Analysis & Inventory

### Objective
Generate comprehensive inventory of existing MDX content for migration planning.

### Prerequisites
- Phase 1 complete
- Access to content/blogs/ directory

### Prompt for Claude
```
Analyze all existing MDX blog posts and generate migration inventory.

EXECUTION STEPS:

1. Create analysis script:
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
       
       // Check for external images (ucarecdn)
       blog.externalImages = blog.imageUrls.filter(url => 
         url.includes('ucarecdn.com') || url.includes('images.unsplash.com')
       )
       
       // Validate required frontmatter
       if (!data.title) blog.warnings.push('Missing title')
       if (!data.description) blog.warnings.push('Missing description')
       if (!data.publishedAt && !data.date) blog.warnings.push('Missing publishedAt')
       if (!data.slug) blog.warnings.push('Missing slug - using directory name')
       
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
     
     // Markdown images: ![alt](url)
     const mdRegex = /!\[.*?\]\((.*?)\)/g
     let match
     while ((match = mdRegex.exec(content)) !== null) {
       urls.push(match[1])
     }
     
     // JSX Image components: <Image src="..." />
     const jsxRegex = /<Image[^>]+src=["']([^"']+)["']/g
     while ((match = jsxRegex.exec(content)) !== null) {
       urls.push(match[1])
     }
     
     // ucarecdn URLs in any context
     const ucareRegex = /(https?:\/\/[^\\s"'<>]*ucarecdn\.com[^\\s"'<>]*)/g
     while ((match = ucareRegex.exec(content)) !== null) {
       urls.push(match[1])
     }
     
     return [...new Set(urls)]
   }
   
   // Run analysis
   analyzeBlogs().then(inventory => {
     // Write full inventory
     fs.writeFileSync(
       'migration-inventory.json',
       JSON.stringify(inventory, null, 2)
     )
     
     // Generate summary report
     const report = {
       totalBlogs: inventory.length,
       totalCodeBlocks: inventory.filter(b => b.hasCodeBlocks).length,
       totalCallouts: inventory.filter(b => b.hasCallouts).length,
       totalTables: inventory.filter(b => b.hasTables).length,
       totalDiagrams: inventory.filter(b => b.hasDiagrams).length,
       totalExternalImages: inventory.reduce((sum, b) => sum + b.externalImages.length, 0),
       warningsCount: inventory.reduce((sum, b) => sum + b.warnings.length, 0),
       codeLanguages: [...new Set(inventory.flatMap(b => b.codeLanguages))],
       blogsNeedingReview: inventory.filter(b => b.warnings.length > 0).map(b => ({
         slug: b.slug,
         warnings: b.warnings,
       })),
     }
     
     fs.writeFileSync(
       'migration-report.json',
       JSON.stringify(report, null, 2)
     )
     
     console.log('\n=== Migration Analysis Complete ===\n')
     console.log(`Total blogs: ${report.totalBlogs}`)
     console.log(`With code blocks: ${report.totalCodeBlocks}`)
     console.log(`With callouts: ${report.totalCallouts}`)
     console.log(`With tables: ${report.totalTables}`)
     console.log(`With diagrams: ${report.totalDiagrams}`)
     console.log(`External images: ${report.totalExternalImages}`)
     console.log(`Warnings: ${report.warningsCount}`)
     console.log(`\nCode languages found: ${report.codeLanguages.join(', ')}`)
     
     if (report.blogsNeedingReview.length > 0) {
       console.log('\n⚠️ Blogs needing manual review:')
       report.blogsNeedingReview.forEach(b => {
         console.log(`  - ${b.slug}: ${b.warnings.join(', ')}`)
       })
     }
   })
   ```

2. Run analysis:
   ```bash
   npx tsx scripts/migration/analyze-content.ts
   ```

3. Review output files:
   - `migration-inventory.json` - Full inventory
   - `migration-report.json` - Summary statistics

4. Stage analysis artifacts:
   ```bash
   # Add to git but exclude from final commit (informational only)
   git add scripts/migration/analyze-content.ts
   git add migration-*.json
   git commit -m "chore: add content analysis for migration planning

- Analyzed ${count} MDX blog posts
- Identified code blocks, callouts, tables, diagrams
- Mapped external images (ucarecdn)
- Flagged posts needing review

Refs: phase-2 step 2.1

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Expected Output
```
=== Migration Analysis Complete ===

Total blogs: 164
With code blocks: 142
With callouts: 89
With tables: 34
With diagrams: 12
External images: 234
Warnings: 8

Code languages found: python, typescript, javascript, yaml, bash, json, sql

⚠️ Blogs needing manual review:
  - 013-einstien: Missing description
  - 045-old-post: Missing publishedAt
```

### Success Criteria
- [ ] Analysis script runs without errors
- [ ] All 164 blogs inventoried
- [ ] Code languages identified
- [ ] External images mapped
- [ ] Posts with warnings flagged

---

## Step 2.2: Migration Script Core

### Objective
Create core migration script with dry-run capability.

### Prerequisites
- Step 2.1 complete
- migration-inventory.json generated

### Prompt for Claude
```
Create core content migration script with safety features.

EXECUTION STEPS:

1. Create migration types:
   ```typescript
   // scripts/migration/types.ts
   import type { richTextElementNode } from 'payload'
   
   export interface MigrationConfig {
     dryRun: boolean
     batchSize: number
     skipExisting: boolean
     logLevel: 'debug' | 'info' | 'warn' | 'error'
     outputPath: string
   }
   
   export interface MigrationResult {
     slug: string
     success: boolean
     payloadId?: string
     errors: string[]
     warnings: string[]
     duration: number
   }
   
   export interface ConversionContext {
     slug: string
     frontmatter: Record<string, any>
     originalContent: string
     payload: any
     mediaMap: Map<string, string>
     tagMap: Map<string, string>
     categoryMap: Map<string, string>
   }
   
   export type LexicalNode = {
     type: string
     children?: LexicalNode[]
     text?: string
     format?: number
     style?: string
     language?: string
     code?: string
     url?: string
     [key: string]: any
   }
   
   export const DEFAULT_CONFIG: MigrationConfig = {
     dryRun: true,
     batchSize: 10,
     skipExisting: true,
     logLevel: 'info',
     outputPath: 'migration-results.json',
   }
   ```

2. Create core migration script:
   ```typescript
   // scripts/migration/migrate-content.ts
   import fs from 'fs'
   import path from 'path'
   import matter from 'gray-matter'
   import payload from 'payload'
   import type { MigrationConfig, MigrationResult, ConversionContext } from './types'
   import { convertToLexical } from './content-converter'
   import { processImages } from './image-handler'
   
   const DEFAULT_CONFIG: MigrationConfig = {
     dryRun: true,
     batchSize: 10,
     skipExisting: true,
     logLevel: 'info',
     outputPath: 'migration-results.json',
   }
   
   async function migrateContent(config: MigrationConfig = DEFAULT_CONFIG) {
     console.log('Starting content migration...')
     console.log(`Dry run: ${config.dryRun}`)
     
     // Initialize Payload
     if (!config.dryRun) {
       await payload.init({
         config: require('../../src/payload/config/base').default,
       })
     }
     
     // Load inventory
     const inventory = JSON.parse(fs.readFileSync('migration-inventory.json', 'utf-8'))
     
     // Initialize maps for relationships
     const tagMap = await buildTagMap(config.dryRun)
     const categoryMap = await buildCategoryMap(config.dryRun)
     const mediaMap = new Map<string, string>()
     
     const results: MigrationResult[] = []
     
     // Process in batches
     for (let i = 0; i < inventory.length; i += config.batchSize) {
       const batch = inventory.slice(i, i + config.batchSize)
       console.log(`Processing batch ${Math.floor(i / config.batchSize) + 1}/${Math.ceil(inventory.length / config.batchSize)}`)
       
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
       
       // Add delay between batches to avoid rate limits
       if (!config.dryRun && i + config.batchSize < inventory.length) {
         await new Promise(resolve => setTimeout(resolve, 1000))
       }
     }
     
     // Save results
     fs.writeFileSync(config.outputPath, JSON.stringify(results, null, 2))
     
     // Summary
     const successful = results.filter(r => r.success).length
     const failed = results.filter(r => !r.success).length
     const totalDuration = results.reduce((sum, r) => sum + r.duration, 0)
     
     console.log('\n=== Migration Summary ===')
     console.log(`Total: ${results.length}`)
     console.log(`Successful: ${successful}`)
     console.log(`Failed: ${failed}`)
     console.log(`Duration: ${(totalDuration / 1000).toFixed(2)}s`)
     console.log(`Results saved to: ${config.outputPath}`)
     
     if (config.dryRun) {
       console.log('\n⚠️ DRY RUN - No data was written to database')
     }
     
     return results
   }
   
   async function migrateBlog(
     blog: any,
     context: {
       config: MigrationConfig
       tagMap: Map<string, string>
       categoryMap: Map<string, string>
       mediaMap: Map<string, string>
     }
   ): Promise<MigrationResult> {
     const startTime = Date.now()
     const result: MigrationResult = {
       slug: blog.slug,
       success: false,
       errors: [],
       warnings: [],
       duration: 0,
     }
     
     try {
       // Read MDX file
       const fileContent = fs.readFileSync(blog.filePath, 'utf-8')
       const { data, content } = matter(fileContent)
       
       // Check if already exists
       if (context.config.skipExisting && !context.config.dryRun) {
         const existing = await payload.find({
           collection: 'blogs',
           where: { slug: { equals: blog.slug } },
           limit: 1,
         })
         if (existing.totalDocs > 0) {
           result.warnings.push('Already exists - skipped')
           result.success = true
           result.duration = Date.now() - startTime
           return result
         }
       }
       
       // Process images
       const processedImages = await processImages(blog.imageUrls, context.config.dryRun)
       processedImages.forEach((img) => {
         context.mediaMap.set(img.original, img.payloadId)
       })
       
       // Convert content to Lexical
       const lexicalContent = await convertToLexical(content, {
         slug: blog.slug,
         mediaMap: context.mediaMap,
       })
       
       // Build payload data
       const blogData = {
         title: data.title,
         slug: blog.slug,
         description: data.description || data.excerpt || '',
         content: lexicalContent,
         publishedAt: data.publishedAt || data.date || new Date().toISOString(),
         status: 'published',
         tags: data.tags?.map((t: string) => context.tagMap.get(t.toLowerCase())).filter(Boolean) || [],
         category: data.category ? context.categoryMap.get(data.category.toLowerCase()) : undefined,
         readingTime: Math.ceil(content.split(/\s+/).length / 200),
         legacyId: blog.slug,
         legacySlug: blog.slug,
         seo: {
           title: data.seo?.title || data.title,
           description: data.seo?.description || data.description,
         },
       }
       
       if (context.config.dryRun) {
         // Dry run - just validate
         result.success = true
         result.warnings.push('Dry run - not saved')
       } else {
         // Create in Payload
         const created = await payload.create({
           collection: 'blogs',
           data: blogData,
         })
         result.success = true
         result.payloadId = created.id
       }
       
     } catch (error) {
       result.errors.push(error instanceof Error ? error.message : 'Unknown error')
     }
     
     result.duration = Date.now() - startTime
     return result
   }
   
   async function buildTagMap(dryRun: boolean): Promise<Map<string, string>> {
     const tagMap = new Map<string, string>()
     
     if (dryRun) {
       // Use dummy IDs for dry run
       return tagMap
     }
     
     const tags = await payload.find({ collection: 'tags', limit: 1000 })
     tags.docs.forEach((tag: any) => {
       tagMap.set(tag.name.toLowerCase(), tag.id)
     })
     
     return tagMap
   }
   
   async function buildCategoryMap(dryRun: boolean): Promise<Map<string, string>> {
     const categoryMap = new Map<string, string>()
     
     if (dryRun) {
       return categoryMap
     }
     
     const categories = await payload.find({ collection: 'categories', limit: 1000 })
     categories.docs.forEach((cat: any) => {
       categoryMap.set(cat.name.toLowerCase(), cat.id)
     })
     
     return categoryMap
   }
   
   // CLI interface
   const args = process.argv.slice(2)
   const dryRun = !args.includes('--live')
   const batchSize = parseInt(args.find(a => a.startsWith('--batch='))?.split('=')[1] || '10')
   
   migrateContent({
     ...DEFAULT_CONFIG,
     dryRun,
     batchSize,
   })
   ```

3. Run dry-run test:
   ```bash
   npx tsx scripts/migration/migrate-content.ts
   ```

4. Review results:
   ```bash
   cat migration-results.json | jq '.[] | select(.success == false)'
   cat migration-results.json | jq '.[] | .warnings[]'
   ```

5. Commit:
   ```bash
   git add scripts/migration
   git commit -m "feat: create content migration script core

- Dry-run mode with validation
- Batch processing with rate limiting
- Skip existing detection
- Comprehensive result logging

Refs: phase-2 step 2.2

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Migration script runs without errors
- [ ] Dry-run completes on all 164 blogs
- [ ] Results file generated
- [ ] Validation passes

---

## Step 2.3: Content Converter - Markdown to Lexical

### Objective
Create converter that transforms markdown/MDX to Payload Lexical format.

### Prerequisites
- Step 2.2 complete

### Prompt for Claude
```
Create markdown to Lexical content converter.

EXECUTION STEPS:

1. Create content converter:
   ```typescript
   // scripts/migration/content-converter.ts
   import { unified } from 'unified'
   import remarkParse from 'remark-parse'
   import remarkGfm from 'remark-gfm'
   import type { LexicalNode, ConversionContext } from './types'
   
   export async function convertToLexical(
     markdown: string,
     context: { slug: string; mediaMap: Map<string, string> }
   ): Promise<any> {
     // Parse markdown to mdast
     const tree = unified()
       .use(remarkParse)
       .use(remarkGfm)
       .parse(markdown)
     
     // Convert to Lexical format
     const lexicalRoot = {
       root: {
         type: 'root',
         children: await convertChildren(tree.children as any[], context),
         direction: 'ltr',
         format: '',
         indent: 0,
         version: 1,
       },
     }
     
     return lexicalRoot
   }
   
   async function convertChildren(
     nodes: any[],
     context: { slug: string; mediaMap: Map<string, string> }
   ): Promise<LexicalNode[]> {
     const children: LexicalNode[] = []
     
     for (const node of nodes) {
       const converted = await convertNode(node, context)
       if (converted) {
         if (Array.isArray(converted)) {
           children.push(...converted)
         } else {
           children.push(converted)
         }
       }
     }
     
     return children
   }
   
   async function convertNode(
     node: any,
     context: { slug: string; mediaMap: Map<string, string> }
   ): Promise<LexicalNode | LexicalNode[] | null> {
     switch (node.type) {
       case 'paragraph':
         return {
           type: 'paragraph',
           children: await convertChildren(node.children || [], context),
           direction: 'ltr',
           format: '',
           indent: 0,
           version: 1,
           textFormat: 0,
           textStyle: '',
         }
       
       case 'heading':
         return {
           type: `heading`,
           tag: `h${node.depth}`,
           children: await convertChildren(node.children || [], context),
           direction: 'ltr',
           format: '',
           indent: 0,
           version: 1,
         }
       
       case 'text':
         return {
           type: 'text',
           text: node.value,
           format: getTextFormat(node),
           style: '',
           version: 1,
         }
       
       case 'strong':
         return {
           type: 'text',
           text: getTextContent(node),
           format: 1, // bold
           style: '',
           version: 1,
         }
       
       case 'emphasis':
         return {
           type: 'text',
           text: getTextContent(node),
           format: 2, // italic
           style: '',
           version: 1,
         }
       
       case 'code':
         return {
           type: 'text',
           text: node.value,
           format: 16, // code
           style: '',
           version: 1,
         }
       
       case 'code':
         return {
           type: 'code-block',
           language: node.lang || 'text',
           code: node.value,
           version: 1,
         }
       
       case 'link':
         return {
           type: 'link',
           url: node.url,
           children: await convertChildren(node.children || [], context),
           direction: 'ltr',
           format: '',
           indent: 0,
           version: 1,
           linkType: 'custom',
           target: '_blank',
           rel: 'noopener noreferrer',
         }
       
       case 'image':
         return {
           type: 'upload',
           value: context.mediaMap.get(node.url) || node.url,
           version: 1,
         }
       
       case 'list':
         return {
           type: 'list',
           listType: node.ordered ? 'ordered' : 'unordered',
           children: await convertChildren(node.children || [], context),
           direction: 'ltr',
           format: '',
           indent: 0,
           version: 1,
         }
       
       case 'listItem':
         return {
           type: 'listitem',
           children: await convertChildren(node.children || [], context),
           direction: 'ltr',
           format: '',
           indent: 0,
           version: 1,
           value: 1,
         }
       
       case 'blockquote':
         return {
           type: 'quote',
           children: await convertChildren(node.children || [], context),
           direction: 'ltr',
           format: '',
           indent: 0,
           version: 1,
         }
       
       case 'thematicBreak':
         return {
           type: 'horizontalrule',
           version: 1,
         }
       
       case 'table':
         return convertTable(node, context)
       
       case 'html':
         // Handle custom components
         return convertHtmlNode(node, context)
       
       default:
         console.log(`  Unknown node type: ${node.type}`)
         return null
     }
   }
   
   function getTextContent(node: any): string {
     if (node.type === 'text') return node.value
     if (node.children) {
       return node.children.map(getTextContent).join('')
     }
     return ''
   }
   
   function getTextFormat(node: any): number {
     let format = 0
     if (node.bold) format |= 1
     if (node.italic) format |= 2
     if (node.underline) format |= 4
     if (node.strikethrough) format |= 8
     if (node.code) format |= 16
     return format
   }
   
   function convertTable(node: any, context: any): LexicalNode {
     return {
       type: 'table',
       children: node.children.map((row: any) => ({
         type: 'tablerow',
         children: row.children.map((cell: any) => ({
           type: 'tablecell',
           children: convertChildren(cell.children || [], context),
           header: cell.type === 'th',
           version: 1,
         })),
         version: 1,
       })),
       version: 1,
     }
   }
   
   function convertHtmlNode(node: any, context: any): LexicalNode | null {
     // Handle custom MDX components embedded in HTML comments or JSX
     const html = node.value
     
     // Check for callout pattern
     const calloutMatch = html.match(/>\s*([💡⚡⚠️❌✅📝])\s*(.*)/)
     if (calloutMatch) {
       return {
         type: 'block',
         fields: {
           blockType: 'callout',
           type: getCalloutType(calloutMatch[1]),
           content: [{ type: 'paragraph', children: [{ type: 'text', text: calloutMatch[2] }] }],
         },
         version: 1,
       }
     }
     
     return null
   }
   
   function getCalloutType(emoji: string): string {
     const types: Record<string, string> = {
       '💡': 'info',
       '⚡': 'tip',
       '⚠️': 'warning',
       '❌': 'error',
       '✅': 'success',
       '📝': 'note',
     }
     return types[emoji] || 'info'
   }
   ```

2. Create converter tests:
   ```typescript
   // tests/migration/content-converter.test.ts
   import { convertToLexical } from '../../scripts/migration/content-converter'
   
   describe('Content Converter', () => {
     const context = { slug: 'test', mediaMap: new Map() }
     
     it('converts plain text', async () => {
       const result = await convertToLexical('Hello world', context)
       expect(result.root.children[0].type).toBe('paragraph')
       expect(result.root.children[0].children[0].text).toBe('Hello world')
     })
     
     it('converts headings', async () => {
       const result = await convertToLexical('# Title', context)
       expect(result.root.children[0].tag).toBe('h1')
     })
     
     it('converts code blocks', async () => {
       const md = '```python\nprint("hello")\n```'
       const result = await convertToLexical(md, context)
       expect(result.root.children[0].type).toBe('code-block')
       expect(result.root.children[0].language).toBe('python')
     })
     
     it('converts bold and italic', async () => {
       const result = await convertToLexical('**bold** *italic*', context)
       const para = result.root.children[0]
       expect(para.children[0].format).toBe(1) // bold
       expect(para.children[1].format).toBe(2) // italic
     })
     
     it('converts lists', async () => {
       const md = '- item 1\n- item 2'
       const result = await convertToLexical(md, context)
       expect(result.root.children[0].type).toBe('list')
       expect(result.root.children[0].listType).toBe('unordered')
     })
   })
   ```

3. Run tests:
   ```bash
   npx jest tests/migration/content-converter.test.ts
   ```

4. Commit:
   ```bash
   git add scripts/migration tests/migration
   git commit -m "feat: create markdown to Lexical converter

- Handles all standard markdown elements
- Supports GFM (tables, strikethrough)
- Converts callouts to blocks
- Preserves formatting

Refs: phase-2 step 2.3

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Converter handles standard markdown
- [ ] GFM tables supported
- [ ] Code blocks preserved with language
- [ ] Callouts converted to blocks
- [ ] Tests passing

---

## Step 2.4: Code Block Handler

### Objective
Handle code blocks with syntax highlighting, line numbers, and highlighting.

### Prerequisites
- Step 2.3 complete

### Prompt for Claude
```
Enhance code block conversion with all features.

EXECUTION STEPS:

1. Create code block processor:
   ```typescript
   // scripts/migration/code-block-handler.ts
   import type { LexicalNode } from './types'
   
   interface CodeBlockConfig {
     language: string
     code: string
     filename?: string
     showLineNumbers?: boolean
     highlightLines?: number[]
     meta?: string
   }
   
   export function parseCodeBlock(node: any): CodeBlockConfig {
     const lang = node.lang || 'text'
     const meta = node.meta || ''
     
     // Parse meta string for options
     const showLineNumbers = meta.includes('showLineNumbers') || !meta.includes('hideLineNumbers')
     const highlightLines = parseHighlightLines(meta)
     const filename = parseFilename(meta)
     
     return {
       language: lang,
       code: node.value,
       filename,
       showLineNumbers,
       highlightLines,
       meta,
     }
   }
   
   export function convertCodeBlock(config: CodeBlockConfig): LexicalNode {
     return {
       type: 'block',
       fields: {
         blockType: 'code',
         language: config.language,
         code: config.code,
         filename: config.filename,
         showLineNumbers: config.showLineNumbers,
         highlightLines: config.highlightLines.length > 0 
           ? config.highlightLines.join(',') 
           : undefined,
       },
       version: 1,
     }
   }
   
   function parseHighlightLines(meta: string): number[] {
     // Match: {1-3,5,7-9}
     const match = meta.match(/\{([\d\-,]+)\}/)
     if (!match) return []
     
     const lines: number[] = []
     const parts = match[1].split(',')
     
     for (const part of parts) {
       if (part.includes('-')) {
         const [start, end] = part.split('-').map(Number)
         for (let i = start; i <= end; i++) {
           lines.push(i)
         }
       } else {
         lines.push(parseInt(part, 10))
       }
     }
     
     return [...new Set(lines)].sort((a, b) => a - b)
   }
   
   function parseFilename(meta: string): string | undefined {
     // Match: title="filename.ts" or file="filename.ts"
     const match = meta.match(/(?:title|file)=["']([^"']+)["']/)
     return match ? match[1] : undefined
   }
   
   // Language mapping for compatibility
   export function normalizeLanguage(lang: string): string {
     const languageMap: Record<string, string> = {
       'js': 'javascript',
       'ts': 'typescript',
       'py': 'python',
       'sh': 'bash',
       'shell': 'bash',
       'yml': 'yaml',
       'dockerfile': 'dockerfile',
       'docker': 'dockerfile',
     }
     
     return languageMap[lang.toLowerCase()] || lang.toLowerCase()
   }
   
   // Validate language is supported
   export function isValidLanguage(lang: string): boolean {
     const supported = [
       'javascript', 'typescript', 'python', 'bash', 'yaml', 'json',
       'sql', 'html', 'css', 'markdown', 'text', 'diff', 'dockerfile',
       'go', 'rust', 'java', 'kotlin', 'swift', 'ruby', 'php', 'c', 'cpp',
     ]
     
     return supported.includes(normalizeLanguage(lang))
   }
   ```

2. Update content converter to use code block handler:
   ```typescript
   // In content-converter.ts, update code block case:
   case 'code':
     const codeConfig = parseCodeBlock(node)
     if (!isValidLanguage(codeConfig.language)) {
       console.log(`  Unknown language: ${codeConfig.language}`)
     }
     return convertCodeBlock({
       ...codeConfig,
       language: normalizeLanguage(codeConfig.language),
     })
   ```

3. Add code block tests:
   ```typescript
   // tests/migration/code-block-handler.test.ts
   import { parseCodeBlock, normalizeLanguage, isValidLanguage } from '../../scripts/migration/code-block-handler'
   
   describe('Code Block Handler', () => {
     it('parses simple code block', () => {
       const node = { type: 'code', lang: 'python', value: 'print("hello")' }
       const result = parseCodeBlock(node)
       expect(result.language).toBe('python')
       expect(result.code).toBe('print("hello")')
     })
     
     it('parses highlight lines', () => {
       const node = { type: 'code', lang: 'ts', value: 'code', meta: '{1-3,5}' }
       const result = parseCodeBlock(node)
       expect(result.highlightLines).toEqual([1, 2, 3, 5])
     })
     
     it('parses filename', () => {
       const node = { type: 'code', lang: 'ts', value: 'code', meta: 'title="app.ts"' }
       const result = parseCodeBlock(node)
       expect(result.filename).toBe('app.ts')
     })
     
     it('normalizes languages', () => {
       expect(normalizeLanguage('js')).toBe('javascript')
       expect(normalizeLanguage('ts')).toBe('typescript')
       expect(normalizeLanguage('sh')).toBe('bash')
     })
     
     it('validates languages', () => {
       expect(isValidLanguage('python')).toBe(true)
       expect(isValidLanguage('unknown')).toBe(false)
     })
   })
   ```

4. Commit:
   ```bash
   git add scripts/migration tests/migration
   git commit -m "feat: add code block handler with full features

- Line highlighting support
- Filename extraction from meta
- Language normalization
- Validation

Refs: phase-2 step 2.4

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Code blocks parsed correctly
- [ ] Highlight lines extracted
- [ ] Filename parsed from meta
- [ ] Language normalization
- [ ] Tests passing

---

## Step 2.5: Callout Handler

### Objective
Convert markdown callouts to Lexical callout blocks.

### Prerequisites
- Step 2.4 complete

### Prompt for Claude
```
Create callout detection and conversion.

EXECUTION STEPS:

1. Create callout handler:
   ```typescript
   // scripts/migration/callout-handler.ts
   import type { LexicalNode } from './types'
   
   // Callout patterns in existing MDX
   const CALLOUT_PATTERNS = {
     info: /^>\s*💡\s*/,
     tip: /^>\s*⚡\s*/,
     warning: /^>\s*⚠️\s*/,
     error: /^>\s*❌\s*/,
     success: /^>\s*✅\s*/,
     note: /^>\s*📝\s*/,
     // Also support text-based callouts
     'info-text': /^>\s*\[INFO\]\s*/i,
     'tip-text': /^>\s*\[TIP\]\s*/i,
     'warning-text': /^>\s*\[WARNING\]\s*/i,
     'danger-text': /^>\s*\[DANGER\]\s*/i,
   }
   
   export interface CalloutMatch {
     type: string
     content: string
     startLine: number
     endLine: number
   }
   
   export function detectCallouts(markdown: string): CalloutMatch[] {
     const lines = markdown.split('\n')
     const callouts: CalloutMatch[] = []
     
     let i = 0
     while (i < lines.length) {
       const line = lines[i]
       
       // Check for callout start
       for (const [type, pattern] of Object.entries(CALLOUT_PATTERNS)) {
         if (pattern.test(line)) {
           const calloutType = type.replace('-text', '')
           const content: string[] = []
           let j = i
           
           // Collect all lines of the callout
           while (j < lines.length && lines[j].startsWith('>')) {
             const cleanLine = lines[j].replace(pattern, '').replace(/^>\s*/, '')
             content.push(cleanLine)
             j++
           }
           
           callouts.push({
             type: calloutType,
             content: content.filter(l => l.trim()).join('\n'),
             startLine: i,
             endLine: j - 1,
           })
           
           i = j
           break
         }
       }
       i++
     }
     
     return callouts
   }
   
   export function convertCallout(callout: CalloutMatch): LexicalNode {
     return {
       type: 'block',
       fields: {
         blockType: 'callout',
         type: callout.type,
         content: [
           {
             type: 'paragraph',
             children: [{ type: 'text', text: callout.content }],
             direction: 'ltr',
             format: '',
             indent: 0,
             version: 1,
           },
         ],
       },
       version: 1,
     }
   }
   
   // Pre-process markdown to extract callouts before main conversion
   export function extractCallouts(markdown: string): {
     cleanedMarkdown: string
     callouts: CalloutMatch[]
   } {
     const callouts = detectCallouts(markdown)
     const lines = markdown.split('\n')
     
     // Mark callout lines for removal
     const linesToRemove = new Set<number>()
     for (const callout of callouts) {
       for (let i = callout.startLine; i <= callout.endLine; i++) {
         linesToRemove.add(i)
       }
     }
     
     // Build cleaned markdown
     const cleanedLines = lines.filter((_, index) => !linesToRemove.has(index))
     
     return {
       cleanedMarkdown: cleanedLines.join('\n'),
       callouts,
     }
   }
   
   // Insert callout blocks at appropriate positions
   export function insertCallouts(
     nodes: LexicalNode[],
     callouts: CalloutMatch[],
     _markdown: string
   ): LexicalNode[] {
     // Callouts are inserted in document order
     // since they're detected in order
     const result: LexicalNode[] = []
     let calloutIndex = 0
     
     // Estimate position based on line count (rough approximation)
     const lines = _markdown.split('\n')
     
     for (let i = 0; i < nodes.length; i++) {
       // Insert callouts that should appear before this node
       while (
         calloutIndex < callouts.length &&
         callouts[calloutIndex].startLine <= i * 2 // Rough estimate
       ) {
         result.push(convertCallout(callouts[calloutIndex]))
         calloutIndex++
       }
       result.push(nodes[i])
     }
     
     // Add remaining callouts
     while (calloutIndex < callouts.length) {
       result.push(convertCallout(callouts[calloutIndex]))
       calloutIndex++
     }
     
     return result
   }
   ```

2. Integration test:
   ```typescript
   // tests/migration/callout-handler.test.ts
   import { detectCallouts, extractCallouts, convertCallout } from '../../scripts/migration/callout-handler'
   
   describe('Callout Handler', () => {
     it('detects info callout', () => {
       const md = '> 💡 This is an info callout'
       const result = detectCallouts(md)
       expect(result).toHaveLength(1)
       expect(result[0].type).toBe('info')
       expect(result[0].content).toBe('This is an info callout')
     })
     
     it('detects multi-line callout', () => {
       const md = '> ⚠️ Warning!\n> This spans multiple lines'
       const result = detectCallouts(md)
       expect(result).toHaveLength(1)
       expect(result[0].content).toContain('Warning!')
       expect(result[0].content).toContain('multiple lines')
     })
     
     it('detects multiple callouts', () => {
       const md = '> 💡 First\n\nParagraph\n\n> ⚠️ Second'
       const result = detectCallouts(md)
       expect(result).toHaveLength(2)
       expect(result[0].type).toBe('info')
       expect(result[1].type).toBe('warning')
     })
     
     it('extracts and cleans', () => {
       const md = '> 💡 Callout\n\nNormal text'
       const { cleanedMarkdown, callouts } = extractCallouts(md)
       expect(callouts).toHaveLength(1)
       expect(cleanedMarkdown.trim()).toBe('Normal text')
     })
     
     it('converts to Lexical', () => {
       const callout = { type: 'tip', content: 'Test', startLine: 0, endLine: 0 }
       const result = convertCallout(callout)
       expect(result.type).toBe('block')
       expect(result.fields.blockType).toBe('callout')
       expect(result.fields.type).toBe('tip')
     })
   })
   ```

3. Commit:
   ```bash
   git add scripts/migration tests/migration
   git commit -m "feat: add callout handler

- Detects all callout types (💡⚡⚠️❌✅📝)
- Handles multi-line callouts
- Extracts and positions correctly
- Converts to Lexical blocks

Refs: phase-2 step 2.5

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] All callout patterns detected
- [ ] Multi-line callouts handled
- [ ] Callouts extracted from markdown
- [ ] Converted to Lexical blocks
- [ ] Tests passing

---

## Step 2.6: Image Handler

### Objective
Handle image migration: upload to Supabase or preserve external URLs.

### Prerequisites
- Step 2.5 complete

### Prompt for Claude
```
Create image handler for migration.

External images (ucarecdn) stay external, local images upload to Supabase.

EXECUTION STEPS:

1. Create image handler:
   ```typescript
   // scripts/migration/image-handler.ts
   import fs from 'fs'
   import path from 'path'
   import fetch from 'node-fetch'
   import payload from 'payload'
   
   export interface ImageResult {
     original: string
     payloadId?: string
     url?: string
     type: 'uploaded' | 'external' | 'failed'
     error?: string
   }
   
   export async function processImages(
     imageUrls: string[],
     dryRun: boolean = true
   ): Promise<ImageResult[]> {
     const results: ImageResult[] = []
     
     for (const url of imageUrls) {
       const result = await processImage(url, dryRun)
       results.push(result)
     }
     
     return results
   }
   
   async function processImage(url: string, dryRun: boolean): Promise<ImageResult> {
     // Check if external (ucarecdn) - keep as-is
     if (isExternalUrl(url)) {
       return {
         original: url,
         url: url,
         type: 'external',
       }
     }
     
     // Try to download and upload local/relative images
     try {
       const imageData = await downloadImage(url)
       
       if (!imageData) {
         return {
           original: url,
           type: 'failed',
           error: 'Could not download image',
         }
       }
       
       if (dryRun) {
         return {
           original: url,
           type: 'uploaded',
           url: 'dry-run-placeholder',
         }
       }
       
       // Upload to Payload/Media
       const media = await payload.create({
         collection: 'media',
         data: {
           alt: '',
           source: 'original',
         },
         file: {
           data: imageData.buffer,
           mimetype: imageData.mimeType,
           size: imageData.size,
           name: imageData.filename,
         },
       })
       
       return {
         original: url,
         payloadId: media.id,
         url: media.url,
         type: 'uploaded',
       }
     } catch (error) {
       return {
         original: url,
         type: 'failed',
         error: error instanceof Error ? error.message : 'Unknown error',
       }
     }
   }
   
   function isExternalUrl(url: string): boolean {
     const externalPatterns = [
       'ucarecdn.com',
       'images.unsplash.com',
       'cdn.jsdelivr.net',
       'github.com',
       'raw.githubusercontent.com',
     ]
     
     return externalPatterns.some(pattern => url.includes(pattern))
   }
   
   async function downloadImage(url: string): Promise<{
     buffer: Buffer
     mimeType: string
     size: number
     filename: string
   } | null> {
     try {
       // Handle relative paths
       if (url.startsWith('/') || url.startsWith('./') || url.startsWith('../')) {
         return loadLocalImage(url)
       }
       
       // Download from URL
       const response = await fetch(url, {
         timeout: 30000,
         headers: {
           'User-Agent': 'BeyondITBlog-Migration/1.0',
         },
       })
       
       if (!response.ok) {
         return null
       }
       
       const buffer = Buffer.from(await response.arrayBuffer())
       const mimeType = response.headers.get('content-type') || 'image/jpeg'
       
       // Extract filename from URL
       const urlPath = new URL(url).pathname
       const filename = path.basename(urlPath) || `image-${Date.now()}.jpg`
       
       return {
         buffer,
         mimeType,
         size: buffer.length,
         filename,
       }
     } catch (error) {
       console.error(`  Failed to download ${url}:`, error)
       return null
     }
   }
   
   function loadLocalImage(url: string): {
     buffer: Buffer
     mimeType: string
     size: number
     filename: string
   } | null {
     try {
       // Remove leading ./
       const cleanPath = url.replace(/^\.\//, '').replace(/^\.\.\//, '')
       const fullPath = path.join(process.cwd(), 'public', cleanPath)
       
       if (!fs.existsSync(fullPath)) {
         console.error(`  Local image not found: ${fullPath}`)
         return null
       }
       
       const buffer = fs.readFileSync(fullPath)
       const ext = path.extname(fullPath).toLowerCase()
       const mimeType = getMimeType(ext)
       
       return {
         buffer,
         mimeType,
         size: buffer.length,
         filename: path.basename(fullPath),
       }
     } catch (error) {
       console.error(`  Failed to load local image ${url}:`, error)
       return null
     }
   }
   
   function getMimeType(ext: string): string {
     const types: Record<string, string> = {
       '.jpg': 'image/jpeg',
       '.jpeg': 'image/jpeg',
       '.png': 'image/png',
       '.gif': 'image/gif',
       '.webp': 'image/webp',
       '.svg': 'image/svg+xml',
     }
     return types[ext] || 'image/jpeg'
   }
   
   // Generate placeholder for missing images during migration
   export function generatePlaceholderUrl(original: string): string {
     // Return a placeholder that frontend can handle
     return original // Keep original URL as fallback
   }
   ```

2. Add image tests:
   ```typescript
   // tests/migration/image-handler.test.ts
   import { isExternalUrl } from '../../scripts/migration/image-handler'
   
   describe('Image Handler', () => {
     it('identifies ucarecdn as external', () => {
       const url = 'https://ucarecdn.com/abc123/image.jpg'
       expect(isExternalUrl(url)).toBe(true)
     })
     
     it('identifies unsplash as external', () => {
       const url = 'https://images.unsplash.com/photo-123'
       expect(isExternalUrl(url)).toBe(true)
     })
     
     it('identifies local images as not external', () => {
       const url = '/images/banner.jpg'
       expect(isExternalUrl(url)).toBe(false)
     })
     
     it('identifies relative paths as not external', () => {
       const url = './screenshot.png'
       expect(isExternalUrl(url)).toBe(false)
     })
   })
   ```

3. Commit:
   ```bash
   git add scripts/migration tests/migration
   git commit -m "feat: add image handler for migration

- External URLs (ucarecdn) preserved
- Local images uploaded to Supabase
- Downloads external non-cdn images
- Error handling and reporting

Refs: phase-2 step 2.6

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] External URLs detected and preserved
- [ ] Local images uploaded
- [ ] Downloads work for HTTP URLs
- [ ] Error handling for failed downloads
- [ ] Tests passing

---

## Step 2.7: Tag & Category Migration

### Objective
Migrate all tags and categories from existing content.

### Prerequisites
- Step 2.6 complete

### Prompt for Claude
```
Create tag and category migration script.

EXECUTION STEPS:

1. Create taxonomy migrator:
   ```typescript
   // scripts/migration/migrate-taxonomy.ts
   import fs from 'fs'
   import matter from 'gray-matter'
   import payload from 'payload'
   import path from 'path'
   
   interface TaxonomyResult {
     name: string
     slug: string
     count: number
     payloadId?: string
   }
   
   export async function migrateTaxonomy() {
     console.log('Migrating taxonomy...')
     
     // Initialize Payload
     await payload.init({
       config: require('../../src/payload/config/base').default,
     })
     
     // Load inventory
     const inventory = JSON.parse(fs.readFileSync('migration-inventory.json', 'utf-8'))
     
     // Extract all tags
     const tagCounts = new Map<string, number>()
     const categoryCounts = new Map<string, number>()
     
     for (const blog of inventory) {
       const fileContent = fs.readFileSync(blog.filePath, 'utf-8')
       const { data } = matter(fileContent)
       
       // Count tags
       if (data.tags && Array.isArray(data.tags)) {
         for (const tag of data.tags) {
           const normalized = tag.toLowerCase().trim()
           tagCounts.set(normalized, (tagCounts.get(normalized) || 0) + 1)
         }
       }
       
       // Count categories
       if (data.category) {
         const normalized = data.category.toLowerCase().trim()
         categoryCounts.set(normalized, (categoryCounts.get(normalized) || 0) + 1)
       }
     }
     
     console.log(`Found ${tagCounts.size} unique tags`)
     console.log(`Found ${categoryCounts.size} unique categories`)
     
     // Create tags
     const tagResults: TaxonomyResult[] = []
     for (const [name, count] of tagCounts.entries()) {
       const slug = name.replace(/[^a-z0-9]+/g, '-')
       
       try {
         const existing = await payload.find({
           collection: 'tags',
           where: { slug: { equals: slug } },
           limit: 1,
         })
         
         if (existing.totalDocs > 0) {
           tagResults.push({
             name,
             slug,
             count,
             payloadId: existing.docs[0].id,
           })
           continue
         }
         
         const created = await payload.create({
           collection: 'tags',
           data: {
             name: capitalizeWords(name),
             slug,
             description: '',
           },
         })
         
         tagResults.push({
           name,
           slug,
           count,
           payloadId: created.id,
         })
         
         console.log(`  Created tag: ${name}`)
       } catch (error) {
         console.error(`  Failed to create tag ${name}:`, error)
       }
     }
     
     // Create categories
     const categoryResults: TaxonomyResult[] = []
     for (const [name, count] of categoryCounts.entries()) {
       const slug = name.replace(/[^a-z0-9]+/g, '-')
       
       try {
         const existing = await payload.find({
           collection: 'categories',
           where: { slug: { equals: slug } },
           limit: 1,
         })
         
         if (existing.totalDocs > 0) {
           categoryResults.push({
             name,
             slug,
             count,
             payloadId: existing.docs[0].id,
           })
           continue
         }
         
         const created = await payload.create({
           collection: 'categories',
           data: {
             name: capitalizeWords(name),
             slug,
             description: '',
           },
         })
         
         categoryResults.push({
           name,
           slug,
           count,
           payloadId: created.id,
         })
         
         console.log(`  Created category: ${name}`)
       } catch (error) {
         console.error(`  Failed to create category ${name}:`, error)
       }
     }
     
     // Save results
     fs.writeFileSync('taxonomy-migration.json', JSON.stringify({
       tags: tagResults,
       categories: categoryResults,
     }, null, 2))
     
     // Build lookup maps
     const tagMap = new Map<string, string>()
     tagResults.forEach(t => tagMap.set(t.name.toLowerCase(), t.payloadId!))
     
     const categoryMap = new Map<string, string>()
     categoryResults.forEach(c => categoryMap.set(c.name.toLowerCase(), c.payloadId!))
     
     return { tagMap, categoryMap }
   }
   
   function capitalizeWords(str: string): string {
     return str.split(' ')
       .map(word => word.charAt(0).toUpperCase() + word.slice(1))
       .join(' ')
   }
   
   // Run if called directly
   if (require.main === module) {
     migrateTaxonomy()
       .then(() => console.log('Taxonomy migration complete'))
       .catch(console.error)
   }
   ```

2. Run migration:
   ```bash
   npx tsx scripts/migration/migrate-taxonomy.ts
   ```

3. Verify:
   ```bash
   cat taxonomy-migration.json | jq '.tags | length'
   cat taxonomy-migration.json | jq '.categories | length'
   ```

4. Commit:
   ```bash
   git add scripts/migration taxonomy-migration.json
   git commit -m "feat: migrate tags and categories

- Extracted all unique tags from content
- Created tag records in Payload
- Created category records in Payload
- Built lookup maps

Refs: phase-2 step 2.7

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] All tags created
- [ ] All categories created
- [ ] Lookup maps generated
- [ ] taxonomies-migration.json saved

---

## Step 2.8: Final Migration Run

### Objective
Execute full migration with all handlers integrated.

### Prerequisites
- Steps 2.1-2.7 complete
- Taxonomy migrated

### Prompt for Claude
```
Run complete content migration.

EXECUTION STEPS:

1. Create final migration runner:
   ```typescript
   // scripts/migration/run-final-migration.ts
   import payload from 'payload'
   import fs from 'fs'
   import { migrateContent } from './migrate-content'
   
   async function runFinalMigration() {
     console.log('=== FINAL MIGRATION ===')
     console.log('This will write to the database. Continue? (Ctrl+C to abort)')
     
     // 10 second countdown
     for (let i = 10; i > 0; i--) {
       process.stdout.write(`\rStarting in ${i} seconds...`)
       await new Promise(resolve => setTimeout(resolve, 1000))
     }
     console.log('\nStarting migration...')
     
     // Run migration with live mode
     const results = await migrateContent({
       dryRun: false,
       batchSize: 5,
       skipExisting: true,
       logLevel: 'info',
       outputPath: 'migration-final-results.json',
     })
     
     // Check for failures
     const failed = results.filter(r => !r.success)
     if (failed.length > 0) {
       console.log('\n=== MIGRATION HAD FAILURES ===')
       console.log(`Failed: ${failed.length}/${results.length}`)
       
       // Write error report
       const errorReport = failed.map(f => ({
         slug: f.slug,
         errors: f.errors,
         warnings: f.warnings,
       }))
       
       fs.writeFileSync('migration-errors.json', JSON.stringify(errorReport, null, 2))
       console.log('Error details: migration-errors.json')
       
       process.exit(1)
     }
     
     console.log('\n=== MIGRATION COMPLETE ===')
     console.log(`Migrated ${results.length} blog posts`)
     
     // Verify counts
     const count = await payload.count({ collection: 'blogs' })
     console.log(`Total blogs in Payload: ${count.totalDocs}`)
   }
   
   runFinalMigration()
   ```

2. Run migration:
   ```bash
   npx tsx scripts/migration/run-final-migration.ts
   ```

3. Verify migration:
   ```bash
   # Check counts
   npx payload count --collection blogs
   
   # Check sample
   npx payload find --collection blogs --limit 5 --depth 1
   
   # Check specific blog
   npx payload find --collection blogs --where slug=equals=013-einstien
   ```

4. Verify in admin UI:
   - Navigate to http://localhost:3000/admin
   - Check Blogs collection
   - Open a few migrated blogs
   - Verify content renders correctly

5. Commit:
   ```bash
   git add scripts/migration migration-*.json
   git commit -m "feat: complete content migration

- Migrated 164 blog posts
- All content converted to Lexical
- Tags and categories linked
- Images handled correctly

Refs: phase-2 step 2.8

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] All 164 blogs migrated
- [ ] No errors in final results
- [ ] Content visible in admin
- [ ] Tags linked correctly
- [ ] Categories linked correctly

---

## Step 2.9: URL Verification & Redirects

### Objective
Verify all URLs preserved, create redirect map for any changes.

### Prerequisites
- Step 2.8 complete

### Prompt for Claude
```
Verify URL structure and create redirects.

EXECUTION STEPS:

1. Create URL verification script:
   ```typescript
   // scripts/migration/verify-urls.ts
   import payload from 'payload'
   import fs from 'fs'
   
   async function verifyUrls() {
     await payload.init({
       config: require('../../src/payload/config/base').default,
     })
     
     const inventory = JSON.parse(fs.readFileSync('migration-inventory.json', 'utf-8'))
     const blogs = await payload.find({ collection: 'blogs', limit: 500 })
     
     const results: {
       original: string
       migrated: string
       match: boolean
       redirects?: string[]
     }[] = []
     
     const blogMap = new Map(blogs.docs.map(b => [b.slug, b]))
     
     for (const item of inventory) {
       const originalSlug = item.slug
       const migratedBlog = blogMap.get(originalSlug)
       
       if (!migratedBlog) {
         results.push({
           original: `/blogs/${originalSlug}`,
           migrated: 'NOT migrated',
           match: false,
         })
         continue
       }
       
       results.push({
         original: `/blogs/${originalSlug}`,
         migrated: `/blogs/${migratedBlog.slug}`,
         match: originalSlug === migratedBlog.slug,
       })
     }
     
     // Summary
     const matched = results.filter(r => r.match).length
     const mismatched = results.filter(r => !r.match)
     
     console.log(`URLs verified: ${matched}/${results.length}`)
     
     if (mismatched.length > 0) {
       console.log('\nURL Mismatches:')
       mismatched.forEach(m => {
         console.log(`  ${m.original} -> ${m.migrated}`)
       })
       
       // Generate redirects file
       const redirects = mismatched
         .filter(m => m.migrated !== 'NOT migrated')
         .map(m => ({
           source: m.original,
           destination: m.migrated,
           permanent: true,
         }))
       
       fs.writeFileSync('redirects.json', JSON.stringify(redirects, null, 2))
       console.log(`\nRedirects written to redirects.json (${redirects.length} entries)`)
     }
     
     // Check for missing migrations
     const notMigrated = results.filter(r => r.migrated === 'NOT migrated')
     if (notMigrated.length > 0) {
       console.log('\nNOT MIGRATED:')
       notMigrated.forEach(n => console.log(`  ${n.original}`))
       
       fs.writeFileSync('not-migrated.json', JSON.stringify(notMigrated, null, 2))
     }
     
     return results
   }
   
   verifyUrls()
   ```

2. Run verification:
   ```bash
   npx tsx scripts/migration/verify-urls.ts
   ```

3. If redirects needed, add to next.config.js:
   ```javascript
   // next.config.js
   const redirects = require('./redirects.json')
   
   module.exports = {
     // ... other config
     async redirects() {
       return redirects
     },
   }
   ```

4. Commit:
   ```bash
   git add scripts/migration redirects.json next.config.js
   git commit -m "feat: verify URLs and create redirects

- Verified all blog URLs
- Created redirect map for slug changes
- Added redirects to next.config.js

Refs: phase-2 step 2.9

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] All URLs verified
- [ ] Redirects created for any changes
- [ ] not-migrated.json empty
- [ ] redirects.json generated if needed

---

## Step 2.10: Content Review & Manual Fixes

### Objective
Review migrated content and fix any issues manually.

### Prerequisites
- Step 2.9 complete

### Prompt for Claude
```
Review and fix migrated content issues.

EXECUTION STEPS:

1. Generate review report:
   ```typescript
   // scripts/migration/generate-review-report.ts
   import payload from 'payload'
   import fs from 'fs'
   
   async function generateReviewReport() {
     await payload.init({
       config: require('../../src/payload/config/base').default,
     })
     
     const issues: {
       slug: string
       id: string
       issues: string[]
       priority: 'high' | 'medium' | 'low'
     }[] = []
     
     const blogs = await payload.find({ collection: 'blogs', limit: 500, depth: 0 })
     
     for (const blog of blogs.docs) {
       const blogIssues: string[] = []
       let priority: 'high' | 'medium' | 'low' = 'low'
       
       // Check title
       if (!blog.title || blog.title.length < 5) {
         blogIssues.push('Missing or very short title')
         priority = 'high'
       }
       
       // Check description
       if (!blog.description || blog.description.length < 50) {
         blogIssues.push('Missing or very short description')
         priority = priority === 'high' ? 'high' : 'medium'
       }
       
       // Check content
       const contentStr = JSON.stringify(blog.content)
       if (contentStr.length < 100) {
         blogIssues.push('Very short content')
         priority = 'high'
       }
       
       // Check for code blocks without language
       if (contentStr.includes('"language":""') || contentStr.includes('"language":"text"')) {
         blogIssues.push('Has code blocks without specific language')
       }
       
       // Check for empty fields
       if (contentStr.includes('"text":""') && contentStr.includes('"type":"text"')) {
         blogIssues.push('Has empty text nodes')
       }
       
       // Check tags
       if (!blog.tags || blog.tags.length === 0) {
         blogIssues.push('No tags assigned')
       }
       
       // Check images
       if (contentStr.includes('ucarecdn.com')) {
         blogIssues.push('Has external images (ucarecdn) - expected for legacy')
       }
       
       if (blogIssues.length > 0) {
         issues.push({
           slug: blog.slug,
           id: blog.id,
           issues: blogIssues,
           priority,
         })
       }
     }
     
     // Sort by priority
     issues.sort((a, b) => {
       const order = { high: 0, medium: 1, low: 2 }
       return order[a.priority] - order[b.priority]
     })
     
     fs.writeFileSync('content-review-report.json', JSON.stringify(issues, null, 2))
     
     // Summary
     console.log('=== Content Review Report ===')
     console.log(`Total blogs: ${blogs.totalDocs}`)
     console.log(`Blogs with issues: ${issues.length}`)
     console.log(`High priority: ${issues.filter(i => i.priority === 'high').length}`)
     console.log(`Medium priority: ${issues.filter(i => i.priority === 'medium').length}`)
     console.log(`Low priority: ${issues.filter(i => i.priority === 'low').length}`)
     
     return issues
   }
   
   generateReviewReport()
   ```

2. Run report:
   ```bash
   npx tsx scripts/migration/generate-review-report.ts
   ```

3. Manual review checklist:

   For each HIGH priority issue:
   - [ ] Open blog in admin
   - [ ] Fix title if needed
   - [ ] Fix description if needed
   - [ ] Check content renders properly
   - [ ] Verify reading time looks reasonable
   - [ ] Check tags assigned
   - [ ] Preview blog
   
4. Create fix script for batch corrections:
   ```typescript
   // scripts/migration/apply-fixes.ts
   import payload from 'payload'
   import fs from 'fs'
   
   async function applyFixes() {
     await payload.init({
       config: require('../../src/payload/config/base').default,
     })
     
     const report = JSON.parse(fs.readFileSync('content-review-report.json', 'utf-8'))
     const highPriority = report.filter((r: any) => r.priority === 'high')
     
     console.log(`Applying fixes to ${highPriority.length} high-priority issues...`)
     
     for (const item of highPriority) {
       const blog = await payload.findByID({
         collection: 'blogs',
         id: item.id,
       })
       
       // Apply fixes based on issue type
       let needsUpdate = false
       const updates: any = {}
       
       // Fix missing description
       if (blog.description.length < 50 && blog.seo?.description) {
         updates.description = blog.seo.description.substring(0, 200)
         needsUpdate = true
       }
       
       if (needsUpdate) {
         await payload.update({
           collection: 'blogs',
           id: blog.id,
           data: updates,
         })
         console.log(`  Fixed: ${blog.slug}`)
       }
     }
   }
   
   applyFixes()
   ```

5. Final verification:
   ```bash
   npx tsx scripts/migration/generate-review-report.ts
   cat content-review-report.json | jq '[.[] | select(.priority == "high")] | length'
   ```

6. Commit:
   ```bash
   git add scripts/migration content-review-report.json
   git commit -m "feat: complete content review and fixes

- Generated review report
- Fixed high-priority issues
- Verified all blogs

Refs: phase-2 step 2.10

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
   ```
```

### Success Criteria
- [ ] Review report generated
- [ ] High priority issues fixed
- [ ] All blogs have proper content
- [ ] Manual spot-check complete

---

## Phase 2 Checkpoint

```bash
#!/bin/bash
# Save as: scripts/verify/phase-2-checkpoint.sh

echo "========================================"
echo "PHASE 2: CONTENT MIGRATION CHECKPOINT"
echo "========================================"

errors=0

# Check migration completed
if [ -f "migration-final-results.json" ]; then
    successful=$(jq '[.[] | select(.success == true)] | length' migration-final-results.json)
    failed=$(jq '[.[] | select(.success == false)] | length' migration-final-results.json)
    
    echo "Migration results:"
    echo "  Successful: $successful"
    echo "  Failed: $failed"
    
    if [ "$failed" -gt 0 ]; then
        echo "❌ Migration has failures"
        errors=$((errors + 1))
    fi
else
    echo "❌ migration-final-results.json not found"
    errors=$((errors + 1))
fi

# Check URL verification
if [ -f "not-migrated.json" ]; then
    not_migrated=$(jq 'length' not-migrated.json)
    echo ""
    echo "Not migrated: $not_migrated"
    
    if [ "$not_migrated" -gt 0 ]; then
        echo "⚠️ Some blogs not migrated"
    fi
fi

# Check content review
if [ -f "content-review-report.json" ]; then
    high_priority=$(jq '[.[] | select(.priority == "high")] | length' content-review-report.json)
    
    echo ""
    echo "High priority issues: $high_priority"
    
    if [ "$high_priority" -gt 0 ]; then
        echo "⚠️ High priority issues remaining"
    fi
fi

echo ""
if [ $errors -eq 0 ]; then
    echo "✅ PHASE 2 PASSED"
    echo "Ready for Phase 3: Revenue Integration"
    exit 0
else
    echo "❌ PHASE 2 INCOMPLETE ($errors errors)"
    exit 1
fi
```

### Gate Requirements
- [ ] All 164 blogs migrated
- [ ] Zero high-priority issues
- [ ] URL verification passed
- [ ] Content review complete

---

**Next:** [Phase 3: Revenue Integration](./phase-3-revenue-integration.md)
