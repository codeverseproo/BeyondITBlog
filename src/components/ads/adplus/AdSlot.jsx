"use client";
import { useEffect, useRef, useState } from "react";

const AdSlot = ({ baseLabel = "bigbanner", slotNumber = 1, isAboveFold = false }) => {
  const slotId = `${baseLabel}-${slotNumber}`;
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(isAboveFold);

  // CLS Prevention: Set explicit heights based on ad size
  const getMinHeight = () => {
    if (baseLabel === "bigbanner") return "250px"; // 970x250 or 336x280
    if (baseLabel === "inarticle") return "280px"; // 336x280
    return "250px"; // Default
  };

  useEffect(() => {
    // Lazy load ads below the fold
    if (!isAboveFold && containerRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsVisible(true);
              observer.disconnect();
            }
          });
        },
        { rootMargin: "200px" } // Load 200px before visible
      );

      observer.observe(containerRef.current);
      return () => observer.disconnect();
    }
  }, [isAboveFold]);

  useEffect(() => {
    if (!isVisible) return;
    if (typeof window === "undefined" || !window.googletag) return;

    window.googletag.cmd.push(function () {
      // Destroy if already exists
      const existingSlot = window.googletag.pubads().getSlots()
        .find(s => s.getSlotElementId() === slotId);
      if (existingSlot) {
        window.googletag.destroySlots([existingSlot]);
      }

      let mapping;
      let sizes;

      if (baseLabel === "bigbanner") {
        // Big banner strategy
        mapping = window.googletag.sizeMapping()
          .addSize([1024, 0], [[970, 250]]) // Desktop
          .addSize([768, 0], [[336, 280]])  // Tablet
          .addSize([0, 0], [[300, 250]])  // Mobile
          .build();

        sizes = [[970, 250], [336, 280], [300, 250]];
      } else if (baseLabel === "inarticle") {
        // In-article strategy
        mapping = window.googletag.sizeMapping()
          .addSize([1024, 0], [[336, 280]]) // Desktop
          .addSize([768, 0], [[336, 280]])  // Tablet
          .addSize([0, 0], [[336, 280]])  // Mobile
          .build();

        sizes = [[336, 280]];
      } else {
        // Default fallback (acts like responsive)
        mapping = window.googletag.sizeMapping()
          .addSize([1024, 0], [[970, 250], [728, 90]]) // Desktop
          .addSize([768, 0], [[728, 90], [300, 250]])  // Tablet
          .addSize([0, 0], [[320, 100], [300, 250]]) // Mobile
          .build();

        sizes = [[970, 250], [728, 90], [300, 250], [320, 100]];
      }

      window.googletag.defineSlot(
        `/21849154601,22883051288/Ad.Plus-${baseLabel}`, // ad unit by label
        sizes,
        slotId
      )
        .defineSizeMapping(mapping)
        .addService(window.googletag.pubads());

      if (!window.gptServicesEnabled) {
        window.googletag.pubads().enableSingleRequest();
        window.googletag.enableServices();
        window.gptServicesEnabled = true;
      }

      window.googletag.display(slotId);
    });
  }, [slotId, baseLabel, isVisible]);

  return (
    <div
      ref={containerRef}
      id={slotId}
      className="flex justify-center items-center w-full my-6 border border-gray-100 dark:border-gray-800 rounded-md bg-gray-50 dark:bg-gray-900"
      style={{
        minHeight: getMinHeight(), // CLS prevention
      }}
      data-umami-event={`${baseLabel}-ad`}
    />
  );
};

export default AdSlot;
