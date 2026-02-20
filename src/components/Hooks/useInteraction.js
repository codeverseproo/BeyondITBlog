
"use client";
import { useState, useEffect } from 'react';

const useInteraction = () => {
    const [interaction, setInteraction] = useState(false);

    useEffect(() => {
        let timeoutId;
        const handleInteraction = () => {
            setInteraction(true);
            if (timeoutId) clearTimeout(timeoutId);
        };

        const events = ['scroll', 'mousemove', 'mousedown', 'touchstart', 'keydown'];

        events.forEach((event) => {
            window.addEventListener(event, handleInteraction, { once: true, passive: true });
        });

        // Fallback: If no interaction after 8 seconds, load anyway for Analytics/Fill rate
        timeoutId = setTimeout(handleInteraction, 8000);

        return () => {
            if (timeoutId) clearTimeout(timeoutId);
            events.forEach((event) => {
                window.removeEventListener(event, handleInteraction);
            });
        };
    }, []);

    return interaction;
};

export default useInteraction;
