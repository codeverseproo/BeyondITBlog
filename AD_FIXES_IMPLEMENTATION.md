# BeyondIT Ad Fixes - Implementation Guide
**Branch:** `working-adx`  
**Based on Analysis:** AD_IMPLEMENTATION_ANALYSIS.md

---

## 🔴 P0 CRITICAL FIXES

### Fix 1: Update ads.txt (1 minute)

**File:** `public/ads.txt`

**Current:**
```
google.com, pub-7639947557992763, DIRECT, f08c47fec0942fa0
google.com, pub-1469539638475845, DIRECT, f08c47fec0942fa0
```

**Problem:** The active publisher ID format mismatch. GAM uses `ca-pub-` prefix in ad units but ads.txt uses `pub-`.

**Fix:**
```
# Active publisher (Ezoic/AdX)
google.com, pub-1469539638475845, DIRECT, f08c47fec0942fa0

# Legacy (Ad.Plus - commented out in code)
#google.com, pub-7639947557992763, DIRECT, f08c47fec0942fa0

# Resellers
google.com, pub-4718783897205492, RESELLER, f08c47fec0942fa0
babelmedia.global,3090,DIRECT
```

---

### Fix 2: Restore First-Party Targeting (10 minutes)

**File:** `src/components/ads/FirstPartyData.jsx`

**Current (lines 16-25):**
```javascript
const refreshAds = () => {
  window.googletag.cmd.push(() => {
    const pubads = window.googletag.pubads();
    // First-party data targeting has been removed to preserve privacy
    const slots = pubads.getSlots();
    if (slots.length > 0) {
      pubads.refresh(slots);
    }
  });
};
```

**Replace With:**
```javascript
const refreshAds = (isInitial = false) => {
  window.googletag.cmd.push(() => {
    const pubads = window.googletag.pubads();
    
    // Set first-party targeting (privacy-compliant contextual data)
    if (tags && tags.length > 0) {
      pubads.clearTargeting('category');
      pubads.setTargeting('category', tags[0]);
      
      pubads.clearTargeting('tags');
      pubads.setTargeting('tags', tags.slice(0, 5));
    }
    
    if (slug) {
      pubads.clearTargeting('content_id');
      pubads.setTargeting('content_id', slug);
    }
    
    if (iabCategory) {
      pubads.clearTargeting('iab_category');
      pubads.setTargeting('iab_category', iabCategory);
    }
    
    // Page section
    const section = slug === 'home' ? 'home' : 'blog';
    pubads.clearTargeting('section');
    pubads.setTargeting('section', section);

    const slots = pubads.getSlots();
    if (slots.length > 0) {
      pubads.refresh(slots);
    }
  });
};

// Call on mount for initial targeting
useEffect(() => {
  refreshAds(true);
}, [tags, slug, iabCategory]);
```

---

### Fix 3: Move GoogleAdProvider to Layout (5 minutes)

**File:** `src/app/layout.js`

**Add import at top:**
```javascript
import GoogleAdProvider from "@/src/components/ads/GoogleAdProvider";
```

**Add inside `<body>` after `<Header />`:**
```javascript
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* ... existing head content ... */}
      </head>
      <body className={cx(...)}>
        <Header />
        <GoogleAdProvider />  {/* ADD THIS LINE */}
        <WebMCP />
        {/* ... rest of body ... */}
      </body>
    </html>
  );
}
```

**File:** `src/app/blogs/[slug]/page.js`

**Remove this line:**
```javascript
<GoogleAdProvider />  {/* DELETE THIS */
```

---

### Fix 4: Fix AdInjector Hydration (30 minutes)

**File:** `src/components/Blog/AdInjector.jsx`

**Replace entire file:**
```jsx
"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import InArticleAd from "../ads/InArticleAd";

export default function AdInjector({ children }) {
  const contentRef = useRef(null);
  const [adTargets, setAdTargets] = useState([]);
  const injectedRef = useRef(false);
  const observerRef = useRef(null);

  const cleanup = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    setAdTargets([]);
    injectedRef.current = false;
  }, []);

  useEffect(() => {
    if (!contentRef.current) return;
    if (injectedRef.current) return; // Prevent duplicate injection

    const injectAds = () => {
      const paragraphs = Array.from(contentRef.current.querySelectorAll("p"));
      if (paragraphs.length < 6) return;

      const interval = 6;
      const targets = [];

      for (let i = interval - 1; i < paragraphs.length; i += interval) {
        if (targets.length >= 2) break;

        const paragraph = paragraphs[i];
        if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
          continue;
        }

        const adContainer = document.createElement("div");
        adContainer.className = "injected-ad my-8";
        adContainer.style.minHeight = "250px";
        adContainer.setAttribute("data-ad-injected", "true");

        paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);
        targets.push(adContainer);
      }

      injectedRef.current = true;
      setAdTargets(targets);
    };

    // Use MutationObserver to wait for MDX content to fully render
    observerRef.current = new MutationObserver((mutations) => {
      const hasContent = contentRef.current && contentRef.current.querySelectorAll("p").length >= 2;
      if (hasContent) {
        observerRef.current.disconnect();
        observerRef.current = null;
        // Small delay to ensure React has finished rendering
        setTimeout(injectAds, 100);
      }
    });

    observerRef.current.observe(contentRef.current, {
      childList: true,
      subtree: true,
    });

    // Fallback: inject after 2 seconds if observer doesn't fire
    const fallbackTimer = setTimeout(() => {
      if (!injectedRef.current) {
        injectAds();
      }
    }, 2000);

    return () => {
      clearTimeout(fallbackTimer);
      cleanup();
    };
  }, [children, cleanup]);

  // Cleanup ad containers on unmount
  useEffect(() => {
    return () => {
      adTargets.forEach((target) => {
        if (target.parentNode) {
          target.parentNode.removeChild(target);
        }
      });
    };
  }, []);

  return (
    <div ref={contentRef}>
      {children}
      {adTargets.map((target, index) =>
        createPortal(
          <InArticleAd index={index + 100} className={index > 1 ? "my-8" : ""} />,
          target
        )
      )}
    </div>
  );
}
```

