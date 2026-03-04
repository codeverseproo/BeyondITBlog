"use client";
import { useEffect, useRef } from "react";

/**
 * DisplayAd - Render AdSense units based on placement index.
 * Index 1 corresponds to "Above Hero Image", returning slot 3161775252.
 * All other indexes (like 3 for sidebar/above TOC) return slot 5464504967.
 */
export default function DisplayAd({
  index = 1,
  className = "",
}) {
  const adRef = useRef(null);

  // Determine Ad Slot based on placement index
  const adSlot = index === 1 ? "3161775252" : "5464504967";

  useEffect(() => {
    // Only execute on client side after mount
    if (typeof window !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-adsbygoogle-status')) {
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (e) {
        console.error("AdSense Error:", e.message);
      }
    }
  }, []);

  return (
    <div className={`w-full text-center ${className}`} aria-hidden={true}>
      <ins
        ref={adRef}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client="ca-pub-7639947557992763"
        data-ad-slot={adSlot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
