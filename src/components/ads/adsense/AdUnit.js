// components/AdUnit.js
"use client";
import { useEffect } from "react";

export default function AdUnit({ slot, format = "auto", layout, style = {} }) {
  useEffect(() => {
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch (e) {
      console.error("Adsense error:", e);
    }
  }, []);

  return (
    <div className="flex justify-center w-full my-4">
      <ins
        className="adsbygoogle"
        style={{
          display: "block",
          width: "100%",
          maxWidth: "728px", // 👈 cap width for desktop
          margin: "0 auto", // 👈 ensure centered
          ...style,
        }}
        data-ad-client="ca-pub-7639947557992763"
        data-ad-slot={slot}
        data-ad-format={format}
        {...(layout ? { "data-ad-layout": layout } : {})}
      />
    </div>
  );
}