---

## 🟡 P1 HIGH PRIORITY FIXES

### Fix 5: Add Lazy Loading to HeaderAd (15 minutes)

**File:** `src/components/ads/HeaderAd.jsx`

**Add before the main useEffect:**
```javascript
const [isVisible, setIsVisible] = useState(false);
const containerRef = useRef(null);

useEffect(() => {
  if (!containerRef.current) return;
  
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      });
    },
    { rootMargin: "100px" }
  );

  observer.observe(containerRef.current);
  return () => observer.disconnect();
}, []);
```

**Modify the condition to load ads:**
```javascript
useEffect(() => {
  if (!mounted || !isVisible) return; // Add isVisible check
  // ... rest of ad loading logic
}, [mounted, isMobile, uniqueId, isVisible]);
```

---

### Fix 6: Add Viewability Tracking (20 minutes)

**File:** `src/components/ads/GoogleAdProvider.jsx`

**Add after `googletag.enableServices()`:**
```javascript
// Viewability tracking
googletag.pubads().addEventListener('impressionViewable', function(event) {
  if (window.gtag) {
    window.gtag('event', 'ad_viewable', {
      'event_category': 'ads',
      'event_label': event.slot.getAdUnitPath(),
      'value': 1
    });
  }
});

googletag.pubads().addEventListener('slotRenderEnded', function(event) {
  if (window.gtag) {
    window.gtag('event', 'ad_render', {
      'event_category': 'ads',
      'event_label': event.slot.getAdUnitPath(),
      'is_empty': event.isEmpty ? 1 : 0
    });
  }
});

googletag.pubads().addEventListener('slotOnload', function(event) {
  if (window.gtag) {
    window.gtag('event', 'ad_load', {
      'event_category': 'ads',
      'event_label': event.slot.getAdUnitPath()
    });
  }
});
```

---

### Fix 7: Add Ad Blocker Detection (15 minutes)

**File:** Create `src/components/ads/useAdBlockerDetection.js`

```jsx
"use client";
import { useState, useEffect } from "react";

export function useAdBlockerDetection() {
  const [isAdBlockerDetected, setIsAdBlockerDetected] = useState(null);

  useEffect(() => {
    const checkAdBlocker = async () => {
      try {
        // Method 1: Try to fetch a known ad script
        const response = await fetch(
          "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js",
          {
            method: "HEAD",
            mode: "no-cors",
          }
        );
        setIsAdBlockerDetected(false);
      } catch (e) {
        // Method 2: Check if GPT is blocked
        if (typeof window.googletag === "undefined") {
          setIsAdBlockerDetected(true);
        } else {
          setIsAdBlockerDetected(false);
        }
      }
    };

    checkAdBlocker();
  }, []);

  return isAdBlockerDetected;
}

export default useAdBlockerDetection;
```

**Use in HeaderAd.jsx:**
```javascript
import { useAdBlockerDetection } from "./useAdBlockerDetection";

export default function HeaderAd() {
  const isAdBlocker = useAdBlockerDetection();
  
  if (isAdBlocker === true) {
    return (
      <div className="w-full my-4 min-h-[100px] md:min-h-[250px] flex items-center justify-center text-xs text-gray-400 bg-gray-100 dark:bg-gray-800 rounded">
        <p>Support our content by disabling your ad blocker</p>
      </div>
    );
  }
  
  // ... rest of component
}
```

---

## 🟢 P2 OPTIMIZATION FIXES

### Fix 8: Fix Sidebar Ad Placeholder (5 minutes)

**File:** `src/app/page.js`

**Add import:**
```javascript
import SidebarAd from "@/src/components/ads/SidebarAd";
```

**Replace placeholder:**
```javascript
// REPLACE THIS:
<div className="w-full flex justify-center text-sm text-dark/40 dark:text-light/40 py-6 bg-dark/5 dark:bg-light/5 rounded-3xl">
  <p>Advertisement</p>
</div>

// WITH THIS:
<SidebarAd />
```

---

## 📋 TESTING CHECKLIST

After implementing fixes, verify:

- [ ] Build succeeds with `npm run build`
- [ ] No hydration errors in console
- [ ] ads.txt is accessible at `/ads.txt`
- [ ] GPT loads without errors
- [ ] First-party targeting visible in network tab (check `ads?` requests)
- [ ] Ad slots render on blog posts
- [ ] Ads refresh on scroll (50%/90%)
- [ ] No duplicate slot errors
- [ ] Viewability events fire in GA

---

## 🚀 DEPLOYMENT ORDER

1. **Phase 1 (Critical):** Fixes 1-4
2. **Wait 24 hours** for ads.txt crawl
3. **Phase 2 (High):** Fixes 5-7
4. **Phase 3 (Optimize):** Fix 8
5. **Monitor GAM** for fill rate improvements

---

**Estimated Time to Complete All Fixes:** 2-3 hours  
**Expected Revenue Recovery:** +30% to +50% of current baseline
