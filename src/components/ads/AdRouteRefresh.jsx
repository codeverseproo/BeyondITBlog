"use client";

import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const INLINE_AD_ID_PATTERN = /^\d+x\d+-\d+$/;

/**
 * Refresh only in-page display ad slots when SPA route changes.
 * Explicitly excludes out-of-page anchor/rail/interstitial slots.
 */
export default function AdRouteRefresh() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (typeof window === "undefined" || !window.googletag) return;

    window.googletag.cmd.push(() => {
      const slots = window
        .googletag
        .pubads()
        .getSlots()
        .filter((slot) => INLINE_AD_ID_PATTERN.test(slot.getSlotElementId() || ""));

      if (slots.length > 0) {
        window.googletag.pubads().refresh(slots);
      }
    });
  }, [pathname, searchParams]);

  return null;
}
