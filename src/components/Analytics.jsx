"use client";

import Script from "next/script";
import useInteraction from "./Hooks/useInteraction";

const Analytics = () => {
    const interaction = useInteraction();
    if (!interaction) return null;

    return (
        <>
            <Script
                id="google-analytics"
                src="https://www.googletagmanager.com/gtag/js?id=G-9BPTLL3W8K"
                strategy="afterInteractive"
            />
            <Script
                id="google-analytics-config"
                strategy="afterInteractive"
            >
                {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-9BPTLL3W8K');
        `}
            </Script>
        </>
    );
};

export default Analytics;
