"use client";
import { adsConfig } from "@/src/config/ads.config";

/**
 * Coordinated GPT Slot Registry & Single-Batch Auction Scheduler.
 * Prevents duplicate auctions, enforces minimum refresh cooldowns,
 * and gates refreshes on tab visibility + viewport intersection.
 */
function getState() {
  if (typeof window === "undefined") return null;
  if (!window.__beyonditGptState) {
    window.__beyonditGptState = {
      slots: new Map(), // slotId -> { slot, element, lastRefreshAt, refreshCount, inViewport, observer }
      pendingInitialIds: new Set(),
      batchTimer: null,
      servicesReady: false,
      lastActivityAt: Date.now(),
      activityBound: false,
    };
  }
  return window.__beyonditGptState;
}

export function bindUserActivity() {
  const state = getState();
  if (!state || state.activityBound) return;
  state.activityBound = true;

  const markActive = () => {
    state.lastActivityAt = Date.now();
  };

  ["scroll", "mousemove", "mousedown", "touchstart", "keydown"].forEach((evt) => {
    window.addEventListener(evt, markActive, { passive: true });
  });
}

function scheduleBatchRefresh() {
  const state = getState();
  if (!state || state.batchTimer) return;

  // Coalesce slots mounted in the same React commit into a single SRA refresh call
  state.batchTimer = setTimeout(() => {
    state.batchTimer = null;
    if (!adsConfig.enabled) return;

    const ids = Array.from(state.pendingInitialIds);
    state.pendingInitialIds.clear();
    if (ids.length === 0) return;

    window.googletag = window.googletag || { cmd: [] };
    window.googletag.cmd.push(() => {
      const slotsToLoad = [];
      const now = Date.now();

      for (const id of ids) {
        const entry = state.slots.get(id);
        if (entry?.slot && entry.lastRefreshAt === 0) {
          entry.lastRefreshAt = now;
          slotsToLoad.push(entry.slot);
        }
      }

      if (slotsToLoad.length > 0) {
        window.googletag.pubads().refresh(slotsToLoad);
      }
    });
  }, 60);
}

/**
 * Register and display a GPT slot safely without duplicate auction calls.
 */
export function mountGptSlot({ slotId, adUnitPath, sizes, sizeMappingBuilder, element, onRenderEnded }) {
  if (!adsConfig.enabled || typeof window === "undefined" || !element) {
    return () => {};
  }

  bindUserActivity();
  const state = getState();

  let definedSlot = null;
  let visibilityObserver = null;
  // Unmount race guard: the googletag.cmd callback runs async; if the
  // component unmounts first, do not define/display a slot for a dead element.
  let cancelled = false;

  if ("IntersectionObserver" in window) {
    // Merge fix: constructing the observer can throw in environments
    // where IntersectionObserver exists but is not constructible
    // (non-constructible polyfills/mocks). The slot entry defaults to
    // inViewport: true, so falling back to no observer still loads the
    // ad — refresh gating just loses viewport updates for this slot.
    try {
      visibilityObserver = new IntersectionObserver(
        (entries) => {
          const entry = state.slots.get(slotId);
          if (!entry) return;
          for (const obsEntry of entries) {
            entry.inViewport = obsEntry.isIntersecting && obsEntry.intersectionRatio >= 0.5;
          }
        },
        { threshold: [0, 0.5] }
      );
      visibilityObserver.observe(element);
    } catch {
      visibilityObserver = null;
    }
  }

  window.googletag = window.googletag || { cmd: [] };
  window.googletag.cmd.push(() => {
    if (cancelled) return;
    try {
      // Destroy any stale slot occupying the same element ID
      const existing = window.googletag
        .pubads()
        .getSlots()
        .find((s) => s.getSlotElementId() === slotId);
      if (existing) {
        window.googletag.destroySlots([existing]);
      }

      definedSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);
      if (!definedSlot) return;

      if (typeof sizeMappingBuilder === "function") {
        const mapping = sizeMappingBuilder(window.googletag.sizeMapping());
        if (mapping) {
          definedSlot.defineSizeMapping(mapping);
        }
      }

      definedSlot.addService(window.googletag.pubads());

      // Report empty renders so the slot container can collapse instead
      // of leaving a reserved empty box on the page.
      if (typeof onRenderEnded === "function") {
        const pubads = window.googletag.pubads();
        if (pubads && typeof pubads.addEventListener === "function") {
          pubads.addEventListener("slotRenderEnded", (event) => {
            if (event?.slot === definedSlot) {
              try { onRenderEnded({ isEmpty: !!event.isEmpty }); } catch { /* ignore */ }
            }
          });
        }
      }

      state.slots.set(slotId, {
        slot: definedSlot,
        element,
        lastRefreshAt: 0,
        refreshCount: 0,
        inViewport: true,
        observer: visibilityObserver,
      });

      window.googletag.display(slotId);
      state.pendingInitialIds.add(slotId);
      scheduleBatchRefresh();
    } catch {
      // GPT errors must never break the page.
    }
  });

  return () => {
    cancelled = true;
    if (visibilityObserver) {
      visibilityObserver.disconnect();
    }
    state.pendingInitialIds.delete(slotId);
    const entry = state.slots.get(slotId);
    const slotToDestroy = entry?.slot || definedSlot;
    state.slots.delete(slotId);

    if (typeof window !== "undefined" && window.googletag && slotToDestroy) {
      window.googletag.cmd.push(() => {
        window.googletag.destroySlots([slotToDestroy]);
      });
    }
  };
}

/**
 * Policy-compliant active-view gated refresh of eligible slots.
 */
export function refreshEligibleSlots() {
  if (!adsConfig.enabled || !adsConfig.refresh.enabled || typeof window === "undefined") {
    return 0;
  }

  const state = getState();
  if (!state) return 0;

  if (adsConfig.refresh.requireVisibleTab && document.visibilityState !== "visible") {
    return 0;
  }

  const now = Date.now();
  const maxIdleMs = (adsConfig.refresh.requireRecentActivitySeconds || 90) * 1000;
  if (now - state.lastActivityAt > maxIdleMs) {
    return 0;
  }

  const minCooldownMs = Math.max(30, adsConfig.refresh.minCooldownSeconds || 60) * 1000;
  const maxRefreshes = adsConfig.refresh.maxRefreshesPerSlot || 6;

  const eligible = [];
  for (const [, entry] of state.slots.entries()) {
    if (!entry.slot || entry.lastRefreshAt === 0) continue;
    if (entry.refreshCount >= maxRefreshes) continue;
    if (now - entry.lastRefreshAt < minCooldownMs) continue;
    if (adsConfig.refresh.requireInViewport && !entry.inViewport) continue;
    eligible.push(entry);
  }

  if (eligible.length === 0) return 0;

  window.googletag = window.googletag || { cmd: [] };
  window.googletag.cmd.push(() => {
    const slots = [];
    for (const entry of eligible) {
      entry.lastRefreshAt = Date.now();
      entry.refreshCount += 1;
      slots.push(entry.slot);
    }
    if (slots.length > 0) {
      window.googletag.pubads().refresh(slots);
    }
  });

  return eligible.length;
}
