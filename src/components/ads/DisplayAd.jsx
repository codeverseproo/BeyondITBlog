"use client";
import { useEffect, useRef, useState } from "react";

/**
 * DisplayAd - Reusable component for Ad.Plus display ads.
 *
 * Refresh policy:
 * - No manual interval refreshes.
 * - Refreshes happen only on SPA route changes via AdRouteRefresh.
 */
export default function DisplayAd({
  size = "300x250",
  index = 1,
  className = "",
}) {
  const [width, height] = size.split("x").map(Number);
  const [adId] = useState(`${size}-${index}`);
  const [isValid, setIsValid] = useState(true);
  const slotRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined" || !window.googletag) return;

    let slot;

    window.googletag.cmd.push(function () {
      const existingSlot = window
        .googletag
        .pubads()
        .getSlots()
        .find((s) => s.getSlotElementId() === adId);

      if (existingSlot) {
        window.googletag.destroySlots([existingSlot]);
      }

      slot = window.googletag
        .defineSlot(`/21849154601,22883051288/Ad.Plus-${size}`, [width, height], adId)
        .addService(window.googletag.pubads());

      slotRef.current = slot;

      const onSlotRendered = (event) => {
        if (event.slot === slot) {
          setIsValid(!event.isEmpty);
        }
      };

      window.googletag.pubads().addEventListener("slotRenderEnded", onSlotRendered);
      slotRef.current.__slotRenderEndedHandler = onSlotRendered;
      window.googletag.display(adId);
    });

    return () => {
      window.googletag.cmd.push(function () {
        if (slotRef.current?.__slotRenderEndedHandler) {
          window.googletag
            .pubads()
            .removeEventListener("slotRenderEnded", slotRef.current.__slotRenderEndedHandler);
        }
        if (slot) {
          window.googletag.destroySlots([slot]);
        }
      });
      slotRef.current = null;
    };
  }, [adId, size, width, height]);

  return (
    <div
      className={`flex justify-center items-center my-6 ${className}`}
      style={{
        minHeight: `${height}px`,
        width: "100%",
      }}
      aria-hidden={!isValid}
    >
      <div id={adId} style={{ width: `${width}px`, height: `${height}px` }} />
    </div>
  );
}
