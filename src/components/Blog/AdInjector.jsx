"use client";
import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import DisplayAd from "../ads/DisplayAd";

export default function AdInjector({ children }) {
  const contentRef = useRef(null);

  useEffect(() => {
    if (!contentRef.current) return;

    const paragraphs = contentRef.current.querySelectorAll("p");
    if (paragraphs.length < 6) return;

    const mountedRoots = [];

    const timer = setTimeout(() => {
      const interval = 6;
      const injectionPoints = [];

      for (let i = interval; i < paragraphs.length; i += interval) {
        injectionPoints.push(paragraphs[i]);
      }

      injectionPoints.slice(0, 3).forEach((paragraph, index) => {
        if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
          return;
        }

        const adContainer = document.createElement("div");
        adContainer.className = "injected-ad my-8";
        adContainer.setAttribute("data-ad-index", String(index));
        adContainer.style.minHeight = "250px";

        paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);

        const root = createRoot(adContainer);
        mountedRoots.push(root);
        root.render(
          <DisplayAd
            size="300x250"
            index={index + 20}
          />
        );
      });
    }, 2000);

    return () => {
      clearTimeout(timer);
      mountedRoots.forEach((root) => root.unmount());
    };
  }, [children]);

  return <div ref={contentRef}>{children}</div>;
}
