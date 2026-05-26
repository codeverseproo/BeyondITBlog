"use client";
import { useEffect, useRef } from "react";

export default function FirstPartyData({ tags = [], slug = "" }) {
  const scrollFired = useRef({ half: false, full: false });
  const timeFired = useRef({ t30: false, t60: false, t120: false });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.googletag || !window.googletag.pubads) return;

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

    // Initial load/refresh trigger if needed, though usually handled by the ad component itself
    // We can call refreshAds() here if it was doing an initial targeting apply
    // refreshAds();

    // Scroll depth tracking
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      if (scrollHeight <= 0) return;
      const pct = (scrollTop / scrollHeight) * 100;

      if (!scrollFired.current.half && pct >= 50) {
        scrollFired.current.half = true;
        refreshAds();
      }
      if (!scrollFired.current.full && pct >= 90) {
        scrollFired.current.full = true;
        refreshAds();
      }
    };

    // Time on page buckets
    const timers = [];
    timers.push(setTimeout(() => {
      if (!timeFired.current.t30) {
        timeFired.current.t30 = true;
        refreshAds();
      }
    }, 30000));
    timers.push(setTimeout(() => {
      if (!timeFired.current.t60) {
        timeFired.current.t60 = true;
        refreshAds();
      }
    }, 60000));
    timers.push(setTimeout(() => {
      if (!timeFired.current.t120) {
        timeFired.current.t120 = true;
        refreshAds();
      }
    }, 120000));

    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      timers.forEach(clearTimeout);
    };
  }, [tags, slug]);

  return null;
}
