"use client";
import { useEffect, useRef, useState } from "react";

export default function HeaderAd() {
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
    const baseSlotId = isMobile ? "div-gpt-ad-header-m" : "div-gpt-ad-header-d";
    const slotId = `${baseSlotId}-${uniqueId}`;
    const adUnitPath = isMobile 
      ? "/22883051288/ca-pub-1469539638475845-tag/HeaderSmall" 
      : "/22883051288/ca-pub-1469539638475845-tag/Header";
    const sizes = isMobile ? [[320, 100], [320, 50]] : [[970, 250], [970, 90], [728, 90]];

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
  }, [isMobile, uniqueId]);

  if (isMobile === null) {
      return <div className="w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px]" aria-hidden={true}></div>;
  }

  const baseSlotId = isMobile ? "div-gpt-ad-header-m" : "div-gpt-ad-header-d";
  const slotId = `${baseSlotId}-${uniqueId}`;
  const minW = isMobile ? "320px" : "728px";
  const minH = isMobile ? "50px" : "90px";

  return (
    <div className="w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px]" aria-hidden={true}>
      <div key={isMobile ? 'mobile' : 'desktop'} id={slotId} ref={adRef} style={{ minWidth: minW, minHeight: minH }}></div>
    </div>
  );
}
