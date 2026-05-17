"use client";
import { useEffect, useRef } from "react";

const AFFINITY_KEY = "beyondit_affinity";
const VISIT_KEY = "beyondit_first_visit";
const LAST_VISIT_KEY = "beyondit_last_visit";
const SESSION_PAGES_KEY = "beyondit_session_pages";

function getConnectionTier() {
  const conn = navigator.connection;
  if (!conn) return "standard";
  const isFast = conn.effectiveType === "4g" && !conn.saveData;
  return isFast ? "premium" : "standard";
}

function getDeviceTier() {
  const w = window.screen.width;
  const h = window.screen.height;
  const dpr = window.devicePixelRatio || 1;
  const isWorkstation = (w >= 1920 && dpr >= 2) || (w >= 2560);
  const isHighEnd = (w >= 1440 && dpr >= 2);
  if (isWorkstation) return "workstation";
  if (isHighEnd) return "high_end";
  return "standard";
}

function getScreenQuality() {
  const dpr = window.devicePixelRatio || 1;
  if (dpr >= 2.5) return "retina";
  if (dpr >= 2) return "high";
  if (dpr >= 1.5) return "medium";
  return "low";
}

function getHourBucket() {
  const h = new Date().getHours();
  if (h >= 9 && h < 18) return "business_hours";
  if (h >= 18 && h < 22) return "evening";
  if (h >= 22 || h < 6) return "night";
  return "morning";
}

function getDayType() {
  const d = new Date().getDay();
  return d === 0 || d === 6 ? "weekend" : "weekday";
}

function isReturnVisitor() {
  try {
    const first = localStorage.getItem(VISIT_KEY);
    const now = Date.now();
    if (!first) {
      localStorage.setItem(VISIT_KEY, now.toString());
      localStorage.setItem(LAST_VISIT_KEY, now.toString());
      return { isReturn: false, daysSince: 0 };
    }
    const last = localStorage.getItem(LAST_VISIT_KEY);
    const daysSince = last ? Math.floor((now - parseInt(last)) / 86400000) : 999;
    localStorage.setItem(LAST_VISIT_KEY, now.toString());
    return { isReturn: true, daysSince };
  } catch (e) {
    return { isReturn: false, daysSince: 0 };
  }
}

function getSessionDepth() {
  try {
    const count = parseInt(sessionStorage.getItem(SESSION_PAGES_KEY) || "0") + 1;
    sessionStorage.setItem(SESSION_PAGES_KEY, count.toString());
    return count;
  } catch (e) {
    return 1;
  }
}

function getAffinityFromTags(tags) {
  if (!tags || tags.length === 0) return "general";
  const first = tags[0];
  const map = {
    ai: "ai",
    agents: "ai",
    "machine learning": "ai",
    llm: "ai",
    "ai engineering": "ai",
    frontend: "frontend",
    react: "frontend",
    nextjs: "frontend",
    vite: "frontend",
    css: "frontend",
    typescript: "frontend",
    systems: "systems",
    architecture: "systems",
    backend: "systems",
    devops: "systems",
    cloud: "systems",
    kubernetes: "systems",
    engineering: "engineering",
    "software engineering": "engineering",
    performance: "engineering",
    testing: "engineering",
    security: "engineering",
  };
  const lower = first.toLowerCase();
  return map[lower] || lower.replace(/\s+/g, "_");
}

function getIABCategory(affinity) {
  const map = {
    ai: "684",
    frontend: "484",
    systems: "678",
    engineering: "484",
    general: "484",
  };
  return map[affinity] || "484";
}

function getContentVertical(affinity) {
  const map = {
    ai: "artificial_intelligence",
    frontend: "web_development",
    systems: "cloud_infrastructure",
    engineering: "software_engineering",
    general: "technology",
  };
  return map[affinity] || "technology";
}

