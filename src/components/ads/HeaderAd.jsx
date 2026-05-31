"use client";
import { useEffect, useRef, useCallback } from "react";

// Global counter for unique IDs
let headerAdCounter = 0;

export default function HeaderAd() {
  const containerRef = useRef(null);
  const slotRef = useRef(null);
  const slotIdRef = useRef(`gpt-header-${++headerAdCounter}`);
  
  const loadAd = useCallback(() => {
    if (typeof window === "undefined") return;
    
    const slotId = slotIdRef.current;
    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const unitPath = isMobile
      ? "/22883051288/ca-pub-1469539638475845-tag/HeaderSmall" 
      : "/22883051288/ca-pub-1469539638475845-tag/Header";
    const sizes = isMobile ? [[320, 100], [320, 50]] : [[970, 250], [970, 90], [728, 90]];
    
    window.googletag = window.googletag || { cmd: [] };
    
    window.googletag.cmd.push(function() {
      try {
        // Check if div exists
        const div = document.getElementById(slotId);
        if (!div) {
          console.error('[HeaderAd] Div not found:', slotId);
          return;
        }
        
        // Destroy existing slot
        if (slotRef.current) {
          window.googletag.destroySlots([slotRef.current]);
          slotRef.current = null;
        }
        
        // Define slot
        const slot = window.googletag.defineSlot(unitPath, sizes, slotId);
        if (!slot) {
          console.error('[HeaderAd] defineSlot failed');
          return;
        }
        
        slotRef.current = slot;
        slot.addService(window.googletag.pubads());
        
        // Display
        window.googletag.display(slotId);
        console.log('[HeaderAd] Displayed:', slotId);
        
      } catch (e) {
        console.error('[HeaderAd] Error:', e);
      }
    });
  }, []);

  useEffect(() => {
    // Small delay to ensure DOM is ready
    const timer = setTimeout(loadAd, 100);
    
    return () => {
      clearTimeout(timer);
      if (slotRef.current && window.googletag) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([slotRef.current]);
        });
      }
    };
  }, [loadAd]);

  return (
    <div ref={containerRef} className="w-full flex justify-center my-4">
      <div id={slotIdRef.current} style={{ minWidth: 728, minHeight: 90 }} />
    </div>
  );
}
