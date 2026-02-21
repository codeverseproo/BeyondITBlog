"use client";
import { useState, useEffect } from 'react';

const useInteraction = () => {
    const [interaction, setInteraction] = useState(false);

    useEffect(() => {
        let timeoutId;
        let idleCallbackId;

        const handleInteraction = () => {
            // First, immediately remove listeners so subsequent fast interactions aren't blocked
            events.forEach((event) => {
                window.removeEventListener(event, handleInteraction);
            });
            if (timeoutId) clearTimeout(timeoutId);

            // Defer the heavy React state update (which injects all ad/analytics DOM nodes)
            // until the browser finishes painting the current interaction frame (fixing INP)
            if ('requestIdleCallback' in window) {
                idleCallbackId = window.requestIdleCallback(() => setInteraction(true));
            } else {
                idleCallbackId = setTimeout(() => setInteraction(true), 1);
            }
        };

        const events = ['scroll', 'mousemove', 'mousedown', 'touchstart', 'keydown'];

        events.forEach((event) => {
            window.addEventListener(event, handleInteraction, { once: true, passive: true });
        });

        // Fallback: If no interaction after 8 seconds, load anyway for Analytics/Fill rate
        timeoutId = setTimeout(handleInteraction, 8000);

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
            if (idleCallbackId) {
                if ('cancelIdleCallback' in window && 'requestIdleCallback' in window) {
                    window.cancelIdleCallback(idleCallbackId);
                } else {
                    clearTimeout(idleCallbackId);
                }
            }
            events.forEach((event) => {
                window.removeEventListener(event, handleInteraction);
            });
        };
    }, []);

    return interaction;
};

export default useInteraction;
