# BeyondIT Ad Parameters - Excel-Compatible Summary

This document provides data in markdown table format suitable for conversion to Excel/CSV.

---

## Sheet 1: Targeting Parameters

| Key | Type | Source | Example Values | Component |
|-----|------|--------|----------------|-----------|
| category | string | tags[0] | AI, Frontend, DevOps, Security | FirstPartyData |
| tags | array | tags | [AI, agents, llm] | FirstPartyData |
| content_id | string | slug | my-blog-post-slug | FirstPartyData |
| iab_category | string | mapping | 684, 484, 560, 582, 599 | FirstPartyData |
| section | string | URL | home, blog | FirstPartyData, GoogleAdProvider |
| os | string | User-Agent | mac, windows, ios, android, unknown | GoogleAdProvider |
| hour_bucket | string | hour | business_hours, evening, night, morning | GoogleAdProvider |
| day_type | string | day | weekday, weekend | GoogleAdProvider |
| engagement | string | page_views | low, medium, high | GoogleAdProvider |
| session_depth | string | page_views | 1, 2, 3, 4, 5+ | GoogleAdProvider |
| reader_tier | string | time | standard, engaged | FirstPartyData |
| scroll_depth | string | scroll | 50, 100 | FirstPartyData |
| time_on_page | string | timer | 30s, 60s, 120s | FirstPartyData |

---

## Sheet 2: Ad Unit Specifications

| Name | Path | Desktop Sizes | Mobile Sizes | Lazy Load | Location |
|------|------|---------------|--------------|-----------|----------|
| Header | /22883051288/ca-pub-1469539638475845-tag/Header | 970x250, 970x90, 728x90 | 320x100, 320x50 | Yes | layout.js, page.js |
| In-Article | /22883051288/ca-pub-1469539638475845-tag/In-Article | 300x250, 336x280, fluid | 300x250, fluid | Yes | AdInjector |
| Sidebar | /22883051288/ca-pub-1469539638475845-tag/Sidebar | 300x600, 300x250, 160x600 | Same | Yes | page.js |

---

## Sheet 3: GA4 Events

| Event Name | Category | Label | Value | Trigger |
|------------|----------|-------|-------|---------|
| ad_viewable | ads | ad_unit_path | 1 | 50% visible for 1s |
| ad_rendered | ads | ad_unit_path | 1 | Ad renders |
| ad_empty | ads | ad_unit_path | 0 | No fill |

---

## Sheet 4: Component State Variables

| Component | Variable | Type | Initial | Purpose |
|-----------|----------|------|---------|---------|
| HeaderAd | mounted | boolean | false | Hydration guard |
| HeaderAd | isMobile | boolean | null | Viewport check |
| HeaderAd | isVisible | boolean | false | Lazy load trigger |
| HeaderAd | adBlockerDetected | boolean | false | Fallback trigger |
| HeaderAd | uniqueId | string | random | Slot uniqueness |
| InArticleAd | isMobile | boolean | null | Viewport check |
| InArticleAd | isVisible | boolean | false | Lazy load trigger |
| InArticleAd | adBlockerDetected | boolean | false | Fallback trigger |
| InArticleAd | uniqueId | string | random | Slot uniqueness |
| SidebarAd | mounted | boolean | false | Hydration guard |
| SidebarAd | isVisible | boolean | false | Lazy load trigger |
| SidebarAd | adBlockerDetected | boolean | false | Fallback trigger |
| SidebarAd | uniqueId | string | random | Slot uniqueness |
| AdInjector | adTargets | array | [] | Portal targets |
| AdInjector | injected | boolean | false | Duplicate guard |
| FirstPartyData | scrollFired | object | {half:false,full:false} | Scroll debounce |
| FirstPartyData | timeFired | object | {t30:false,t60:false,t120:false} | Time debounce |
| FirstPartyData | targetingApplied | boolean | false | Duplicate guard |

---

## Sheet 5: Timing Parameters

