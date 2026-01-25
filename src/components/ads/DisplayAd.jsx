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
    className = "",
    enableRefresh = true,
    refreshInterval = 300000 // 300 seconds (5 mins)
}) {
    const [width, height] = size.split('x').map(Number);
    const [adId] = useState(`${size}-${index}`);
    const [isValid, setIsValid] = useState(true); // Track if ad is valid/filled
    const containerRef = useRef(null);
    const [isViewable, setIsViewable] = useState(false);
    const slotRef = useRef(null); // Keep track of the GPT slot object

    useEffect(() => {
        if (typeof window === "undefined" || !window.googletag) return;

        let slot;

        googletag.cmd.push(function () {
            // Destroy existing slot if any to prevent duplicates on re-renders (though useEffect cleanup handles this, safety check)
            const existingSlot = googletag.pubads().getSlots().find(s => s.getSlotElementId() === adId);
            if (existingSlot) {
                googletag.destroySlots([existingSlot]);
            }

            // Define slot
            slot = googletag
                .defineSlot(
                    `/21849154601,22883051288/Ad.Plus-${size}`,
                    [width, height],
                    adId
                )
                .addService(googletag.pubads());

            slotRef.current = slot;

            // Listen for render events
            googletag.pubads().addEventListener('slotRenderEnded', function (event) {
                if (event.slot === slot) {
                    if (event.isEmpty) {
                        setIsValid(false);
                    } else {
                        setIsValid(true);
                    }
                }
            });

            // Services already enabled in layout.js, just display
            googletag.display(adId);

            // Fetch ad
            googletag.pubads().refresh([slot]);
        });

        // Cleanup on unmount (SPA Navigation)
        return () => {
            googletag.cmd.push(function () {
                if (slot) {
                    googletag.destroySlots([slot]);
                }
            });
            slotRef.current = null;
        };
    }, [adId, size, width, height]);

    // Intersection Observer for Viewability tracking
    useEffect(() => {
        if (!enableRefresh || !containerRef.current) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    setIsViewable(entry.isIntersecting);
                });
            },
            { threshold: 0.5 } // 50% persistent visibility required
        );

        observer.observe(containerRef.current);

        return () => observer.disconnect();
    }, [enableRefresh]);

    // Smart Refresh Logic
    useEffect(() => {
        if (!enableRefresh || !isViewable || !isValid || !slotRef.current) return;

        const intervalId = setInterval(() => {
            if (window.googletag && slotRef.current) {
                // console.log(`Refreshing ad ${adId} for higher revenue...`);
                googletag.pubads().refresh([slotRef.current]);
            }
        }, refreshInterval);

        return () => clearInterval(intervalId);
    }, [enableRefresh, isViewable, isValid, refreshInterval, adId]);

    // Don't render container if ad is explicitly empty (though we keep space to minimize shifting if it refills)
    // Actually, for maximize revenue, we might want to keep the slot to try again, but if it came back empty, 
    // it's cleaner to collapse or show a backup. For this task, we'll hide if empty.
    if (!isValid) {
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
