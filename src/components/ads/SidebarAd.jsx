"use client";
import { useEffect, useRef, useId } from "react";

export default function SidebarAd() {
  const adRef = useRef(null);
  const containerRef = useRef(null);
  const reactId = useId();
  const slotId = `div-gpt-ad-sidebar-${reactId.replace(/:/g, '')}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!adRef.current) return;

    window.googletag = window.googletag || { cmd: [] };
    
    const adUnitPath = "/22883051288/ca-pub-1469539638475845-tag/Sidebar";
    const sizes = [[300, 600], [300, 250], [160, 600]];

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
          console.error('[SidebarAd] Failed to define slot:', slotId);
          return;
        }
        
        adSlot.addService(window.googletag.pubads());
        
        // Viewability tracking
        window.googletag.pubads().addEventListener('impressionViewable', function(event) {
          if (event.slot === adSlot && window.gtag) {
            window.gtag('event', 'ad_viewable', {
              'event_category': 'ads',
              'event_label': 'sidebar'
            });
          }
        });
        
        console.log('[SidebarAd] Slot defined:', slotId);
      } catch (err) {
        console.error('[SidebarAd] Error defining slot:', err);
      }
    });
    
    // Call display separately
    window.googletag.cmd.push(function() {
      try {
        window.googletag.display(slotId);
        console.log('[SidebarAd] Display called for:', slotId);
      } catch (err) {
        console.error('[SidebarAd] Error in display:', err);
      }
    });

    return () => {
      window.googletag?.cmd?.push?.(() => {
        try {
          const slots = window.googletag.pubads().getSlots();
          const slot = slots.find(s => s.getSlotElementId() === slotId);
          if (slot) {
            window.googletag.destroySlots([slot]);
          }
        } catch (e) {
          console.error('[SidebarAd] Cleanup error:', e);
        }
      });
    };
  }, [slotId]);

  return (
    <div
      ref={containerRef}
      className="w-full flex justify-center text-center overflow-hidden min-h-[250px] bg-dark/5 dark:bg-light/5 rounded-3xl border border-dark/10 dark:border-light/10"
      aria-hidden={true}
    >
      <div
        id={slotId}
        ref={adRef}
        style={{ minWidth: "300px", minHeight: "250px" }}
      />
    </div>
  );
}
