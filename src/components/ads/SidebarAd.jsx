"use client";
import { useEffect, useRef, useState } from "react";

export default function SidebarAd() {
  const adRef = useRef(null);
  const containerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [adBlockerDetected, setAdBlockerDetected] = useState(false);
  const [uniqueId] = useState(() => Math.random().toString(36).substring(2, 9));

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lazy loading for sidebar
  useEffect(() => {
    if (!containerRef.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
          }
        });
      },
      { rootMargin: "200px" }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // Check for ad blocker
  useEffect(() => {
    const checkAdBlocker = async () => {
      try {
        await fetch("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js", {
          method: "HEAD",
          mode: "no-cors",
        });
        setAdBlockerDetected(false);
      } catch (e) {
        setAdBlockerDetected(true);
      }
    };
    checkAdBlocker();
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!isVisible) return;
    if (adBlockerDetected) return;

    let adSlot;
    const slotId = `div-gpt-ad-sidebar-${uniqueId}`;
    const adUnitPath = "/22883051288/ca-pub-1469539638475845-tag/Sidebar";
    const sizes = [[300, 600], [300, 250], [160, 600]];

    if (typeof window !== "undefined" && adRef.current) {
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        try {
          // Check for existing slot
          const existingSlots = window.googletag.pubads().getSlots();
          const existingSlot = existingSlots.find((s) => s.getSlotElementId() === slotId);

          if (existingSlot) {
            window.googletag.destroySlots([existingSlot]);
          }

          // Define slot
          adSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);

          if (adSlot) {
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
            
            // DISPLAY - This triggers the ad fetch
            window.googletag.display(slotId);
            
            console.log('[SidebarAd] Ad slot defined and displayed:', slotId);
          }
        } catch (err) {
          console.error('[SidebarAd] Error:', err);
        }
      });
    }

    return () => {
      if (typeof window !== "undefined" && window.googletag && adSlot) {
        window.googletag.cmd.push(() => {
          try {
            window.googletag.destroySlots([adSlot]);
          } catch (e) {
            console.error('[SidebarAd] Cleanup error:', e);
          }
        });
      }
    };
  }, [mounted, uniqueId, isVisible, adBlockerDetected]);

  // Ad blocker fallback
  if (adBlockerDetected) {
    return (
      <div 
        ref={containerRef}
        className="w-full flex justify-center text-center overflow-hidden min-h-[250px] items-center"
      >
        <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded">
          Support our content
        </div>
      </div>
    );
  }

  if (!mounted) {
    return (
      <div
        ref={containerRef}
        className="w-full flex justify-center text-center overflow-hidden min-h-[250px]"
        aria-hidden={true}
      />
    );
  }

  const slotId = `div-gpt-ad-sidebar-${uniqueId}`;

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
