"use client";
import Script from "next/script";
import { useRef, useId } from "react";

export default function AdPlusVideoUnit() {
  const containerRef = useRef(null);
  const uniqueId = useId();

  return (
    <div
      ref={containerRef}
      className="w-full max-w-2xl mx-auto my-8"
      aria-hidden="true"
      data-ad-unit="adplus-video"
    >
      <Script
        id={`adplus-player-${uniqueId}`}
        src="https://cdn.ad.plus/player/adplus.js"
        strategy="lazyOnload"
      />
      <Script
        id={`adplus-video-init-${uniqueId}`}
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            (function(){
              var s = document.querySelector('[data-ad-unit="adplus-video"]');
              if (!s) return;
              (playerPro = window.playerPro || []).push({
                id: "z2I717k6zq5b",
                after: s,
                appParams: {
                  "C_NETWORK_CODE": "22883051288",
                  "C_WEBSITE": "beyondit.blog"
                }
              });
            })();
          `
        }}
      />
    </div>
  );
}
