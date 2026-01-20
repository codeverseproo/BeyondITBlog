"use client";
import React, { useEffect, useRef } from "react";
import AdDisplay from "../ads/AdDisplay";

/**
 * AdInjector - Automatically injects ads into article content
 * 
 * Inserts AdDisplay components at strategic points in the article
 * without requiring manual MDX editing.
 */
export default function AdInjector({ children }) {
    const contentRef = useRef(null);

    useEffect(() => {
        if (!contentRef.current) return;

        // Find all paragraphs in the content
        const paragraphs = contentRef.current.querySelectorAll("p");

        if (paragraphs.length < 3) return; // Don't inject if article is too short

        // Calculate injection points (every 4-5 paragraphs)
        const injectionPoints = [];
        const interval = 4;

        for (let i = interval; i < paragraphs.length; i += interval) {
            injectionPoints.push(paragraphs[i]);
        }

        // Inject ads at calculated points
        injectionPoints.forEach((paragraph, index) => {
            // Check if ad already injected
            if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
                return;
            }

            const adContainer = document.createElement("div");
            adContainer.className = "injected-ad";
            adContainer.setAttribute("data-ad-index", index);

            // Insert after the paragraph
            paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);
        });

        // Mount React components into injected containers
        const containers = contentRef.current.querySelectorAll(".injected-ad");
        containers.forEach((container, index) => {
            if (!container.hasAttribute("data-mounted")) {
                const root = document.createElement("div");
                container.appendChild(root);

                // Create and render AdDisplay component
                import("react-dom/client").then(({ createRoot }) => {
                    const reactRoot = createRoot(root);
                    reactRoot.render(
                        <AdDisplay type="in-article" isAboveFold={index === 0} />
                    );
                });

                container.setAttribute("data-mounted", "true");
            }
        });
    }, [children]);

    return (
        <div ref={contentRef}>
            {children}
        </div>
    );
}
