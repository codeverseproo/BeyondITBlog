# BeyondIT Ad System - Complete Parameters Report
**Generated:** Sun 2026-05-31 05:26 UTC  
**Branch:** `working-adx`  
**Report Type:** Technical Reference

---

## 📑 TABLE OF CONTENTS

1. [GAM Configuration Parameters](#1-gam-configuration-parameters)
2. [First-Party Targeting Parameters](#2-first-party-targeting-parameters)
3. [Device & Environment Parameters](#3-device--environment-parameters)
4. [Engagement Tracking Parameters](#4-engagement-tracking-parameters)
5. [GPT Initialization Parameters](#5-gpt-initialization-parameters)
6. [Ad Component Parameters](#6-ad-component-parameters)
7. [Event Tracking Parameters](#7-event-tracking-parameters)
8. [Consent Management Parameters](#8-consent-management-parameters)
9. [Analytics Integration Parameters](#9-analytics-integration-parameters)
10. [Performance & Timing Parameters](#10-performance--timing-parameters)
11. [Ad Unit Specifications](#11-ad-unit-specifications)
12. [Parameter Summary Tables](#12-parameter-summary-tables)

---

## 1. GAM Configuration Parameters

### Publisher Information
| Parameter | Value | Source File |
|-----------|-------|-------------|
| `publisher_id` | `pub-1469539638475845` | Google Ad Manager |
| `account_type` | DIRECT | ads.txt |
| `certification_id` | `f08c47fec0942fa0` | Google Ads.txt standard |
| `network_code` | `22883051288` | GAM ad unit paths |

### Ad Unit Inventory
| Ad Unit Name | Path | Purpose | Sizes |
|--------------|------|---------|-------|
| Header (Desktop) | `/22883051288/ca-pub-1469539638475845-tag/Header` | Top banner | 970x250, 970x90, 728x90 |
| Header (Mobile) | `/22883051288/ca-pub-1469539638475845-tag/HeaderSmall` | Top banner mobile | 320x100, 320x50 |
| In-Article (Desktop) | `/22883051288/ca-pub-1469539638475845-tag/In-Article` | Content inline | 300x250, 336x280, fluid |
| In-Article (Mobile) | `/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile` | Content inline mobile | 300x250, fluid |
| Sidebar | `/22883051288/ca-pub-1469539638475845-tag/Sidebar` | Sidebar sticky | 300x600, 300x250, 160x600 |

### Resellers (ads.txt)
| Entity | Publisher ID | Type | Certification |
|--------|--------------|------|---------------|
| google.com | pub-4718783897205492 | RESELLER | f08c47fec0942fa0 |
| babelmedia.global | 3090 | DIRECT | - |

---

## 2. First-Party Targeting Parameters

### Content Context Parameters (from Blog Metadata)
| Parameter Key | Value Type | Source | Example | Applied In |
|---------------|------------|--------|---------|------------|
| `category` | string | tags[0] | "AI" | FirstPartyData.jsx |
| `tags` | array (max 5) | tags Array | ["AI", "agents", "llm"] | FirstPartyData.jsx |
| `content_id` | string | slug | "my-blog-post-slug" | FirstPartyData.jsx |
| `iab_category` | string (taxonomy) | tag mapping | "684" | FirstPartyData.jsx |
| `section` | string | URL path | "blog" / "home" | FirstPartyData.jsx |

### IAB Category Mapping
| Blog Tag | IAB Code | IAB Category Name |
|----------|----------|-------------------|
| AI, agents, llm, ml | 684 | Artificial Intelligence |
| frontend, react, next.js | 484 | Frontend Development |
| backend, api, database | 483 | Backend Development |
| devops, ci/cd, kubernetes | 560 | DevOps |
| security, auth, encryption | 582 | Information Security |
| default | 599 | Technology (General) |

### Content Engagement Parameters
| Parameter Key | Value Type | Trigger | Values |
|---------------|------------|---------|--------|
| `scroll_depth` | string | Scroll events | "50" / "100" |
| `time_on_page` | string | Time intervals | "30s" / "60s" / "120s" |
| `reader_tier` | string | Engagement level | "standard" / "engaged" |

---

## 3. Device & Environment Parameters

### Operating System Detection
| Parameter Key | Detection Logic | Possible Values |
|---------------|-----------------|-----------------|
| `os` | User-Agent string parsing | "mac", "windows", "ios", "android", "unknown" |

### Detection Rules
```javascript
ua.indexOf('mac') !== -1        → "mac"
ua.indexOf('win') !== -1        → "windows"
ua.indexOf('iphone') !== -1     → "ios"
ua.indexOf('ipad') !== -1       → "ios"
ua.indexOf('android') !== -1    → "android"
default                         → "unknown"
```

### Time-Based Parameters
| Parameter Key | Calculation | Possible Values |
|---------------|-------------|-----------------|
| `hour_bucket` | Hour 0-23 | "business_hours" (9-18), "evening" (18-22), "night" (22-6), "morning" (6-9) |
| `day_type` | Day 0-6 | "weekday" (Mon-Fri), "weekend" (Sat-Sun) |

### Hour Bucket Logic
```javascript
hour >= 9 && hour < 18      → "business_hours"
hour >= 18 && hour < 22     → "evening"
hour >= 22 || hour < 6      → "night"
default                     → "morning"
```

---

## 4. Engagement Tracking Parameters

### Session Depth Tracking
| Parameter Key | Source | Value Calculation | Storage |
|---------------|--------|-------------------|---------|
| `engagement` | sessionStorage | page_views >= 5 ? "high" : page_views >= 3 ? "medium" : "low" | sessionStorage |
| `session_depth` | sessionStorage | String(page_views) | sessionStorage |

### Session Storage Schema
```javascript
{
  "page_views": "5"  // Incremented on each page load
}
```

### Scroll Depth Tracking
| Depth % | Fired | Parameter Set | Action |
|---------|-------|---------------|--------|
| 50% | Once per page | `scroll_depth` = "50" | setTargeting + refresh |
| 90% | Once per page | `scroll_depth` = "100" | setTargeting + refresh |

### Time-On-Page Tracking
| Time | Timer | Parameter Set | Reader Tier | Action |
|------|-------|---------------|-------------|--------|
| 30s | setTimeout(30000) | `time_on_page` = "30s" | - | setTargeting + refresh |
| 60s | setTimeout(60000) | `time_on_page` = "60s" | - | setTargeting + refresh |
| 120s | setTimeout(120000) | `time_on_page` = "120s" | "engaged" | setTargeting + refresh |

### Refresh Trigger Summary
| Trigger | Debounced | Effect |
|---------|-----------|--------|
| Initial load (500ms delay) | No | First targeting application |
| Scroll 50% | Yes (once) | Update targeting + refresh |
| Scroll 90% | Yes (once) | Update targeting + refresh |
| 30s timer | Yes (once) | Update targeting + refresh |
| 60s timer | Yes (once) | Update targeting + refresh |
| 120s timer | Yes (once) | Update targeting + tier upgrade + refresh |

---

## 5. GPT Initialization Parameters

### Core GPT Settings
| Setting | Value | File | Method |
|---------|-------|------|--------|
| `disableInitialLoad` | true | GoogleAdProvider.jsx | `pubads().disableInitialLoad()` |
| `collapseEmptyDivs` | true | GoogleAdProvider.jsx | `pubads().collapseEmptyDivs(true)` |
| `enableSingleRequest` | NOT CALLED | - | N/A (refresh mode) |

### GPT Event Listeners
| Event | Handler | Purpose |
|-------|---------|---------|
| `impressionViewable` | Log + GA4 event | Track ad viewability |
| `slotRenderEnded` | GA4 event (render/empty) | Track fill rate |
| `slotOnload` | Console log | Debug ad loading |

### Initialization Guard
| Parameter | Type | Purpose |
|-----------|------|---------|
| `__GPT_INITIALIZED__` | boolean (window global) | Prevents duplicate GPT initialization |

---

## 6. Ad Component Parameters

### HeaderAd.jsx
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| (none) | - | - | Self-contained component |

### Internal State Parameters
| State | Type | Initial | Description |
|-------|------|---------|-------------|
| `mounted` | boolean | false | Component mounted status |
| `isMobile` | boolean | null | Viewport breakpoint |
| `isVisible` | boolean | false | IntersectionObserver triggered |
| `adBlockerDetected` | boolean | false | Ad blocker check result |
| `uniqueId` | string | random | Unique slot ID suffix |

### Derived Parameters
| Parameter | Desktop | Mobile |
|-----------|---------|--------|
| slotId | `div-gpt-ad-header-d-{uniqueId}` | `div-gpt-ad-header-m-{uniqueId}` |
| adUnitPath | `/.../Header` | `/.../HeaderSmall` |
| sizes | [970,250], [970,90], [728,90] | [320,100], [320,50] |
| minWidth | "728px" | "320px" |
| minHeight | "90px" | "50px" |

### InArticleAd.jsx
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `index` | number | 0 | Ad index for unique ID generation |
| `className` | string | "" | Additional CSS classes |

### Internal State Parameters
| State | Type | Initial | Description |
|-------|------|---------|-------------|
| `isMobile` | boolean | null | Viewport breakpoint |
| `isVisible` | boolean | false | IntersectionObserver triggered |
| `adBlockerDetected` | boolean | false | Ad blocker check result |
| `uniqueId` | string | random | Unique slot ID suffix |

### Derived Parameters
| Parameter | Desktop | Mobile |
|-----------|---------|--------|
| slotId | `div-gpt-ad-article-d-{index}-{uniqueId}` | `div-gpt-ad-article-m-{index}-{uniqueId}` |
| adUnitPath | `/.../In-Article` | `/.../In-ArticleMobile` |
| sizes | [300,250], 'fluid', [336,280] | 'fluid', [300,250] |
| minWidth | "300px" | "300px" |
| minHeight | "250px" | "250px" |

### SidebarAd.jsx
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| (none) | - | - | Self-contained component |

### Internal State Parameters
| State | Type | Initial | Description |
|-------|------|---------|-------------|
| `mounted` | boolean | false | Component mounted status |
| `isVisible` | boolean | false | IntersectionObserver triggered |
| `adBlockerDetected` | boolean | false | Ad blocker check result |
| `uniqueId` | string | random | Unique slot ID suffix |

### Derived Parameters
| Parameter | Value |
|-----------|-------|
| slotId | `div-gpt-ad-sidebar-{uniqueId}` |
| adUnitPath | `/22883051288/ca-pub-1469539638475845-tag/Sidebar` |
| sizes | [300,600], [300,250], [160,600] |
| minWidth | "300px" |
| minHeight | "250px" |

### AdInjector.jsx
| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | ReactNode | required | MDX content to inject ads into |

### Internal Refs/State
| Ref/State | Type | Purpose |
|-----------|------|---------|
| `contentRef` | RefObject | Reference to content container |
| `adTargets` | State (array) | DOM elements for portals |
| `injectedRef` | RefObject | Flag to prevent duplicate injection |
| `observerRef` | RefObject | MutationObserver instance |
| `containersRef` | RefObject | Track created containers for cleanup |

### Injection Logic Parameters
| Parameter | Value |
|-----------|-------|
| paragraph_interval | 6 (inject every 6th paragraph) |
| max_ads | 2 (maximum injected ads per article) |
| min_paragraphs | 6 (minimum required to inject) |
| observer_fallback_ms | 1500 (fallback timer) |
| injection_delay_ms | 150 (delay after content detected) |

---

## 7. Event Tracking Parameters

### GA4 Event Schema

#### ad_viewable
```javascript
{
  event: "ad_viewable",
  event_category: "ads",
  event_label: "/22883051288/ca-pub-1469539638475845-tag/Header"
}
```

#### ad_rendered
```javascript
{
  event: "ad_rendered",
  event_category: "ads",
  event_label: "/22883051288/ca-pub-1469539638475845-tag/In-Article",
  value: 1
}
```

#### ad_empty
```javascript
{
  event: "ad_empty",
  event_category: "ads",
  event_label: "/22883051288/ca-pub-1469539638475845-tag/Sidebar",
  value: 0
}
```

### Console Log Events
| Component | Log Pattern | Level |
|-----------|-------------|-------|
| GoogleAdProvider | `[GoogleAdProvider] GPT initialized successfully` | info |
| GoogleAdProvider | `[GoogleAdProvider] Already initialized, skipping` | info |
| GoogleAdProvider | `[GoogleAdProvider] Initialization error: {error}` | error |
| FirstPartyData | `[FirstPartyData] Targeting applied: {obj}` | info |
| FirstPartyData | `[FirstPartyData] Ads refreshed: {trigger}` | info |
| HeaderAd | `[HeaderAd] Ad loaded: {slotId}` | info |
| InArticleAd | `[InArticleAd] Ad loaded: {slotId}` | info |
| SidebarAd | `[SidebarAd] Ad loaded: {slotId}` | info |
| AdInjector | `[AdInjector] Injected {n} ads` | info |
| AdInjector | `[AdInjector] Not enough paragraphs for ad injection` | warn |
| GPT | `[GPT] Viewable: {adUnitPath}` | info |
| GPT | `[GPT] Loaded: {adUnitPath}` | info |

---

## 8. Consent Management Parameters

### TCF 2.0 Integration
| Parameter | Type | Description |
|-----------|------|-------------|
| `__tcfapi` | function | IAB TCF consent API |
| `__tcfConsentReady` | boolean (window global) | Consent signal received |
| `eventStatus` | string | "tcloaded" or "useractioncomplete" |

### Consent Flow
```
1. Page loads → GPT initializes with disableInitialLoad
2. TCF API ready → addEventListener for consent
3. Consent received → __tcfConsentReady = true
4. Refresh triggered → googletag.pubads().refresh()
```

### Consent Event Sequence
| Event | Status | Action |
|-------|--------|--------|
| `tcloaded` | Consent loaded from storage | Refresh ads |
| `useractioncomplete` | User made choice | Refresh ads |
| Other | Pending/invalid | Wait |

---

## 9. Analytics Integration Parameters

### Partytown Configuration
| Parameter | Value | Purpose |
|-----------|-------|---------|
| `forward` | `["dataLayer.push", "gtag"]` | Forward to main thread |
| `resolveUrl` | Custom function | Rewrite analytics URLs |

### Forwarded Functions
| Function | Source | Destination |
|----------|--------|-------------|
| `dataLayer.push` | Web Worker | Main Thread |
| `gtag` | Web Worker | Main Thread |

### Analytics Domains
| Domain | Type | Purpose |
|--------|------|---------|
| `www.googletagmanager.com` | script | GTM loading |
| `www.google-analytics.com` | script/connect | GA4 tracking |
| `analytics.google.com` | connect | Analytics dashboard |

---

## 10. Performance & Timing Parameters

### Lazy Loading Configuration
| Component | rootMargin | threshold | Description |
|-----------|------------|-----------|-------------|
| HeaderAd | "50px" | 0 | Load when 50px from viewport |
| InArticleAd | "100px" | 0 | Load when 100px from viewport |
| SidebarAd | "200px" | 0 | Load when 200px from viewport |

### Timing Parameters
| Parameter | Value | Description |
|-----------|-------|-------------|
| Initial targeting delay | 500ms | Delay before first targeting application |
| Ad injection delay | 150ms | Delay after content detected before injection |
| Observer fallback | 1500ms | Timeout for MutationObserver fallback |
| Refresh debounce | 0ms (once flags) | Events fire once via boolean flags |

### Performance Budget Targets
| Metric | Target | Current Strategy |
|--------|--------|------------------|
| LCP (Largest Contentful Paint) | < 2.5s | Lazy loading ads |
| CLS (Cumulative Layout Shift) | < 0.1 | Fixed min-heights on containers |
| FID (First Input Delay) | < 100ms | Partytown for analytics |
| TTFB (Time to First Byte) | N/A | Static generation |

---

## 11. Ad Unit Specifications

### Header Ad (Desktop)
```javascript
{
  adUnitPath: "/22883051288/ca-pub-1469539638475845-tag/Header",
  sizes: [
    [970, 250],  // Billboard
    [970, 90],   // Leaderboard
    [728, 90]    // Leaderboard
  ],
  targeting: { os, hour_bucket, day_type, engagement, ... },
  responsive: true,
  lazyLoad: true,
  minHeight: "90px"
}
```

### Header Ad (Mobile)
```javascript
{
  adUnitPath: "/22883051288/ca-pub-1469539638475845-tag/HeaderSmall",
  sizes: [
    [320, 100],  // Mobile banner
    [320, 50]    // Mobile banner small
  ],
  targeting: { os, hour_bucket, day_type, ... },
  responsive: true,
  lazyLoad: true,
  minHeight: "50px"
}
```

### In-Article Ad (Desktop)
```javascript
{
  adUnitPath: "/22883051288/ca-pub-1469539638475845-tag/In-Article",
  sizes: [
    [300, 250],   // Medium rectangle
    "fluid",      // Nativo-style
    [336, 280]    // Large rectangle
  ],
  targeting: { category, tags, content_id, iab_category, scroll_depth, ... },
  responsive: true,
  lazyLoad: true,
  minHeight: "250px"
}
```

### In-Article Ad (Mobile)
```javascript
{
  adUnitPath: "/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile",
  sizes: [
    "fluid",      // Nativo-style (preferred on mobile)
    [300, 250]    // Medium rectangle
  ],
  targeting: { category, tags, content_id, ... },
  responsive: true,
  lazyLoad: true,
  minHeight: "250px"
}
```

### Sidebar Ad
```javascript
{
  adUnitPath: "/22883051288/ca-pub-1469539638475845-tag/Sidebar",
  sizes: [
    [300, 600],   // Half-page
    [300, 250],   // Medium rectangle
    [160, 600]    // Wide skyscraper
  ],
  targeting: { category, tags, section, ... },
  responsive: false,
  lazyLoad: true,
  minHeight: "250px"
}
```

---

## 12. Parameter Summary Tables

### All Targeting Keys (Alphabetical)
| Key | Type | Source | Values | File |
|-----|------|--------|--------|------|
| `category` | string | tags[0] | "AI", "Frontend", ... | FirstPartyData.jsx |
| `content_id` | string | slug | URL slug | FirstPartyData.jsx |
| `day_type` | string | Date | "weekday", "weekend" | GoogleAdProvider.jsx |
| `engagement` | string | sessionStorage | "low", "medium", "high" | GoogleAdProvider.jsx |
| `hour_bucket` | string | Hour | "business_hours", "evening", "night", "morning" | GoogleAdProvider.jsx |
| `iab_category` | string | Tag mapping | "684", "484", ... | FirstPartyData.jsx |
| `os` | string | User-Agent | "mac", "windows", "ios", "android", "unknown" | GoogleAdProvider.jsx |
| `reader_tier` | string | Time/Engagement | "standard", "engaged" | FirstPartyData.jsx |
| `scroll_depth` | string | Scroll event | "50", "100" | FirstPartyData.jsx |
| `section` | string | URL path | "home", "blog" | FirstPartyData.jsx + GoogleAdProvider.jsx |
| `session_depth` | string | sessionStorage | "1", "2", "3", "4", "5+" | GoogleAdProvider.jsx |
| `tags` | array | tags Array | Max 5 tags | FirstPartyData.jsx |
| `time_on_page` | string | Timer | "30s", "60s", "120s" | FirstPartyData.jsx |

### All State Variables (By Component)

#### HeaderAd.jsx
| Variable | Type | Purpose |
|----------|------|---------|
| `mounted` | boolean | Hydration guard |
| `isMobile` | boolean | Viewport breakpoint |
| `isVisible` | boolean | Lazy load trigger |
| `adBlockerDetected` | boolean | Fallback UI trigger |
| `uniqueId` | string | Slot ID uniqueness |
| `adRef` | RefObject | DOM reference |
| `containerRef` | RefObject | Lazy load observer target |

#### InArticleAd.jsx
| Variable | Type | Purpose |
|----------|------|---------|
| `isMobile` | boolean | Viewport breakpoint |
| `isVisible` | boolean | Lazy load trigger |
| `adBlockerDetected` | boolean | Fallback UI trigger |
| `uniqueId` | string | Slot ID uniqueness |
| `adRef` | RefObject | DOM reference |
| `containerRef` | RefObject | Lazy load observer target |

#### SidebarAd.jsx
| Variable | Type | Purpose |
|----------|------|---------|
| `mounted` | boolean | Hydration guard |
| `isVisible` | boolean | Lazy load trigger |
| `adBlockerDetected` | boolean | Fallback UI trigger |
| `uniqueId` | string | Slot ID uniqueness |
| `adRef` | RefObject | DOM reference |
| `containerRef` | RefObject | Lazy load observer target |

#### AdInjector.jsx
| Variable | Type | Purpose |
|----------|------|---------|
| `contentRef` | RefObject | Content container ref |
| `adTargets` | State | Portal container elements |
| `injectedRef` | RefObject | Injection flag |
| `observerRef` | RefObject | MutationObserver instance |
| `containersRef` | RefObject | Cleanup tracking |

#### FirstPartyData.jsx
| Variable | Type | Purpose |
|----------|------|---------|
| `scrollFired` | RefObject | {half: bool, full: bool} |
| `timeFired` | RefObject | {t30: bool, t60: bool, t120: bool} |
| `targetingApplied` | RefObject | Avoid duplicate targeting |

#### GoogleAdProvider.jsx (Window Globals)
| Variable | Type | Purpose |
|----------|------|---------|
| `googletag` | object | GPT API |
| `__GPT_INITIALIZED__` | boolean | Init guard |
| `__tcfapi` | function | Consent API |
| `__tcfConsentReady` | boolean | Consent signal |

### All Event Listeners

#### GPT PubAds Events
| Event | Handler | File |
|-------|---------|------|
| `impressionViewable` | GA4 + console log | GoogleAdProvider.jsx + all Ad components |
| `slotRenderEnded` | GA4 (render/empty) | GoogleAdProvider.jsx |
| `slotOnload` | Console log | GoogleAdProvider.jsx |

#### DOM Events
| Event | Handler | File |
|-------|---------|------|
| `scroll` (passive) | Scroll depth tracking | FirstPartyData.jsx |
| `resize` (media query) | Mobile/desktop switch | HeaderAd.jsx, InArticleAd.jsx |

#### Observer Events
| Observer | Trigger | Handler | File |
|----------|---------|---------|------|
| IntersectionObserver | Element visibility | loadAd | HeaderAd, InArticleAd, SidebarAd |
| MutationObserver | DOM changes | injectAds | AdInjector.jsx |

---

## Appendix A: URL Resolution (Partytown)

```javascript
// Resolves analytics URLs for Web Worker
resolveUrl: function (url) {
  const host = url.hostname;
  if (
    host === "www.googletagmanager.com" ||
    host === "www.google-analytics.com" ||
    host === "analytics.google.com"
  ) {
    const proxyUrl = new URL("https://cdn.builder.io/api/v1/proxy-api");
    proxyUrl.searchParams.append("url", url.href);
    return proxyUrl;
  }
  return url;
}
```

---

## Appendix B: Ad Blocker Detection

```javascript
const checkAdBlocker = async () => {
  try {
    await fetch(
      "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js",
      { method: "HEAD", mode: "no-cors" }
    );
    return false;  // Ad blocker NOT detected
  } catch (e) {
    return true;   // Ad blocker detected
  }
};
```

**Fallback UI:**
```jsx
<div className="text-xs text-gray-500 dark:text-gray-400 
                bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded">
  Support our content
</div>
```

---

## Appendix C: Slot ID Patterns

| Component | Pattern | Example |
|-----------|---------|---------|
| Header (Desktop) | `div-gpt-ad-header-d-{uniqueId}` | `div-gpt-ad-header-d-abc123` |
| Header (Mobile) | `div-gpt-ad-header-m-{uniqueId}` | `div-gpt-ad-header-m-xyz789` |
| In-Article (Desktop) | `div-gpt-ad-article-d-{index}-{uniqueId}` | `div-gpt-ad-article-d-100-a1b2c3` |
| In-Article (Mobile) | `div-gpt-ad-article-m-{index}-{uniqueId}` | `div-gpt-ad-article-m-101-d4e5f6` |
| Sidebar | `div-gpt-ad-sidebar-{uniqueId}` | `div-gpt-ad-sidebar-gh7ij8` |

---

## Appendix D: Cleanup Patterns

### Ad Slot Cleanup
```javascript
return () => {
  if (window.googletag && adSlot) {
    window.googletag.cmd.push(() => {
      window.googletag.destroySlots([adSlot]);
    });
  }
};
```

### Event Listener Cleanup
```javascript
return () => {
  if (listenerRef.current) {
    window.googletag.pubads()
      .removeEventListener('slotRenderEnded', listenerRef.current);
  }
};
```

### AdInjector Cleanup
```javascript
return () => {
  adTargets.forEach((target) => {
    if (target.parentNode) {
      target.parentNode.removeChild(target);
    }
  });
};
```

---

**Report Complete** ✅

**Files Referenced:**
- `src/components/ads/GoogleAdProvider.jsx`
- `src/components/ads/FirstPartyData.jsx`
- `src/components/ads/HeaderAd.jsx`
- `src/components/ads/InArticleAd.jsx`
- `src/components/ads/SidebarAd.jsx`
- `src/components/Blog/AdInjector.jsx`
- `src/app/layout.js`
- `public/ads.txt`