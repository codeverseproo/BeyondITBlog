"use client";
import { useEffect, useRef } from "react";

/**
 * AdManagerDisplay - Render generic GPT display units based on adType with responsive size mapping.
 */
export default function AdManagerDisplay({
  adType = "in-article-content",
  idSuffix = "1",
  className = "",
}) {
  const adRef = useRef(null);
  const slotId = `div-gpt-ad-${adType}-${idSuffix}`;

  const adMap = {
    "banner-leaderboard": {
      path: "/22883051288/banner-leaderboard",
      size: [[970, 250], [970, 90], [728, 90]],
      sizeMapping: [
        { viewport: [1024, 0], sizes: [[970, 250], [970, 90], [728, 90]] },
        { viewport: [768, 0], sizes: [[728, 90]] },
        { viewport: [0, 0], sizes: [] } // Hide on mobile screens
      ]
    },
    "banner-rectangle": {
      path: "/22883051288/banner-rectangle",
      size: [[336, 280], [300, 250]],
      sizeMapping: [
        { viewport: [350, 0], sizes: [[336, 280], [300, 250]] },
        { viewport: [0, 0], sizes: [[300, 250]] } // Fallback strictly to 300x250 for small screens
      ]
    },
    "banner-sidebar": {
      path: "/22883051288/banner-sidebar",
      size: [[300, 600], [160, 600]]
      // Generally sidebar drops down on mobile or hidden, standard sizes
    },
    "in-article-content": {
      path: "/22883051288/in-article-content",
      size: [[300, 250], 'fluid']
    }
  };

  const adConfig = adMap[adType] || adMap["in-article-content"];

  useEffect(() => {
    let adSlot;
    if (typeof window !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-ad-loaded')) {
      adRef.current.setAttribute('data-ad-loaded', 'true');
      
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        adSlot = window.googletag.defineSlot(adConfig.path, adConfig.size, slotId);
        
        // Apply responsive size mapping if defined
        if (adConfig.sizeMapping) {
          const mapping = window.googletag.sizeMapping();
          adConfig.sizeMapping.forEach(m => mapping.addSize(m.viewport, m.sizes));
          adSlot.defineSizeMapping(mapping.build());
        }

        adSlot.addService(window.googletag.pubads());
        window.googletag.display(slotId);
        
        // Wait and refresh safely since we use Single Request Architecture
        setTimeout(() => {
           if (window.googletag && window.googletag.pubads) {
               window.googletag.pubads().refresh([adSlot]);
           }
        }, 50);
      });
    }

    return () => {
      // Clean up the slot when unmounting to prevent memory leaks and slot duplication issues if navigating via next/link
      if (typeof window !== "undefined" && window.googletag && adSlot) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlot]);
        });
      }
    };
  }, [adType, idSuffix, slotId, adConfig]);

  return (
    <div className={`w-full flex justify-center text-center overflow-hidden ${className}`} aria-hidden={true}>
      <div id={slotId} ref={adRef}></div>
    </div>
  );
}
