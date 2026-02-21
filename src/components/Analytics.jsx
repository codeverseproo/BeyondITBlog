"use client";

import useInteraction from "./Hooks/useInteraction";
import { useEffect } from "react";

const Analytics = () => {
    const interaction = useInteraction();

    useEffect(() => {
        if (!interaction) return;

        // Interaction itself is already buffered by 800ms.
        // We wait an additional 2000ms here so Analytics NEVER touches Web Vitals.
        const timer = setTimeout(() => {
            // 1. Check if the script was already injected natively
            if (document.getElementById('native-ga-script')) return;

            // 2. Inject the tracker script via native DOM (Bypass Next.js missing evaluation queues)
            const script = document.createElement("script");
            script.id = "native-ga-script";
            script.src = "https://www.googletagmanager.com/gtag/js?id=G-9BPTLL3W8K";
            script.async = true;
            document.head.appendChild(script);

            // 3. Inject the dataLayer configuration block inline natively
            const inlineScript = document.createElement("script");
            inlineScript.id = "native-ga-config";
            inlineScript.innerHTML = `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', 'G-9BPTLL3W8K');
            `;
            document.head.appendChild(inlineScript);

        }, 2000);

        return () => clearTimeout(timer);
    }, [interaction]);

    // This component returns absolutely nothing. It merely triggers the delayed DOM injection.
    return null;
};

export default Analytics;
