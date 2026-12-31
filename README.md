# BeyondIT Blog

Production Next.js 16 + Velite + Tailwind CSS technical publication (`beyondit.blog`) on Vercel.

## Architecture & Key Changes (Dec 2026 Audit)
- **Centralized AdX Control:** All GAM/AdX settings (master switch, network/publisher IDs, CMP, SRA, lazy load, visibility/viewport-gated refresh `>= 60s`, slot sizes, in-article cadence) live in [src/config/ads.config.js](src/config/ads.config.js), coordinated by [src/utils/gptQueue.js](src/utils/gptQueue.js).
- **Performance & Bundle:** `SearchWrapper` lazy-loads `public/search-index.json` (`48 KB`) on open (`⌘K`/`Ctrl+K`); `RelatedPosts`, `RenderMdx`, and `MdxContent` run as Server Components (`1.4 MB` total static chunks / `~297 KB` gzipped vs `6.8 MB` before); `velite.config.js` injects `<SubscriptionComponent />` and `<AdSlot />` at build time (`0` CLS); `146` images optimized with `sharp`.
- **SEO, Schemas & AEO:** Deduplicated slugs (`157` published posts), filtered `isPublished !== false` everywhere, normalized tags/authors/descriptions, stripped conflicting inline article JSON-LD, added visible `#article-summary` TL;DR (`speakable`), native [src/app/sitemap.js](src/app/sitemap.js) + [src/app/robots.js](src/app/robots.js), and [scripts/generate-rss.mjs](scripts/generate-rss.mjs).
- **Accessibility, Security & Vercel:** Added Tailwind semantic tokens in `globals.css` & `tailwind.config.js`, fixed `SearchModal` (`onClose`) and `useThemeSwitch` (`prefers-color-scheme`), fixed tablet nav (`< lg`), moved Skip-to-Content to top of `<body>` + `<main id="main-content">`, tightened CSP (no `'unsafe-eval'`) + security headers in [next.config.js](next.config.js), added [vercel.json](vercel.json), ESLint v9 flat config ([eslint.config.mjs](eslint.config.mjs)), and [CI workflow](.github/workflows/ci.yml).

## Commands
```bash
npm run dev     # Velite watch + Next.js dev
npm run lint    # ESLint v9 check (0 errors)
npm run build   # Velite + Next.js production build + RSS/Atom
```

## Revamp (Dec 2026, master — Phases 1–4)
- Cobalt Volt design system (`#2438FF` + `#D8FF3E`, Newsreader + Archivo, light default with dark/light toggle).
- Homepage rebuilt as slots: LeadStory (newest/featured signature essay) + FrameworkPanel + Latest Essays + Start Here + pillars + newsletter panel. No subscriber count anywhere on the site.
- Article pages: AuthorBox, ShareButtons, Prev/Next, FAQ slot, visible "In short" answer block, real H2/H3/H4 TOC levels, drafts hidden via `getPublishedBlogs`.
- SEO/AEO: rewritten titles/descriptions + 40–60-word `inShort` per post, `public/llms.txt` + `llms-full.txt` (generated in prebuild by `scripts/generate-llms.mjs`), slim `public/search-index.json`.
- Security & hygiene: CSP + rate limiting, GA4 un-gated, dead code deleted, slug/canonical audit (canonicals unchanged).
