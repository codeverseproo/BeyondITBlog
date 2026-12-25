# BeyondIT Ad System — Quick Reference

**Branch:** `working-adx` | **Central Config:** [`src/config/ads.config.js`](src/config/ads.config.js)

## Single-File Control (`src/config/ads.config.js`)
Edit `adsConfig` in one place to change:
- `enabled` — master site-wide kill-switch
- `networkCode` / `publisherId` / `slots.*` — GAM ad unit paths, responsive sizes, reserved heights
- `cmp` — Google Funding Choices / TCF v2.2 script URL & wait timeout
- `gpt` — SRA, `collapseEmptyDivs`, `disableInitialLoad`, native `enableLazyLoad`
- `refresh` — progressive cooldown (`[60, 60, 90]`, floor `>= 60s`), `requireVisibleTab`, `requireInViewport`, `requireRecentActivitySeconds`
- `inArticleInjection` — build-time MDX AST injection (`minParagraphs`, `paragraphInterval`, `maxSlotsPerArticle`, `injectNewsletterAfterParagraph`)

## Architecture
- `src/components/ads/GoogleAdProvider.jsx` — loads optional CMP + GPT once in `layout.js`
- `src/utils/gptQueue.js` — batches initial slots into a single SRA `refresh()` and gates auto-refresh on tab visibility + `IntersectionObserver` (`>= 50%`)
- `src/components/ads/HeaderAd.jsx`, `SidebarAd.jsx`, `InArticleAd.jsx` — responsive slots with `sizeMapping()` and reserved heights (`0` CLS)
- `src/components/ads/FirstPartyData.jsx` — sets page contextual/IAB targeting and runs the gated refresh scheduler
- `public/ads.txt` — authorized digital sellers