function storeAffinity(affinity) {
  try {
    const data = { affinity, updatedAt: Date.now() };
    localStorage.setItem(AFFINITY_KEY, JSON.stringify(data));
  } catch (e) {}
}

function getStoredAffinity() {
  try {
    const raw = localStorage.getItem(AFFINITY_KEY);
    if (!raw) return null;
    return JSON.parse(raw).affinity;
  } catch (e) {
    return null;
  }
}

function computeReaderValue({ sessionDepth, isReturn, daysSince, connection, deviceTier }) {
  let score = 50;
  if (connection === "premium") score += 15;
  if (deviceTier === "workstation") score += 20;
  if (deviceTier === "high_end") score += 10;
  if (isReturn) score += 15;
  if (daysSince <= 1) score += 10;
  if (daysSince <= 7) score += 5;
  if (sessionDepth >= 2) score += 10;
  if (sessionDepth >= 5) score += 10;
  return Math.min(100, score);
}

export default function FirstPartyData({ tags = [], slug = "" }) {
  const scrollFired = useRef({ half: false, full: false });
  const timeFired = useRef({ t30: false, t60: false, t120: false });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.googletag || !window.googletag.pubads) return;

    const affinity = getAffinityFromTags(tags);
    storeAffinity(affinity);
    const storedAffinity = getStoredAffinity();
    const { isReturn, daysSince } = isReturnVisitor();
    const sessionDepth = getSessionDepth();
    const connection = getConnectionTier();
    const deviceTier = getDeviceTier();
    const screenQuality = getScreenQuality();
    const hourBucket = getHourBucket();
    const dayType = getDayType();
    const iabCat = getIABCategory(affinity);
    const vertical = getContentVertical(affinity);
    const readerValue = computeReaderValue({ sessionDepth, isReturn, daysSince, connection, deviceTier });

    const baseTargeting = {
      reader_tier: "premium",
      reader_value: String(readerValue),
      content_affinity: affinity,
      content_affinity_stored: storedAffinity || affinity,
      content_vertical: vertical,
      iab_category: iabCat,
      engagement: "high",
      return_visit: isReturn ? "yes" : "no",
      recency_days: String(daysSince),
      session_depth: String(sessionDepth),
      connection: connection,
      device_tier: deviceTier,
      screen_quality: screenQuality,
      hour_bucket: hourBucket,
      day_type: dayType,
      page_type: slug ? "article" : "home",
      scroll_depth: "0",
      time_on_page: "0",
    };

    const applyTargeting = (extra = {}) => {
      window.googletag.cmd.push(() => {
        const pubads = window.googletag.pubads();
        Object.entries({ ...baseTargeting, ...extra }).forEach(([key, value]) => {
          pubads.setTargeting(key, value);
        });
        const slots = pubads.getSlots();
        if (slots.length > 0) {
          pubads.refresh(slots);
        }
      });
    };

    applyTargeting();

    // Scroll depth tracking
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      if (scrollHeight <= 0) return;
      const pct = (scrollTop / scrollHeight) * 100;

      if (!scrollFired.current.half && pct >= 50) {
        scrollFired.current.half = true;
        applyTargeting({ scroll_depth: "50" });
      }
      if (!scrollFired.current.full && pct >= 90) {
        scrollFired.current.full = true;
        applyTargeting({ scroll_depth: "100" });
      }
    };

    // Time on page buckets
    const timers = [];
    timers.push(setTimeout(() => {
      if (!timeFired.current.t30) {
        timeFired.current.t30 = true;
        applyTargeting({ time_on_page: "30" });
      }
    }, 30000));
    timers.push(setTimeout(() => {
      if (!timeFired.current.t60) {
        timeFired.current.t60 = true;
        applyTargeting({ time_on_page: "60" });
      }
    }, 60000));
    timers.push(setTimeout(() => {
      if (!timeFired.current.t120) {
        timeFired.current.t120 = true;
        applyTargeting({ time_on_page: "120" });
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
