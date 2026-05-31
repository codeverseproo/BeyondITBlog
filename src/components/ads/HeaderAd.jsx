"use client";
import { useEffect, useRef, useState } from "react";

export default function HeaderAd() {
  const adRef = useRef(null);
  const containerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [adBlockerDetected, setAdBlockerDetected] = useState(false);
  const [uniqueId] = useState(() => Math.random().toString(36).substring(2, 9));
  
  useEffect(() => {
    setMounted(true);
    const mql = window.matchMedia("(max-width: 767px)");
    setIsMobile(mql.matches);
    const handleResize = (e) => setIsMobile(e.matches);
    mql.addEventListener("change", handleResize);
    return () => mql.removeEventListener("change", handleResize);
  }, []);

  // Lazy loading with IntersectionObserver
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
      { rootMargin: "50px" }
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
    if (!mounted || !isVisible) return;
    if (adBlockerDetected) return;
    
    let adSlot;
    const slotId = isMobile ? `div-gpt-ad-header-m-${uniqueId}` : `div-gpt-ad-header-d-${uniqueId}`;
    const adUnitPath = isMobile 
      ? "/22883051288/ca-pub-1469539638475845-tag/HeaderSmall" 
      : "/22883051288/ca-pub-1469539638475845-tag/Header";
    const sizes = isMobile ? [[320, 100], [320, 50]] : [[970, 250], [970, 90], [728, 90]];

    if (typeof window !== "undefined" && adRef.current) {
      window.googletag = window.googletag || { cmd: [] };
      
      window.googletag.cmd.push(() => {
        try {
          // Check for existing slot
          const existingSlots = window.googletag.pubads().getSlots();
          const existingSlot = existingSlots.find(s => s.getSlotElementId() === slotId);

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
                  'event_label': adUnitPath
                });
              }
            });
            
            // DISPLAY - This triggers the ad fetch with enableSingleRequest
            window.googletag.display(slotId);
            
            console.log('[HeaderAd] Ad slot defined and displayed:', slotId);
          }
        } catch (err) {
          console.error('[HeaderAd] Error:', err);
        }
      });
    }

    return () => {
      if (typeof window !== "undefined" && window.googletag && adSlot) {
        window.googletag.cmd.push(() => {
          try {
            window.googletag.destroySlots([adSlot]);
          } catch (e) {
            console.error('[HeaderAd] Cleanup error:', e);
          }
        });
      }
    };
  }, [mounted, isMobile, uniqueId, isVisible, adBlockerDetected]);

  // Ad blocker fallback
  if (adBlockerDetected) {
    return (
      <div 
        ref={containerRef}
        className="w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px] items-center"
      >
        <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded">
          Support our content
        </div>
      </div>
    );
  }

  if (!mounted) {
    return <div ref={containerRef} className="w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px]" aria-hidden={true}></div>;
  }

  const slotId = isMobile ? `div-gpt-ad-header-m-${uniqueId}` : `div-gpt-ad-header-d-${uniqueId}`;
  const minW = isMobile ? "320px" : "728px";
  const minH = isMobile ? "50px" : "90px";

  return (
    <div ref={containerRef} className="w-full flex justify-center text-center overflow-hidden my-4 min-h-[100px] md:min-h-[250px]" aria-hidden={true}>
      <div key={isMobile ? 'mobile' : 'desktop'} id={slotId} ref={adRef} style={{ minWidth: minW, minHeight: minH }}></div>
    </div>
  );
}
