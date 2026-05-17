"use client";
import { useEffect } from "react";

const AFFINITY_KEY = "beyondit_affinity";
const VISIT_KEY = "beyondit_first_visit";

function getConnectionTier() {
  const conn = navigator.connection;
  if (!conn) return "standard";
  const isFast = conn.effectiveType === "4g" && !conn.saveData;
  return isFast ? "premium" : "standard";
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

function getAffinityFromTags(tags) {
  if (!tags || tags.length === 0) return "general";
  const first = tags[0];
  const map = {
    ai: "ai",
    agents: "ai",
    "machine learning": "ai",
    llm: "ai",
    frontend: "frontend",
    react: "frontend",
    nextjs: "frontend",
    vite: "frontend",
    css: "frontend",
    systems: "systems",
    architecture: "systems",
    backend: "systems",
    devops: "systems",
    cloud: "systems",
    engineering: "engineering",
    "software engineering": "engineering",
    performance: "engineering",
    testing: "engineering",
  };
  const lower = first.toLowerCase();
  return map[lower] || lower.replace(/\s+/g, "_");
}

function storeAffinity(affinity) {
  try {
    const data = {
      affinity,
      updatedAt: Date.now(),
    };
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

export default function FirstPartyData({ tags = [], slug = "" }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.googletag || !window.googletag.pubads) return;

    const affinity = getAffinityFromTags(tags);
    storeAffinity(affinity);

    const storedAffinity = getStoredAffinity();
    const returnVisitor = isReturnVisitor();
    const connection = getConnectionTier();

    // Premium signals — every reader is treated as high-value
    const targeting = {
      reader_tier: "premium",
      content_affinity: affinity,
      content_affinity_stored: storedAffinity || affinity,
      engagement: "high",
      return_visit: returnVisitor,
      connection: connection,
      page_type: slug ? "article" : "home",
    };

    window.googletag.cmd.push(() => {
      const pubads = window.googletag.pubads();
      Object.entries(targeting).forEach(([key, value]) => {
        pubads.setTargeting(key, value);
      });

      // Refresh all slots so new targeting reaches the auction
      const slots = pubads.getSlots();
      if (slots.length > 0) {
        pubads.refresh(slots);
      }
    });
  }, [tags, slug]);

  return null;
}
