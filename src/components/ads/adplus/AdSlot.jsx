"use client";
import { useEffect, useRef, useState } from "react";

const AdSlot = ({ baseLabel = "inarticle", slotNumber = 1, isAboveFold = false }) => {
  const slotId = `${baseLabel}-${slotNumber}`;
  const containerRef = useRef(null);
  const [isVisible, setIsVisible] = useState(isAboveFold);
  const [isEmpty, setIsEmpty] = useState(false); // Track if ad is empty

  // CLS Prevention: Set explicit heights based on ad size
  // If isEmpty is true, we collapse the height to 0
  const getMinHeight = () => {
    if (isEmpty) return "0px";
    if (baseLabel === "bigbanner") return "250px"; // 970x250 or 336x280
    if (baseLabel === "inarticle") return "280px"; // 336x280
    if (baseLabel === "300x250") return "250px";
    if (baseLabel === "728x90") return "90px";
    if (baseLabel === "300x600") return "600px";
    if (baseLabel === "160x600") return "600px";
    if (baseLabel === "970x250") return "250px";
    if (baseLabel === "970x90") return "90px";
    if (baseLabel === "336x280") return "280px";
    if (baseLabel === "120x600") return "600px";
    if (baseLabel === "320x100") return "100px";
    if (baseLabel === "320x50") return "50px";
    if (baseLabel === "300x100") return "100px";
    if (baseLabel === "300x50") return "50px";
    if (baseLabel === "250x250") return "250px";
    if (baseLabel === "468x60") return "60px";
    return "0px"; // Default collapse if unknown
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
      // Destroy if already exists to prevent duplicates on re-render
      const existingSlot = window.googletag.pubads().getSlots()
        .find(s => s.getSlotElementId() === slotId);
      if (existingSlot) {
        window.googletag.destroySlots([existingSlot]);
      }

      let mapping;
      let sizes;
      let adUnitPath;

      // Map baseLabel to specific Ad.Plus paths and sizes
      if (baseLabel === "bigbanner") {
        // Strategy: 970x250 (Desktop) -> 336x280 (Tablet) -> 300x250 (Mobile)
        // using Ad.Plus-970x250 as the base unit which supports responsive mapping
        adUnitPath = `/21849154601,22883051288/Ad.Plus-970x250`;
        mapping = window.googletag.sizeMapping()
          .addSize([1024, 0], [[970, 250]])
          .addSize([768, 0], [[336, 280], [300, 250]])
          .addSize([0, 0], [[300, 250], [320, 50]])
          .build();
        sizes = [[970, 250], [336, 280], [300, 250], [320, 50]];
      } else if (baseLabel === "inarticle") {
        // Strategy: Maximize revenue by sizing up
        // Desktop (> 1024): 970x250, 970x90, 728x90, 336x280
        // Tablet (> 768): 728x90, 336x280, 300x250
        // Mobile: 300x250, 336x280, 320x100

        // Use a generic premium responsive unit path that supports mapping
        adUnitPath = `/21849154601,22883051288/Ad.Plus-ResponsivePremium`;

        mapping = window.googletag.sizeMapping()
          .addSize([1024, 0], [[970, 250], [970, 90], [728, 90], [336, 280]])
          .addSize([768, 0], [[728, 90], [336, 280], [300, 250]])
          .addSize([0, 0], [[300, 250], [336, 280], [320, 100], [320, 50]])
          .build();

        sizes = [[300, 250], [336, 280], [728, 90], [970, 90], [970, 250]];
      } else {
        // Direct mapping for specific sizes requested by user
        // e.g. baseLabel="300x250"
        adUnitPath = `/21849154601,22883051288/Ad.Plus-${baseLabel}`;

        // Extract dimensions from label if possible
        const [w, h] = baseLabel.split('x').map(Number);

        if (!isNaN(w) && !isNaN(h)) {
          sizes = [[w, h]];
          mapping = window.googletag.sizeMapping()
            .addSize([0, 0], [[w, h]])
            .build();
        } else {
          // Fallback for unknown labels
          sizes = [[300, 250]];
          mapping = null;
        }
      }

      const slot = window.googletag.defineSlot(
        adUnitPath,
        sizes,
        slotId
      );

      if (mapping) {
        slot.defineSizeMapping(mapping);
      }

      slot.addService(window.googletag.pubads());

      // Collapse logic: Listen for render ended
      window.googletag.pubads().addEventListener('slotRenderEnded', function (event) {
        if (event.slot === slot) {
          if (event.isEmpty) {
            // Ad is empty, set state to hide the container
            setIsEmpty(true);
          } else {
            setIsEmpty(false);
          }
        }
      });

      if (!window.gptServicesEnabled) {
        window.googletag.pubads().enableSingleRequest();
        window.googletag.pubads().collapseEmptyDivs(); // Enable global collapse support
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
      className={`flex justify-center items-center w-full my-6 border-gray-100 dark:border-gray-800 rounded-md bg-gray-50 dark:bg-gray-900 transition-all duration-300 ${isEmpty ? 'hidden border-none m-0 p-0 h-0 overflow-hidden' : 'border'}`}
      style={{
        minHeight: getMinHeight(),
        display: isEmpty ? 'none' : 'flex'
      }}
      data-umami-event={`${baseLabel}-ad`}
    />
  );
};

export default AdSlot;
