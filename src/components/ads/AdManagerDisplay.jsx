"use client";
import { useEffect, useRef } from "react";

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
      size: [[320, 100], [336, 280], [300, 50], [300, 100], [1024, 768], [300, 250], [250, 250], [320, 50], 'fluid']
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
          adSlot.addService(window.googletag.pubads());
          window.googletag.display(slotId);
          window.googletag.pubads().refresh([adSlot]);
        }
      });
    }

    return () => {
      if (typeof window !== "undefined" && window.googletag && adSlot) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlot]);
        });
      }
    };
  }, [adType, idSuffix, slotId, adConfig]);

  return (
    <div className={`w-full flex justify-center text-center overflow-hidden ${className}`} aria-hidden={true}>
      <div id={slotId} ref={adRef} style={{ minWidth: "250px", minHeight: "50px" }}></div>
    </div>
  );
}
