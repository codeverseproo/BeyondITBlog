"use client";
import { useEffect, useRef, useId } from "react";

export default function InArticleAd({ index = 0, className = "" }) {
  const adRef = useRef(null);
  const containerRef = useRef(null);
  const reactId = useId();
  const slotId = `div-gpt-ad-article-${index}-${reactId.replace(/:/g, '')}`;
  
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!adRef.current) return;
    
    window.googletag = window.googletag || { cmd: [] };
    
    // Detect mobile
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    
    const adUnitPath = isMobile 
      ? "/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile" 
      : "/22883051288/ca-pub-1469539638475845-tag/In-Article";
    
    const sizes = isMobile ? [[300, 250], 'fluid'] : ['fluid', [336, 280], [300, 250]];

    // Define slot in cmd queue
    window.googletag.cmd.push(function() {
      try {
        // Check for existing slot
        const existingSlots = window.googletag.pubads().getSlots();
        const existingSlot = existingSlots.find(s => s.getSlotElementId() === slotId);

        if (existingSlot) {
          window.googletag.destroySlots([existingSlot]);
        }

        const adSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);
        
        if (!adSlot) {
          console.error('[InArticleAd] Failed to define slot:', slotId);
          return;
        }
        
        adSlot.addService(window.googletag.pubads());
        
        console.log('[InArticleAd] Slot defined:', slotId);
      } catch (err) {
        console.error('[InArticleAd] Error defining slot:', err);
      }
    });
    
    // Call display separately
    window.googletag.cmd.push(function() {
      try {
        window.googletag.display(slotId);
        console.log('[InArticleAd] Display called for:', slotId);
      } catch (err) {
        console.error('[InArticleAd] Error in display:', err);
      }
    });

    return () => {
      // Cleanup
      window.googletag?.cmd?.push?.(() => {
        try {
          const slots = window.googletag.pubads().getSlots();
          const slot = slots.find(s => s.getSlotElementId() === slotId);
          if (slot) {
            window.googletag.destroySlots([slot]);
          }
        } catch (e) {
          console.error('[InArticleAd] Cleanup error:', e);
        }
      });
    };
  }, [index, slotId]);

  return (
    <div ref={containerRef} className={`w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`} aria-hidden={true}>
      <div id={slotId} ref={adRef} style={{ minWidth: "300px", minHeight: "250px" }}></div>
    </div>
  );
}
