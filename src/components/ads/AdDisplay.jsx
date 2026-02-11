"use client";
import { useEffect, useRef, useState } from "react";
import { initializeSignals } from "@/src/utils/SignalManager";

/**
 * AdDisplay - Dynamic Ad Component
 * Automatically selects optimal ad size based on viewport width
 * 
 * @param {string} type - Ad placement type: 'banner-top', 'in-article', 'sidebar'
 * @param {boolean} isAboveFold - Whether ad is above the fold (loads immediately)
 */
export default function AdDisplay({ type = "in-article", isAboveFold = false }) {
    const containerRef = useRef(null);
    const slotRef = useRef(null);
    const [isVisible, setIsVisible] = useState(isAboveFold);
    const [isEmpty, setIsEmpty] = useState(false);
    const [hasRendered, setHasRendered] = useState(false);
    const [uniqueId, setUniqueId] = useState("");
    const isInitialized = useRef(false);

    // Get ad configuration based on type and viewport width
    const getAdConfig = (width) => {
        if (type === "banner-top") {
            if (width >= 1024) {
                return { path: "/21849154601,22883051288/Ad.Plus-970x250", sizes: [[970, 250], [728, 90]], minHeight: "250px" };
            } else if (width >= 768) {
                return { path: "/21849154601,22883051288/Ad.Plus-728x90", sizes: [[728, 90], [336, 280]], minHeight: "90px" };
            } else {
                return { path: "/21849154601,22883051288/Ad.Plus-320x100", sizes: [[320, 100], [300, 100]], minHeight: "100px" };
            }
        } else if (type === "in-article") {
            if (width >= 1024) {
                return { path: "/21849154601,22883051288/Ad.Plus-728x90", sizes: [[728, 90], [336, 280], [300, 250]], minHeight: "90px" };
            } else if (width >= 768) {
                return { path: "/21849154601,22883051288/Ad.Plus-336x280", sizes: [[336, 280], [300, 250]], minHeight: "280px" };
            } else {
                return { path: "/21849154601,22883051288/Ad.Plus-300x250", sizes: [[300, 250], [336, 280]], minHeight: "250px" };
            }
        } else if (type === "sidebar") {
            return { path: "/21849154601,22883051288/Ad.Plus-300x600", sizes: [[300, 600]], minHeight: "600px" };
        }
        // Default fallback
        return { path: "/21849154601,22883051288/Ad.Plus-300x250", sizes: [[300, 250]], minHeight: "250px" };
    };

    // Initialize unique ID on client side only
    useEffect(() => {
        if (!isInitialized.current) {
            setUniqueId(`div-gpt-ad-${type}-${Math.random().toString(36).substr(2, 9)}`);
            isInitialized.current = true;
        }
    }, [type]);

    // Lazy loading for below-fold ads
    useEffect(() => {
        if (!isAboveFold && containerRef.current) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            setIsVisible(true);
                            observer.disconnect();
                        }
                    });
                },
                { rootMargin: "200px" }
            );

            observer.observe(containerRef.current);
            return () => observer.disconnect();
        }
    }, [isAboveFold]);

    // Define and display ad slot
    useEffect(() => {
        if (!isVisible || !uniqueId || typeof window === "undefined" || !window.googletag) return;

        const width = window.innerWidth;
        const config = getAdConfig(width);

        window.googletag.cmd.push(() => {
            // Destroy existing slot if it exists
            if (slotRef.current) {
                window.googletag.destroySlots([slotRef.current]);
            }

            // Define new slot
            const slot = window.googletag.defineSlot(
                config.path,
                config.sizes,
                uniqueId
            );

            if (slot) {
                slot.addService(window.googletag.pubads());

                // Listen for render events
                window.googletag.pubads().addEventListener("slotRenderEnded", (event) => {
                    if (event.slot === slot) {
                        setIsEmpty(event.isEmpty);
                        if (!event.isEmpty) {
                            setHasRendered(true);
                        }
                    }
                });

                if (!window.gptServicesEnabled) {
                    window.googletag.pubads().enableSingleRequest();
                    window.googletag.pubads().collapseEmptyDivs();
                    window.googletag.enableServices();
                    window.gptServicesEnabled = true;
                }

                window.googletag.display(uniqueId);
                slotRef.current = slot;
            }
        });

        // Cleanup on unmount
        return () => {
            if (slotRef.current && window.googletag) {
                window.googletag.cmd.push(() => {
                    window.googletag.destroySlots([slotRef.current]);
                });
            }
        };
    }, [isVisible, type, uniqueId]);

    const config = getAdConfig(typeof window !== "undefined" ? window.innerWidth : 1024);

    // Don't show container if ad is empty
    if (isEmpty) {
        return null;
    }

    // Don't render anything until uniqueId is set and ad has loaded, but keep space reserved
    if (!uniqueId || !hasRendered) {
        return (
            <div
                ref={containerRef}
                className="w-full my-6 flex justify-center items-center"
                style={{
                    minHeight: config.minHeight,
                }}
            >
                {uniqueId && (
                    <div
                        id={uniqueId}
                        style={{ opacity: 0, position: "absolute" }}
                        data-umami-event={`${type}-ad`}
                    />
                )}
            </div>
        );
    }

    return (
        <div
            ref={containerRef}
            className="w-full my-6"
            style={{
                minHeight: config.minHeight,
            }}
        >
            {/* Ad container - visible after successful render */}
            <div
                id={uniqueId}
                className="flex justify-center items-center w-full h-full"
                style={{
                    minHeight: config.minHeight,
                }}
                data-umami-event={`${type}-ad`}
            />
        </div>
    );
}
