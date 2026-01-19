"use client";
import { useEffect } from 'react';

export default function PreconnectLinks() {
    useEffect(() => {
        // Add preconnect links dynamically to avoid hydration issues
        const links = [
            { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
            { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' },
            { rel: 'dns-prefetch', href: 'https://pagead2.googlesyndication.com' },
            { rel: 'preconnect', href: 'https://pagead2.googlesyndication.com', crossOrigin: 'anonymous' },
        ];

        links.forEach(({ rel, href, crossOrigin }) => {
            // Check if link already exists
            const existing = document.querySelector(`link[rel="${rel}"][href="${href}"]`);
            if (!existing) {
                const link = document.createElement('link');
                link.rel = rel;
                link.href = href;
                if (crossOrigin) link.crossOrigin = crossOrigin;
                document.head.appendChild(link);
            }
        });
    }, []);

    return null; // This component doesn't render anything
}
