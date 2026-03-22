"use client";
import { useEffect, useRef } from "react";

/**
 * AdPlusDisplay - Render Ad.Plus specific display units based on adType.
 */
export default function AdPlusDisplay({
  adType = "300x250",
  idSuffix = "1",
  className = "",
  width,
  height,
}) {
  const adRef = useRef(null);
  const slotId = `${adType}-${idSuffix}`;

  const adMap = {
    "300x250": { path: "/21849154601,22883051288/Ad.Plus-300x250", size: [300, 250] },
    "300x600": { path: "/21849154601,22883051288/Ad.Plus-300x600", size: [300, 600] },
    "728x90": { path: "/21849154601,22883051288/Ad.Plus-728x90", size: [728, 90] },
    "970x250": { path: "/21849154601,22883051288/Ad.Plus-970x250", size: [970, 250] },
    "970x90": { path: "/21849154601,22883051288/Ad.Plus-970x90", size: [970, 90] },
    "customPause": { path: "/21849154601,22883051288/Ad.Plus-Pause-300x250", size: [300, 250] }
  };

  const adConfig = adMap[adType] || adMap["300x250"];
  const finalWidth = width || adConfig.size[0];
  const finalHeight = height || adConfig.size[1];

  useEffect(() => {
    let adSlot;
    if (typeof window !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-ad-loaded')) {
      adRef.current.setAttribute('data-ad-loaded', 'true');
      
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        // Double check if slot is already defined to prevent GPT errors
        if (adType === 'customPause') {
           adSlot = window.googletag.defineSlot(adConfig.path, [finalWidth, finalHeight], slotId).addService(window.googletag.pubads());
           adSlot.setConfig({contentPause: true});
        } else {
           adSlot = window.googletag.defineSlot(adConfig.path, [finalWidth, finalHeight], slotId).addService(window.googletag.pubads());
        }
        window.googletag.enableServices();
        window.googletag.display(slotId);
        // Force refresh for dynamically injected slots to fix first-load issues in SRA (Single Request Architecture)
        window.googletag.pubads().refresh([adSlot]);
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
  }, []);

  return (
    <div className={`w-full flex justify-center text-center my-4 ${className}`} aria-hidden={true}>
      <div id={slotId} ref={adRef}></div>
    </div>
  );
}
