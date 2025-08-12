"use client";
import { useEffect, useRef } from "react";

const AdBanner = () => {
  const adRef = useRef(null);

  useEffect(() => {
    try {
      if (typeof window !== "undefined" && window.adsbygoogle && adRef.current) {
        window.adsbygoogle.push({});
      }
    } catch (e) {
      console.error("AdSense error:", e);
    }
  }, []);

  return (
    <div
      className="
        my-5
        p-4
        border border-gray-200
        rounded-md
        text-center
        bg-gray-50
        shadow-sm
      "
    >
      <p
        className="
          text-xs
          text-gray-600
          mb-2
          uppercase
          tracking-wide
        "
      >
        Advertisement
      </p>

      {/* Google AdSense Script */}
      <script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7639947557992763"
        crossOrigin="anonymous"
      ></script>

      {/* AdSense Container */}
      <ins
        className="adsbygoogle"
        style={{ display: "block", textAlign: "center" }}
        data-ad-layout="in-article"
        data-ad-format="fluid"
        data-ad-client="ca-pub-7639947557992763"
        data-ad-slot="3037914578"
        ref={adRef}
      ></ins>
    </div>
  );
};

export default AdBanner;
