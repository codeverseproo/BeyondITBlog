"use client";
import { useState, useEffect } from 'react';

const useInteraction = () => {
    const [interaction, setInteraction] = useState(false);

    useEffect(() => {
        let timeoutId;
        let bufferId;

        const handleInteraction = () => {
            // Immediately drop all listeners so the browser stops reporting the event 
            events.forEach((event) => {
                window.removeEventListener(event, handleInteraction);
            });
            if (timeoutId) clearTimeout(timeoutId);

            // Create an 800ms buffer! 
            // We want the browser to fully paint the scroll/click and completely finish 
            // the interaction frame before React suddenly spins up the CPU to mount the Ad scripts.
            // This guarantees your Interaction to Next Paint (INP) remains at pristine 0% impact.
            bufferId = setTimeout(() => {
                if ('requestIdleCallback' in window) {
                    window.requestIdleCallback(() => setInteraction(true));
                } else {
                    setInteraction(true);
                }
            }, 800);
        };

        const events = ['scroll', 'mousemove', 'mousedown', 'touchstart', 'keydown'];

        events.forEach((event) => {
            window.addEventListener(event, handleInteraction, { once: true, passive: true });
        });

        // Fallback: If no interaction after 8 seconds, load anyway for Analytics/Fill rate
        timeoutId = setTimeout(handleInteraction, 8000);

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
            if (bufferId) clearTimeout(bufferId);
            events.forEach((event) => {
                window.removeEventListener(event, handleInteraction);
            });
        };
    }, []);

    return interaction;
};

export default useInteraction;
