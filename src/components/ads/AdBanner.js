"use client";
import { useEffect, useRef, useState } from "react";

const AdBanner = ({ isAboveFold = false }) => {
  const adRef = useRef(null);
  const [isVisible, setIsVisible] = useState(isAboveFold);

  useEffect(() => {
    // Lazy load ads below the fold
    if (!isAboveFold && adRef.current) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setIsVisible(true);
              observer.disconnect();
            }
          });
        },
        { rootMargin: "200px" } // Load 200px before ad comes into view
      );

      observer.observe(adRef.current);
      return () => observer.disconnect();
    }
  }, [isAboveFold]);

  useEffect(() => {
    if (isVisible) {
      try {
        if (typeof window !== "undefined" && window.adsbygoogle && adRef.current) {
          window.adsbygoogle.push({});
        }
      } catch (e) {
        console.error("AdSense error:", e);
      }
    }
  }, [isVisible]);

  return (
    <div
      ref={adRef}
      className="my-5 p-4 border border-gray-200 dark:border-gray-700 rounded-md text-center bg-gray-50 dark:bg-gray-800 shadow-sm"
      style={{
        minHeight: "280px", // Explicit height to prevent CLS (Wayfair case study)
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <p className="text-xs text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wide">
        Advertisement
      </p>

      {/* AdSense Container - Only render when visible */}
      {isVisible && (
        <ins
          className="adsbygoogle"
          style={{ display: "block", textAlign: "center" }}
          data-ad-layout="in-article"
          data-ad-format="fluid"
          data-ad-client="ca-pub-7639947557992763"
          data-ad-slot="3037914578"
        ></ins>
      )}
    </div>
  );
};

export default AdBanner;
