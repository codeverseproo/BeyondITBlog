"use client";

import { useEffect, useRef } from "react";
import Script from "next/script";
import useInteraction from "./Hooks/useInteraction";

const Analytics = () => {
    const interaction = useInteraction();
    const hasFiredRef = useRef(false);

    useEffect(() => {
        if (interaction && !hasFiredRef.current) {
            hasFiredRef.current = true;
            // Tell Partytown to re-scan the DOM for these newly injected scripts
            setTimeout(() => {
                window.dispatchEvent(new CustomEvent('ptupdate'));
            }, 100);
        }
    }, [interaction]);

    if (!interaction) return null;

    return (
        <>
            <Script
                strategy="afterInteractive"
                src="https://www.googletagmanager.com/gtag/js?id=G-9BPTLL3W8K"
            />
            <Script
                id="gtag-init"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){window.dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', 'G-9BPTLL3W8K');
                    `,
                }}
            />
        </>
    );
};

export default Analytics;
