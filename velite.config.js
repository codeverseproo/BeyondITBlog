import { defineConfig, s } from 'velite'
import GithubSlugger from "github-slugger"
import readingTime from "reading-time"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import rehypePrettyCode from "rehype-pretty-code"
import rehypeSlug from "rehype-slug"
import remarkGfm from "remark-gfm"

const codeOptions = {
  theme: 'github-dark',
  grid: false,
}

// Define the blog schema
const blog = s
  .object({
    title: s.string(),
    publishedAt: s.isodate(),
    updatedAt: s.isodate(),
    description: s.string(),
    // "In short" answer block (AEO/GEO, Phase 3): a 40-60-word direct
    // answer, separate from `description`. `description` stays the meta
    // description (140-160 chars, ~25 words) and cannot also be a
    // 40-60-word answer, so the two jobs are split. Optional: the
    // article template falls back to `description` when absent.
    inShort: s.string().optional(),
    image: s.image(),
    isPublished: s.boolean().default(true),
    author: s.string(),
    tags: s.array(s.string()),
    // Homepage slots (spec 03): lead pinning + framework panel (H4).
    // All optional; a lead without framework fields simply omits H4.
    featured: s.boolean().default(false),
    framework: s.string().optional(),
    frameworkShort: s.string().optional(),
    frameworkSteps: s.array(s.string()).optional(),
    frameworkResult: s.string().optional(),
    toolkitRepo: s.string().optional(),
    faq: s.array(s.object({ question: s.string(), answer: s.string() })).optional(),
    body: s.mdx(),
    toc: s.toc(),
    slug: s.string(),
  })
  .transform(data => {
    return {
      ...data,
      url: `/blogs/${data.slug}`,
      readingTime: readingTime(data.body),
    //   toc: headings,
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
  // Add MDX plugins
  mdx: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: "append" }],
      [rehypePrettyCode, codeOptions]
    ]
  }
})
