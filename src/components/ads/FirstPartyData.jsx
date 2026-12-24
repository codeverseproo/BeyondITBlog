"use client";
import { useEffect, useRef } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { refreshEligibleSlots } from "@/src/utils/gptQueue";

export default function FirstPartyData({ tags = [], slug = "", iabCategory }) {
  const scrollFired = useRef({ half: false, full: false });

  useEffect(() => {
    if (!adsConfig.enabled || typeof window === "undefined") return;

    const resolvedIab = iabCategory || adsConfig.targeting.defaultIabCategory;
    const section = slug === "home" ? "home" : slug ? "blog" : "category";

    if (adsConfig.targeting.enabled) {
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        const pubads = window.googletag.pubads();

        if (Array.isArray(tags) && tags.length > 0) {
          pubads.setTargeting("category", String(tags[0]));
          pubads.setTargeting("tags", tags.slice(0, 5).map(String));
        }
        if (slug) {
          pubads.setTargeting("content_id", String(slug));
        }
        if (resolvedIab) {
          pubads.setTargeting("iab_category", String(resolvedIab));
        }
        pubads.setTargeting("section", section);
      });
    }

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
      }
      if (!scrollFired.current.full && pct >= 90) {
        scrollFired.current.full = true;
        window.googletag?.cmd?.push?.(() => {
          window.googletag.pubads().setTargeting("scroll_depth", "100");
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    let nextTimerId;
    let refreshStep = 0;
    let totalTimeSec = 0;

    const schedule = adsConfig.refresh.scheduleSeconds || [60, 60, 90];

    const scheduleNextRefresh = () => {
      if (!adsConfig.refresh.enabled) return;

      const rawInterval =
        refreshStep < schedule.length
          ? schedule[refreshStep]
          : schedule[schedule.length - 1] || 90;
      const intervalSec = Math.max(adsConfig.refresh.minCooldownSeconds || 60, rawInterval);

      nextTimerId = setTimeout(() => {
        refreshStep += 1;
        totalTimeSec += intervalSec;

        window.googletag?.cmd?.push?.(() => {
          const pubads = window.googletag.pubads();
          pubads.setTargeting("time_on_page", `${totalTimeSec}s`);
          if (totalTimeSec >= 120) {
            pubads.setTargeting("reader_tier", "engaged");
          }
        });

        refreshEligibleSlots();
        scheduleNextRefresh();
      }, intervalSec * 1000);
    };

    if (adsConfig.refresh.enabled) {
      scheduleNextRefresh();
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (nextTimerId) clearTimeout(nextTimerId);
    };
  }, [tags, slug, iabCategory]);

  return null;
}
