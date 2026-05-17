"use client";

import Script from "next/script";
import { useEffect } from "react";

function PreconnectLinks() {
    useEffect(() => {
        const links = [

            {
                rel: "preconnect",
                href: "https://fonts.gstatic.com",
                crossOrigin: "anonymous",
            },
            {
                rel: "dns-prefetch",
                href: "https://securepubads.g.doubleclick.net",
            },
            {
                rel: "preconnect",
                href: "https://securepubads.g.doubleclick.net",
                crossOrigin: "anonymous",
            },
            {
                rel: "dns-prefetch",
                href: "https://pagead2.googlesyndication.com",
            },
            {
                rel: "dns-prefetch",
                href: "https://www.googletagmanager.com",
            },
            {
                rel: "dns-prefetch",
                href: "https://www.google-analytics.com",
            },
        ];

        links.forEach(({ rel, href, crossOrigin }) => {
            const existing = document.querySelector(
                `link[rel="${rel}"][href="${href}"]`
            );
            if (!existing) {
                const link = document.createElement("link");
                link.rel = rel;
                link.href = href;
                if (crossOrigin) link.crossOrigin = crossOrigin;
                document.head.appendChild(link);
            }
        });
    }, []);

    return null;
}

export default PreconnectLinks;
