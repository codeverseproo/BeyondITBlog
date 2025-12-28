"use client";
import { useEffect, useRef, useState } from 'react';
import { AD_PERFORMANCE } from '@/src/utils/ad-config';

/**
 * AdSlot Component - Optimized ad container with lazy loading and CLS prevention
 * 
 * Features:
 * - Intersection Observer for lazy loading
 * - Explicit dimensions to prevent layout shifts
 * - Error handling and fallback
 * - Viewability tracking
 */

export default function AdSlot({
    slotId,
    format = 'auto',
    layout = 'in-article',
    className = '',
    style = {},
    responsive = true,
    minHeight = 250,
}) {
    const adRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [adLoaded, setAdLoaded] = useState(false);
    const [adError, setAdError] = useState(false);

    useEffect(() => {
        // Intersection Observer for lazy loading
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && !isVisible) {
                        setIsVisible(true);
                    }
                });
            },
            {
                rootMargin: AD_PERFORMANCE.lazyLoadMargin,
                threshold: 0.01,
            }
        );

        if (adRef.current) {
            observer.observe(adRef.current);
        }

        return () => {
            if (adRef.current) {
                observer.unobserve(adRef.current);
            }
        };
    }, [isVisible]);

    useEffect(() => {
        // Load ad when visible
        if (isVisible && !adLoaded && typeof window !== 'undefined') {
            try {
                // Preconnect to AdSense if not already done
                if (!document.querySelector('link[href*="googlesyndication.com"]')) {
                    const preconnect = document.createElement('link');
                    preconnect.rel = 'preconnect';
                    preconnect.href = 'https://pagead2.googlesyndication.com';
                    document.head.appendChild(preconnect);
                }

                // Push ad
                if (window.adsbygoogle && adRef.current) {
                    window.adsbygoogle.push({});
                    setAdLoaded(true);
                }
            } catch (error) {
                console.error('AdSense error:', error);
                setAdError(true);
            }
        }
    }, [isVisible, adLoaded]);

    // Prevent layout shift with explicit container dimensions
    const containerStyle = {
        minHeight: `${minHeight}px`,
        display: 'block',
        position: 'relative',
        ...style,
    };

    if (adError) {
        return null; // Hide ad on error to prevent broken UI
    }

    return (
        <div
            ref={adRef}
            className={`ad-container ${className}`}
            style={containerStyle}
        >
            {isVisible && (
                <>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide text-center">
                        Advertisement
                    </p>
                    <ins
                        className="adsbygoogle"
                        style={{
                            display: 'block',
                            textAlign: 'center',
                        }}
                        data-ad-layout={layout}
                        data-ad-format={format}
                        data-ad-client={process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID}
                        data-ad-slot={slotId}
                        data-full-width-responsive={responsive.toString()}
                    />
                </>
            )}
        </div>
    );
}
