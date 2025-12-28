"use client";
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { ADSENSE_CONFIG } from '@/src/utils/ad-config';

/**
 * AdManager Component - Global ad script loader and manager
 * 
 * Features:
 * - Async script loading with preconnect
 * - Error boundary for ad failures
 * - Performance monitoring
 * - Single script instance
 */

export default function AdManager({ children }) {
    const [scriptLoaded, setScriptLoaded] = useState(false);
    const [scriptError, setScriptError] = useState(false);

    useEffect(() => {
        // Preconnect to ad networks for faster loading
        const preconnectDomains = [
            'https://pagead2.googlesyndication.com',
            'https://adservice.google.com',
            'https://googleads.g.doubleclick.net',
        ];

        preconnectDomains.forEach((domain) => {
            const link = document.createElement('link');
            link.rel = 'preconnect';
            link.href = domain;
            link.crossOrigin = 'anonymous';
            document.head.appendChild(link);
        });

        return () => {
            // Cleanup if needed
        };
    }, []);

    const handleScriptLoad = () => {
        setScriptLoaded(true);
        if (typeof window !== 'undefined') {
            window.adsbygoogle = window.adsbygoogle || [];
        }
    };

    const handleScriptError = (error) => {
        console.error('AdSense script failed to load:', error);
        setScriptError(true);
    };

    return (
        <>
            {/* Google AdSense Script - Loaded asynchronously */}
            <Script
                id="adsense-script"
                src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CONFIG.clientId}`}
                strategy="lazyOnload"
                crossOrigin="anonymous"
                onLoad={handleScriptLoad}
                onError={handleScriptError}
            />

            {children}
        </>
    );
}
