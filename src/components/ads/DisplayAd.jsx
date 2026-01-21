"use client";
import { useEffect, useRef, useState } from "react";

/**
 * DisplayAd - Reusable component for Ad.Plus display ads
 * 
 * @param {string} size - Ad size (e.g., "300x250", "728x90", "970x250")
 * @param {number} index - Unique index for same-size ads on the same page
 * @param {string} className - Additional CSS classes
 */
export default function DisplayAd({
    size = "300x250",
    index = 1,
    className = ""
}) {
    const [width, height] = size.split('x').map(Number);
    const [adId] = useState(`${size}-${index}`);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isEmpty, setIsEmpty] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {
        if (typeof window === "undefined" || !window.googletag) return;

        let slot;

        googletag.cmd.push(function () {
            // Define slot
            slot = googletag
                .defineSlot(
                    `/21849154601,22883051288/Ad.Plus-${size}`,
                    [width, height],
                    adId
                )
                .addService(googletag.pubads());

            // Listen for render events
            googletag.pubads().addEventListener('slotRenderEnded', function (event) {
                if (event.slot === slot) {
                    setIsEmpty(event.isEmpty);
                    if (!event.isEmpty) {
                        setIsLoaded(true);
                    }
                }
            });

            // Services already enabled in layout.js, just display
            googletag.display(adId);

            // Critical for SPA: Force refresh to fetch new ad
            googletag.pubads().refresh([slot]);
        });

        // Cleanup on unmount (SPA Navigation)
        return () => {
            googletag.cmd.push(function () {
                if (slot) {
                    googletag.destroySlots([slot]);
                }
            });
        };
    }, [adId, size, width, height]);

    // Don't render container if ad is empty
    if (isEmpty) {
        return null;
    }

    return (
        <div
            ref={containerRef}
            className={`flex justify-center items-center my-6 ${className}`}
            style={{
                minHeight: `${height}px`, // Reserve height immediately
                width: '100%',
            }}
        >
            <div id={adId} style={{ width: `${width}px`, height: `${height}px` }} />
        </div>
    );
}
