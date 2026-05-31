"use client";
import { useEffect, useRef, useState } from "react";

export default function InArticleAd({ index = 0, className = "" }) {
  const adRef = useRef(null);
  const containerRef = useRef(null);
  const [isMobile, setIsMobile] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [adBlockerDetected, setAdBlockerDetected] = useState(false);
  const [uniqueId] = useState(() => Math.random().toString(36).substring(2, 9));
  
  useEffect(() => {
    const mql = window.matchMedia("(max-width: 767px)");
    setIsMobile(mql.matches);
    const handleResize = (e) => setIsMobile(e.matches);
    mql.addEventListener("change", handleResize);
    return () => mql.removeEventListener("change", handleResize);
  }, []);

  // Lazy loading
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
      { rootMargin: "100px" }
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
    if (isMobile === null) return;
    if (!isVisible) return;
    if (adBlockerDetected) return;
    
    let adSlot;
    const slotId = isMobile 
      ? `div-gpt-ad-article-m-${index}-${uniqueId}` 
      : `div-gpt-ad-article-d-${index}-${uniqueId}`;
    const adUnitPath = isMobile 
      ? "/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile" 
      : "/22883051288/ca-pub-1469539638475845-tag/In-Article";
    const sizes = isMobile ? [[300, 250], 'fluid'] : ['fluid', [336, 280], [300, 250]];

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
                  'event_label': `in_article_${index}`
                });
              }
            });
            
            // DISPLAY - This triggers the ad fetch
            window.googletag.display(slotId);
            
            console.log('[InArticleAd] Ad slot defined and displayed:', slotId);
          }
        } catch (err) {
          console.error('[InArticleAd] Error:', err);
        }
      });
    }

    return () => {
      if (typeof window !== "undefined" && window.googletag && adSlot) {
        window.googletag.cmd.push(() => {
          try {
            window.googletag.destroySlots([adSlot]);
          } catch (e) {
            console.error('[InArticleAd] Cleanup error:', e);
          }
        });
      }
    };
  }, [isMobile, index, uniqueId, isVisible, adBlockerDetected]);

  // Ad blocker fallback
  if (adBlockerDetected) {
    return (
      <div 
        ref={containerRef}
        className={`w-full flex justify-center text-center overflow-hidden min-h-[250px] items-center ${className}`}
      >
        <div className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded">
          Support our content
        </div>
      </div>
    );
  }

  if (isMobile === null) {
      return <div ref={containerRef} className={`w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`} aria-hidden={true}></div>;
  }

  const slotId = isMobile 
      ? `div-gpt-ad-article-m-${index}-${uniqueId}` 
      : `div-gpt-ad-article-d-${index}-${uniqueId}`;

  return (
    <div ref={containerRef} className={`w-full flex justify-center text-center overflow-hidden min-h-[250px] ${className}`} aria-hidden={true}>
      <div key={isMobile ? `mob-${index}` : `desk-${index}`} id={slotId} ref={adRef} style={{ minWidth: "300px", minHeight: "250px" }}></div>
    </div>
  );
}
