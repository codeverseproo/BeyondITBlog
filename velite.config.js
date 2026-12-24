import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, s } from 'velite'
import readingTime from "reading-time"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypePrettyCode from "rehype-pretty-code"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"
import { adsConfig } from "./src/config/ads.config.js"

const codeOptions = {
  theme: 'github-dark',
  grid: false,
}

/**
 * Deterministically inject <SubscriptionComponent /> and <AdSlot /> into the MDX AST
 * at build time so there is zero post-hydration DOM mutation and zero CLS.
 */
function remarkInjectSlots() {
  return (tree) => {
    const cfg = adsConfig.inArticleInjection
    if (!cfg || !tree || !Array.isArray(tree.children)) return

    const isJsx = (node, name) =>
      node &&
      (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') &&
      node.name === name

    // 1. Inject Newsletter CTA after the Nth paragraph if not already present
    const hasSubscription = tree.children.some((n) => isJsx(n, 'SubscriptionComponent'))
    if (!hasSubscription && cfg.injectNewsletterAfterParagraph > 0) {
      let pCount = 0
      for (let i = 0; i < tree.children.length; i++) {
        if (tree.children[i].type === 'paragraph') {
          pCount += 1
          if (pCount === cfg.injectNewsletterAfterParagraph) {
            const nextNode = tree.children[i + 1]
            if (!isJsx(nextNode, 'AdSlot')) {
              tree.children.splice(i + 1, 0, {
                type: 'mdxJsxFlowElement',
                name: 'SubscriptionComponent',
                attributes: [],
                children: [],
              })
            }
            break
          }
        }
      }
    }

    // 2. Count existing <AdSlot /> nodes and cap / normalize indices
    if (!adsConfig.enabled || !cfg.enabled) return

    let existingAdCount = 0
    for (const node of tree.children) {
      if (isJsx(node, 'AdSlot')) {
        existingAdCount += 1
      }
    }

    if (existingAdCount >= cfg.maxSlotsPerArticle) return

    const topParagraphs = tree.children.filter((n) => n.type === 'paragraph').length
    if (topParagraphs < cfg.minParagraphs) return

    let pSeen = 0
    let slotIdx = existingAdCount
    const interval = Math.max(4, cfg.paragraphInterval || 6)

    for (let i = 0; i < tree.children.length; i++) {
      if (slotIdx >= cfg.maxSlotsPerArticle) break
      const node = tree.children[i]
      if (node.type !== 'paragraph') continue

      pSeen += 1
      if (pSeen % interval !== 0) continue

      const prevNode = tree.children[i - 1]
      const nextNode = tree.children[i + 1]
      if (
        isJsx(prevNode, 'AdSlot') ||
        isJsx(nextNode, 'AdSlot') ||
        isJsx(nextNode, 'SubscriptionComponent')
      ) {
        continue
      }

      tree.children.splice(i + 1, 0, {
        type: 'mdxJsxFlowElement',
        name: 'AdSlot',
        attributes: [
          {
            type: 'mdxJsxAttribute',
            name: 'index',
            value: String(slotIdx),
          },
        ],
        children: [],
      })
      slotIdx += 1
      i += 1
    }
  }
}

const blog = s
  .object({
    title: s.string(),
    publishedAt: s.isodate(),
    updatedAt: s.isodate(),
    description: s.string(),
    image: s.image(),
    isPublished: s.boolean().default(true),
    author: s.string(),
    tags: s.array(s.string()),
    body: s.mdx(),
    toc: s.toc(),
    slug: s.string(),
  })
  .transform((data) => {
    return {
      ...data,
      url: `/blogs/${data.slug}`,
      readingTime: readingTime(data.body),
      image: {
        ...data.image,
        src: data.image.src.replace("/static", "/blogs"),
      },
    }
  })

export default defineConfig({
  root: 'content',
  collections: {
    blogs: {
      name: 'Blog',
      pattern: 'blogs/**/*.mdx',
      schema: blog,
    },
  },
  output: {
    data: '.velite/generated',
    assets: 'public/blogs',
    clean: true,
  },
  mdx: {
    remarkPlugins: [remarkGfm, remarkInjectSlots],
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: "append" }],
      [rehypePrettyCode, codeOptions],
    ],
  },
  complete(data) {
    const allBlogs = data?.blogs || []
    const seenSlugs = new Set()
    const duplicates = []

    for (const post of allBlogs) {
      if (seenSlugs.has(post.slug)) {
        duplicates.push(post.slug)
      }
      seenSlugs.add(post.slug)
    }

    if (duplicates.length > 0) {
      throw new Error(`Duplicate blog slugs detected: ${duplicates.join(', ')}`)
    }

    // Emit lightweight search index (~25KB) instead of bundling full blogs.json in client JS
    const searchIndex = allBlogs
      .filter((post) => post.isPublished !== false)
      .map((post) => ({
        slug: post.slug,
        title: post.title,
        description: post.description,
        tags: post.tags,
      }))

    const outPath = path.join(process.cwd(), 'public', 'search-index.json')
    fs.writeFileSync(outPath, JSON.stringify(searchIndex))
  },
})
