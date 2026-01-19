"use client";
import { useEffect, useRef } from "react";

export default function AdPlusPlayer() {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!window.playerPro) {
      window.playerPro = [];
    }

    // Only inject once
    if (!document.getElementById("adplus-script")) {
      const script = document.createElement("script");
      script.id = "adplus-script";
      script.src = "https://cdn.ad.plus/player/adplus.js";
      script.async = true;

      // Once loaded, push the ad config
      script.onload = () => {
        if (containerRef.current) {
          window.playerPro.push({
            id: "z2I717k6zq5b",
            after: containerRef.current,
            appParams: {
              C_NETWORK_CODE: "22883051288",
              C_WEBSITE: "beyondit.blog",
            },
          });
        }
      };

      document.body.appendChild(script);
    } else {
      // Script already exists, just push ad
      if (containerRef.current) {
        window.playerPro.push({
          id: "z2I717k6zq5b",
          after: containerRef.current,
          appParams: {
            C_NETWORK_CODE: "22883051288",
            C_WEBSITE: "beyondit.blog",
          },
        });
      }
    }
  }, []);

  return (
    <div className="w-full flex justify-center py-4">
      <div ref={containerRef}></div>
    </div>
  );
}
