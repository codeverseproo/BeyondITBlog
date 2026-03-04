"use client";
import { useEffect, useRef } from "react";

/**
 * AdDisplay - Dynamic AdSense Component
 * 
 * @param {string} type - Ad placement type: 'banner-top', 'in-article', 'sidebar'
 * @param {boolean} isAboveFold - Whether ad is above the fold (loads immediately)
 */
export default function AdDisplay({ type = "in-article", isAboveFold = false }) {
    const adRef = useRef(null);

    // Map to specific ad slots based on type.
    // The user requested slot "5464504967" for generic article/TOC placements. 
    // If the type is 'banner-top', we'll use the hero slot "3161775252".
    const adSlot = type === "banner-top" ? "3161775252" : "5464504967";

    useEffect(() => {
        if (typeof window !== "undefined" && adRef.current && !adRef.current.hasAttribute('data-adsbygoogle-status')) {
            try {
                (window.adsbygoogle = window.adsbygoogle || []).push({});
            } catch (e) {
                console.error("AdSense Error:", e.message);
            }
        }
    }, [type]);

    return (
        <div className="w-full my-8 text-center" aria-hidden={true}>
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
