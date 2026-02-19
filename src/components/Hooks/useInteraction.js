
"use client";
import { useState, useEffect } from 'react';

const useInteraction = () => {
    const [interaction, setInteraction] = useState(false);

    useEffect(() => {
        const handleInteraction = () => {
            setInteraction(true);
        };

        const events = ['scroll', 'mousemove', 'mousedown', 'touchstart', 'keydown'];

        events.forEach((event) => {
            window.addEventListener(event, handleInteraction, { once: true, passive: true });
        });

        return () => {
            events.forEach((event) => {
                window.removeEventListener(event, handleInteraction);
            });
        };
    }, []);

    return interaction;
};

export default useInteraction;
