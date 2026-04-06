'use client';

import { useEffect, useRef, useState } from 'react';

const SmartAd = ({ slotId, width, height, adUnitPath }) => {
    const adRef = useRef(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    const viewTimeRef = useRef(0);
    const intervalRef = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        if (!isLoaded) {
                            setIsLoaded(true);
                            loadAd();
                        }
                        setIsVisible(true);
                    } else {
                        setIsVisible(false);
                    }
                });
            },
            { rootMargin: '200px' }
        );

        if (adRef.current) {
            observer.observe(adRef.current);
        }

        return () => {
            if (adRef.current) {
                observer.unobserve(adRef.current);
            }
        };
    }, [isLoaded]);

    useEffect(() => {
        if (isVisible) {
            intervalRef.current = setInterval(() => {
                viewTimeRef.current += 1;
                if (viewTimeRef.current >= 30) {
                    refreshAd();
                    viewTimeRef.current = 0;
                }
            }, 1000);
        } else {
            clearInterval(intervalRef.current);
        }

        return () => clearInterval(intervalRef.current);
    }, [isVisible]);

    const loadAd = () => {
        if (typeof window !== 'undefined') {
            window.googletag = window.googletag || { cmd: [] };
            window.googletag.cmd.push(() => {
                const existingSlots = window.googletag.pubads().getSlots();
                const existingSlot = existingSlots.find(s => s.getSlotElementId() === slotId);

                if (existingSlot) {
                    window.googletag.destroySlots([existingSlot]);
                }

                const slot = window.googletag.defineSlot(adUnitPath, [width, height], slotId);
                if (slot) {
                    slot.addService(window.googletag.pubads());
                    window.googletag.display(slotId);
                    window.googletag.pubads().refresh([slot]);
                }
            });
        }
    };

    const refreshAd = () => {
        if (typeof window !== 'undefined' && window.googletag && window.googletag.cmd) {
            window.googletag.cmd.push(() => {
                // Find the slot object by slotId if needed, or just refresh all/specific
                // For simplicity in this scaffold, we refresh all, but ideally we target the specific slot
                // const slot = window.googletag.pubads().getSlots().find(s => s.getSlotElementId() === slotId);
                window.googletag.pubads().refresh(); // Refreshing all for now, optimization: refresh specific slot
            });
            console.log(`SmartAd: Refreshed slot ${slotId} after 30s view time.`);
        }
    };

    return (
        <div
            ref={adRef}
            id={slotId}
            style={{
                width: typeof width === 'number' ? `${width}px` : width,
                height: typeof height === 'number' ? `${height}px` : height,
                minWidth: typeof width === 'number' ? `${width}px` : width,
                minHeight: typeof height === 'number' ? `${height}px` : height,
                margin: '20px auto',
                backgroundColor: '#f0f0f0', // Placeholder color
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {!isLoaded && <span className="text-xs text-gray-400">Ad Loading...</span>}
        </div>
    );
};

export default SmartAd;