| Parameter | Value | Unit | Description |
|-----------|-------|------|-------------|
| Initial targeting delay | 500 | ms | First targeting application |
| Ad injection delay | 150 | ms | After content detected |
| Observer fallback | 1500 | ms | MutationObserver timeout |
| First refresh | 60000 | ms | Time-based refresh #1 (60s total) |
| Second refresh | 60000 | ms | Time-based refresh #2 (120s total) |
| Subsequent refreshes | 90000 | ms | Recurring refresh every 90s thereafter |
| Lazy load rootMargin Header | 50 | px | Load when 50px from viewport |
| Lazy load rootMargin Article | 100 | px | Load when 100px from viewport |
| Lazy load rootMargin Sidebar | 200 | px | Load when 200px from viewport |

---

## Sheet 6: IAB Category Mapping

| Tag Pattern | IAB Code | Category Name |
|-------------|----------|---------------|
| ai, agents, llm, ml | 684 | Artificial Intelligence |
| frontend, react, next.js | 484 | Frontend Development |
| backend, api, database | 483 | Backend Development |
| devops, ci/cd, kubernetes | 560 | DevOps |
| security, auth, encryption | 582 | Information Security |
| *default* | 599 | Technology (General) |

---

## Sheet 7: Slot ID Patterns

| Component | Viewport | Pattern | Example |
|-----------|----------|---------|---------|
| HeaderAd | desktop | div-gpt-ad-header-d-{uniqueId} | div-gpt-ad-header-d-abc123 |
| HeaderAd | mobile | div-gpt-ad-header-m-{uniqueId} | div-gpt-ad-header-m-xyz789 |
| InArticleAd | desktop | div-gpt-ad-article-d-{index}-{uniqueId} | div-gpt-ad-article-d-100-a1b2c3 |
| InArticleAd | mobile | div-gpt-ad-article-m-{index}-{uniqueId} | div-gpt-ad-article-m-101-d4e5f6 |
| SidebarAd | all | div-gpt-ad-sidebar-{uniqueId} | div-gpt-ad-sidebar-gh7ij8 |

---

## Sheet 8: Console Log Patterns

| Pattern | Level | Component |
|---------|-------|-----------|
| [GoogleAdProvider] GPT initialized successfully | info | GoogleAdProvider |
| [GoogleAdProvider] Already initialized, skipping | info | GoogleAdProvider |
| [GoogleAdProvider] Initialization error | error | GoogleAdProvider |
| [FirstPartyData] Targeting applied | info | FirstPartyData |
| [FirstPartyData] Ads refreshed: {trigger} | info | FirstPartyData |
| [HeaderAd] Ad loaded: {slotId} | info | HeaderAd |
| [InArticleAd] Ad loaded: {slotId} | info | InArticleAd |
| [SidebarAd] Ad loaded: {slotId} | info | SidebarAd |
| [AdInjector] Injected {n} ads | info | AdInjector |
| [AdInjector] Not enough paragraphs | warn | AdInjector |
| [GPT] Viewable: {adUnitPath} | info | GPT |
| [GPT] Loaded: {adUnitPath} | info | GPT |

---

## Sheet 9: GPT Event Listeners

| Event | Purpose | File |
|-------|---------|------|
| impressionViewable | Viewability tracking | GoogleAdProvider + all ads |
| slotRenderEnded | Fill tracking | GoogleAdProvider |
| slotOnload | Debug logging | GoogleAdProvider |

---

## Sheet 10: Window Global Variables

| Variable | Type | Set By | Purpose |
|----------|------|--------|---------|
| googletag | object | GPT script | GPT API |
| __GPT_INITIALIZED__ | boolean | GoogleAdProvider | Init guard |
| __tcfapi | function | CMP | Consent API |
| __tcfConsentReady | boolean | CMP callback | Consent signal |
| gtag | function | GTM/GA | Analytics |

---

**Export Instructions:**
1. Copy each sheet table separately
2. Paste into Excel/Google Sheets
3. Text to Columns (comma or pipe delimited)
4. Or use: File > Import > CSV with delimiter detection

**Generated:** Sun 2026-05-31 05:26 UTC
