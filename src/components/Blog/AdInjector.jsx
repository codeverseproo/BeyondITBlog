"use client";
import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import DisplayAd from "../ads/DisplayAd";

/**
 * AdInjector - Automatically injects display ads into article content
 * 
 * Inserts DisplayAd components at strategic points in the article
 * without requiring manual MDX editing.
 */
export default function AdInjector({ children }) {
    const contentRef = useRef(null);

    useEffect(() => {
        if (!contentRef.current) return;

        // Find all paragraphs in the content
        const paragraphs = contentRef.current.querySelectorAll("p");

        if (paragraphs.length < 4) return; // Don't inject if article is too short

        // Defer ad injection to prioritize main content loading (Web Vitals protection)
        const timer = setTimeout(() => {
            // Calculate injection points (every 4 paragraphs)
            const injectionPoints = [];
            const interval = 4;

            for (let i = interval; i < paragraphs.length; i += interval) {
                injectionPoints.push(paragraphs[i]);
            }

            // Inject ads at calculated points (max 5 ads)
            injectionPoints.slice(0, 5).forEach((paragraph, index) => {
                // Check if ad already injected
                if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
                    return;
                }

                const adContainer = document.createElement("div");
                adContainer.className = "injected-ad my-6";
                adContainer.setAttribute("data-ad-index", index);

                // Insert after the paragraph
                paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);

                // Mount React component
                const root = createRoot(adContainer);
                root.render(
                    <DisplayAd size="300x250" index={index + 2} enableRefresh={true} />
                );
            });
        }, 1500); // 1.5s delay

        return () => clearTimeout(timer);
    }, [children]);

    return (
        <div ref={contentRef}>
            {children}
        </div>
    );
}
