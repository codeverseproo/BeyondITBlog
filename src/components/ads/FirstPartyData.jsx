"use client";
import { useEffect, useRef } from "react";

export default function FirstPartyData({ tags = [], slug = "", iabCategory = "599" }) {
  const scrollFired = useRef({ half: false, full: false });
  const timeFired = useRef({ t30: false, t60: false, t120: false });
  const targetingApplied = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.googletag || !window.googletag.pubads) return;

    const refreshAds = (trigger = "unknown") => {
      window.googletag.cmd.push(() => {
        const pubads = window.googletag.pubads();
        
        // Apply first-party targeting only once per page
        if (!targetingApplied.current) {
          // Clear any existing targeting first
          pubads.clearTargeting();
          
          // Set contextual targeting based on content
          if (tags && tags.length > 0) {
            pubads.setTargeting("category", tags[0]);
            pubads.setTargeting("tags", tags.slice(0, 5));
          }
          
          if (slug) {
            pubads.setTargeting("content_id", slug);
          }
          
          if (iabCategory) {
            pubads.setTargeting("iab_category", iabCategory);
          }
          
          // Page section
          const section = slug === "home" ? "home" : "blog";
          pubads.setTargeting("section", section);
          
          // Reader engagement (will be updated)
          pubads.setTargeting("reader_tier", "standard");
          
          targetingApplied.current = true;
          
          console.log("[FirstPartyData] Targeting applied:", {
            category: tags?.[0],
            tags: tags?.slice(0, 3),
            section,
            iab_category: iabCategory,
            content_id: slug
          });
        }

        // Refresh all slots
        const slots = pubads.getSlots();
        if (slots.length > 0) {
          pubads.refresh(slots);
          console.log(`[FirstPartyData] Ads refreshed: ${trigger}`);
        }
      });
    };

    // Initial targeting application
    const initTimer = setTimeout(() => {
      refreshAds("initial");
    }, 500);

    // Scroll depth tracking
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      if (scrollHeight <= 0) return;
      const pct = (scrollTop / scrollHeight) * 100;

      if (!scrollFired.current.half && pct >= 50) {
        scrollFired.current.half = true;
        window.googletag?.cmd?.push?.(() => {
          window.googletag.pubads().setTargeting("scroll_depth", "50");
        });
        refreshAds("scroll_50");
      }
      if (!scrollFired.current.full && pct >= 90) {
        scrollFired.current.full = true;
        window.googletag?.cmd?.push?.(() => {
          window.googletag.pubads().setTargeting("scroll_depth", "100");
        });
        refreshAds("scroll_100");
      }
    };

    // Time on page buckets
    const timers = [];
    timers.push(setTimeout(() => {
      if (!timeFired.current.t30) {
        timeFired.current.t30 = true;
        window.googletag?.cmd?.push?.(() => {
          window.googletag.pubads().setTargeting("time_on_page", "30s");
        });
        refreshAds("time_30s");
      }
    }, 30000));
    
    timers.push(setTimeout(() => {
      if (!timeFired.current.t60) {
        timeFired.current.t60 = true;
        window.googletag?.cmd?.push?.(() => {
          window.googletag.pubads().setTargeting("time_on_page", "60s");
        });
        refreshAds("time_60s");
      }
    }, 60000));
    
    timers.push(setTimeout(() => {
      if (!timeFired.current.t120) {
        timeFired.current.t120 = true;
        window.googletag?.cmd?.push?.(() => {
          window.googletag.pubads().setTargeting("time_on_page", "120s");
          window.googletag.pubads().setTargeting("reader_tier", "engaged");
        });
        refreshAds("time_120s");
      }
    }, 120000));

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      timers.forEach(clearTimeout);
      clearTimeout(initTimer);
    };
  }, [tags, slug, iabCategory]);

  return null;
}
