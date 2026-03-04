"use client";
import { useEffect, useRef, useState } from "react";

/**
 * DisplayAd - Reusable component for Ad.Plus display ads.
 */
export default function DisplayAd({
  size = "300x250",
  index = 1,
  className = "",
  enableRefresh = true,
  refreshInterval = 300000,
  maxRefreshes = 2,
}) {
  const isResponsive = size === "Responsive";
  const [width, height] = isResponsive ? [null, null] : size.split("x").map(Number);
  const [adId] = useState(`${size.replace(/[^a-zA-Z0-9]/g, "")}-${index}`);
  const [isValid, setIsValid] = useState(true);
  const containerRef = useRef(null);
  const [isViewable, setIsViewable] = useState(false);
  const slotRef = useRef(null);
  const refreshCountRef = useRef(0);

  useEffect(() => {
    // window.googletag is guaranteed by layout.js 'gpt-stub'
    if (typeof window === "undefined") return;

    // Ensure stub exists just in case (though layout.js handles it)
    window.googletag = window.googletag || { cmd: [] };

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
        .defineSlot(
          `/21849154601,22883051288/Ad.Plus-${size}`,
          isResponsive ? [[970, 250], [728, 90], [320, 100], [300, 250]] : [width, height],
          adId
        )
        .addService(window.googletag.pubads());

      slotRef.current = slot;

      const onSlotRendered = (event) => {
        if (event.slot === slot) {
          setIsValid(!event.isEmpty);
        }
      };

      window.googletag.pubads().addEventListener("slotRenderEnded", onSlotRendered);
      window.googletag.display(adId);
      window.googletag.pubads().refresh([slot]);
    });

    return () => {
      window.googletag.cmd.push(function () {
        if (slot) {
          window.googletag.destroySlots([slot]);
        }
      });
      slotRef.current = null;
    };
  }, [adId, size, width, height]);

  useEffect(() => {
    if (!enableRefresh || !containerRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setIsViewable(entry.isIntersecting);
        });
      },
      { threshold: 0.6 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [enableRefresh]);

  useEffect(() => {
    if (!enableRefresh || !isViewable || !isValid || !slotRef.current) return;

    const intervalId = setInterval(() => {
      if (document.hidden || refreshCountRef.current >= maxRefreshes) {
        return;
      }

      const runRefresh = () => {
        if (window.googletag && slotRef.current) {
          window.googletag.pubads().refresh([slotRef.current]);
          refreshCountRef.current += 1;
        }
      };

      if (typeof window.requestIdleCallback === "function") {
        window.requestIdleCallback(runRefresh, { timeout: 2000 });
      } else {
        setTimeout(runRefresh, 0);
      }
    }, refreshInterval);

    return () => clearInterval(intervalId);
  }, [enableRefresh, isViewable, isValid, refreshInterval, maxRefreshes]);

  return (
    <div
      ref={containerRef}
      className={`flex justify-center items-center my-6 ${className}`}
      style={{
        minHeight: isResponsive ? "90px" : `${height}px`,
        width: "100%",
        contain: "content",
      }}
      aria-hidden={!isValid}
    >
      <div
        id={adId}
        style={isResponsive ? { width: "100%", minHeight: "90px" } : { width: `${width}px`, height: `${height}px` }}
      />
    </div>
  );
}
