"use client";
import { useEffect, useRef } from "react";

export default function AdPlusVideo({ className = "" }) {
  const containerRef = useRef(null);
  
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Use Intersection Observer or requestIdleCallback to keep it non-blocking
    const timer = setTimeout(() => {
        if (containerRef.current && !containerRef.current.hasAttribute('data-loaded')) {
            containerRef.current.setAttribute('data-loaded', 'true');
            
            const script1 = document.createElement("script");
            script1.src = "https://cdn.ad.plus/player/adplus.js";
            script1.async = true;
            
            const script2 = document.createElement("script");
            script2.innerHTML = `
              (function(){
                var s = document.getElementById('playerProScript');
                if (s) {
                  window.playerPro = window.playerPro || [];
                  window.playerPro.push({
                    id: "z2I717k6zq5b",
                    after: s,
                    appParams: {
                      "C_NETWORK_CODE": "22883051288",
                      "C_WEBSITE": "beyondit.blog"
                    }
                  });
                }
              })();
            `;
            
            const sMarker = document.createElement("script");
            sMarker.id = "playerProScript";
            
            containerRef.current.appendChild(script1);
            containerRef.current.appendChild(sMarker);
            containerRef.current.appendChild(script2);
        }
    }, 1500); // delay loading slightly for lazy initialization

    return () => clearTimeout(timer);
  }, []);

  return <div ref={containerRef} className={`w-full flex justify-center my-8 ${className}`}></div>;
}
