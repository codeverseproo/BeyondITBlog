"use client";
import { useEffect, useRef, useState } from "react";

export default function InArticleAd({ index = 0, className = "" }) {
  const adRef = useRef(null);
  const [isMobile, setIsMobile] = useState(null);
  const [uniqueId] = useState(() => Math.random().toString(36).substring(2, 9));
  
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 767px)");
    setIsMobile(mql.matches);
    const handleResize = (e) => setIsMobile(e.matches);
    mql.addEventListener("change", handleResize);
    return () => mql.removeEventListener("change", handleResize);
  }, []);

  useEffect(() => {
    if (isMobile === null) return;
    
    let adSlot;
    const baseSlotId = isMobile ? "div-gpt-ad-1778226176953-0" : "div-gpt-ad-1778226131432-0";
    const slotId = `${baseSlotId}-${index}-${uniqueId}`;
    const adUnitPath = isMobile 
      ? "/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile" 
      : "/22883051288/ca-pub-1469539638475845-tag/In-Article";
    const sizes = isMobile ? ['fluid', [300, 250]] : [[300, 250], 'fluid', [336, 280]];

    if (typeof window !== "undefined" && adRef.current) {
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        const existingSlots = window.googletag.pubads().getSlots();
        const existingSlot = existingSlots.find(s => s.getSlotElementId() === slotId);

        if (existingSlot) {
            window.googletag.destroySlots([existingSlot]);
        }

        adSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);
        
        if (adSlot) {
          adSlot.addService(window.googletag.pubads());
          window.googletag.display(slotId);
          if (window.__tcfConsentReady) {
            window.googletag.pubads().refresh([adSlot]);
          }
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
  }, [isMobile, index, uniqueId]);

  if (isMobile === null) {
      return <div className={`w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`} aria-hidden={true}></div>;
  }

  const baseSlotId = isMobile ? "div-gpt-ad-1778226176953-0" : "div-gpt-ad-1778226131432-0";
  const slotId = `${baseSlotId}-${index}-${uniqueId}`;

  return (
    <div className={`w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`} aria-hidden={true}>
      <div key={isMobile ? `mob-${index}` : `desk-${index}`} id={slotId} ref={adRef} style={{ minWidth: "300px", minHeight: "250px" }}></div>
    </div>
  );
}
