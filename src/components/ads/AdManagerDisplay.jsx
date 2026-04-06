"use client";
import { useEffect, useRef } from "react";

/**
 * AdManagerDisplay - Render generic GPT display units based on adType with responsive size mapping.
 */
export default function AdManagerDisplay({
  adType = "Display",
  idSuffix = "1",
  className = "",
  idOverride,
}) {
  const adRef = useRef(null);
  const slotId = idOverride || `div-gpt-ad-${adType}-${idSuffix}`;

  const adMap = {
    "Display": {
      path: "/22883051288/Display",
      size: [[300, 100], [1024, 768], [300, 250], [336, 280], 'fluid', [250, 250], [320, 50], [320, 100], [300, 50]]
    }
  };

  const adConfig = adMap[adType] || adMap["Display"];

  useEffect(() => {
    let adSlot;
    if (typeof window !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-ad-loaded')) {
      adRef.current.setAttribute('data-ad-loaded', 'true');
      
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        const existingSlots = window.googletag.pubads().getSlots();
        const existingSlot = existingSlots.find(s => s.getSlotElementId() === slotId);

        if (existingSlot) {
            window.googletag.destroySlots([existingSlot]);
        }

        adSlot = window.googletag.defineSlot(adConfig.path, adConfig.size, slotId);
        
        if (adSlot) {
          // Apply responsive size mapping if defined
          if (adConfig.sizeMapping) {
            const mapping = window.googletag.sizeMapping();
            adConfig.sizeMapping.forEach(m => mapping.addSize(m.viewport, m.sizes));
            adSlot.defineSizeMapping(mapping.build());
          }

          adSlot.addService(window.googletag.pubads());
          window.googletag.display(slotId);
          
          // Fetch ad explicitely
          window.googletag.pubads().refresh([adSlot]);
        } else {
           console.warn(`[GPT] Warning: Could not create slot for ID ${slotId}.`);
        }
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
