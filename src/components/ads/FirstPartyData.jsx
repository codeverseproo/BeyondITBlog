"use client";
import { useEffect, useRef } from "react";

const FPD_KEY = "beyondit_fpd_v1";
const VISIT_KEY = "beyondit_first_visit";

const TAG_MAP = {
  ai: "ai",
  agents: "ai",
  "machine learning": "ai",
  llm: "ai",
  "large language models": "ai",
  genai: "ai",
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
  docker: "systems",
  engineering: "engineering",
  "software engineering": "engineering",
  performance: "engineering",
  testing: "engineering",
  security: "engineering",
};

function getConnectionTier() {
  const conn = navigator.connection;
  if (!conn) return "standard";
  return conn.effectiveType === "4g" && !conn.saveData ? "premium" : "standard";
}

function isReturnVisitor() {
  try {
    const first = localStorage.getItem(VISIT_KEY);
    if (!first) {
      localStorage.setItem(VISIT_KEY, Date.now().toString());
      return "no";
    }
    return "yes";
  } catch (e) {
    return "unknown";
  }
}

function getSessionDepth() {
  try {
    const pv = parseInt(sessionStorage.getItem("page_views") || "0") + 1;
    sessionStorage.setItem("page_views", pv.toString());
    if (pv >= 5) return "deep";
    if (pv >= 3) return "medium";
    return "shallow";
  } catch (e) {
    return "unknown";
  }
}

function getIntentFromPath(path) {
  const p = path.toLowerCase();
  if (p.includes("vs") || p.includes("compare") || p.includes("versus")) return "comparison";
  if (p.includes("best") || p.includes("top") || p.includes("setup") || p.includes("install")) return "research";
  if (p.includes("buy") || p.includes("deal") || p.includes("price")) return "purchase";
  if (p.includes("news") || p.includes("trend") || p.includes("update")) return "news";
  return "research";
}

function getAffinityFromTags(tags) {
  if (!tags || tags.length === 0) return "general";
  const first = tags[0];
  const lower = first.toLowerCase();
  return TAG_MAP[lower] || lower.replace(/\s+/g, "_");
}

function readFpd() {
  try {
    const raw = localStorage.getItem(FPD_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

function writeFpd(data) {
  try {
    localStorage.setItem(FPD_KEY, JSON.stringify(data));
  } catch (e) {}
}

function updateAffinity(tags) {
  const affinity = getAffinityFromTags(tags);
  const now = Date.now();
  const existing = readFpd() || {
    affinities: {},
    firstVisit: now,
    visitCount: 0,
    lastVisit: 0,
  };

  existing.affinities[affinity] = (existing.affinities[affinity] || 0) + 1;
  existing.visitCount += 1;
  existing.lastVisit = now;
  writeFpd(existing);

  // Primary = highest score; tie-breaker = most recent
  const primary = Object.entries(existing.affinities).sort((a, b) => b[1] - a[1])[0]?.[0] || affinity;
  const all = Object.keys(existing.affinities).join(",");

  return { primary, all, affinity };
}

function setTargeting(targeting) {
  if (typeof window === "undefined") return;
  if (!window.googletag || !window.googletag.pubads) return;

  window.googletag.cmd.push(() => {
    const pubads = window.googletag.pubads();
    Object.entries(targeting).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        pubads.setTargeting(key, value);
      }
    });
  });
}

function refreshSlots() {
  if (typeof window === "undefined") return;
  if (!window.googletag || !window.googletag.pubads) return;

  window.googletag.cmd.push(() => {
    const pubads = window.googletag.pubads();
    const slots = pubads.getSlots();
    if (slots.length > 0) {
      pubads.refresh(slots);
    }
  });
}

export default function FirstPartyData({ tags = [], slug = "" }) {
  const hasRefreshed30 = useRef(false);
  const hasRefreshed60 = useRef(false);
  const hasScrolled50 = useRef(false);
  const hasScrolled90 = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const path = window.location.pathname;
    const section = path.split("/")[1] || "home";
    const pageType = slug ? "article" : section === "categories" ? "category" : "home";

    // 1-page affinity: immediate signal from current page
    const { primary, all, affinity } = updateAffinity(tags);

    const targeting = {
      reader_tier: "premium",
      content_affinity: primary,
      content_affinity_current: affinity,
      content_affinities: all,
      engagement: "high",
      return_visit: isReturnVisitor(),
      connection: getConnectionTier(),
      page_type: pageType,
      section,
      intent: getIntentFromPath(path),
      session_depth: getSessionDepth(),
    };

    setTargeting(targeting);

    // Scroll depth tracking
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      if (scrollHeight <= 0) return;
      const pct = Math.round((scrollTop / scrollHeight) * 100);

      if (pct >= 50 && !hasScrolled50.current) {
        hasScrolled50.current = true;
        setTargeting({ scroll_depth: "50" });
      }
      if (pct >= 90 && !hasScrolled90.current) {
        hasScrolled90.current = true;
        setTargeting({ scroll_depth: "90", engagement: "scroll_90" });
        refreshSlots();
      }
    };

    let scrollTick = false;
    const throttledScroll = () => {
      if (scrollTick) return;
      scrollTick = true;
      requestAnimationFrame(() => {
        onScroll();
        scrollTick = false;
      });
    };

    window.addEventListener("scroll", throttledScroll, { passive: true });

    // Dwell time tracking
    const t30 = setTimeout(() => {
      if (hasRefreshed30.current) return;
      hasRefreshed30.current = true;
      setTargeting({ engagement: "dwell_30s" });
      refreshSlots();
    }, 30000);

    const t60 = setTimeout(() => {
      if (hasRefreshed60.current) return;
      hasRefreshed60.current = true;
      setTargeting({ engagement: "dwell_60s" });
      refreshSlots();
    }, 60000);

    return () => {
      window.removeEventListener("scroll", throttledScroll);
      clearTimeout(t30);
      clearTimeout(t60);
    };
  }, [tags, slug]);

  return null;
}
