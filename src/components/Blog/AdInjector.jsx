"use client";
import React, { useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import AdManagerDisplay from "../ads/AdManagerDisplay";

export default function AdInjector({ children }) {
  const contentRef = useRef(null);

  useEffect(() => {
    if (!contentRef.current) return;

    const paragraphs = contentRef.current.querySelectorAll("p");
    if (paragraphs.length < 6) return;

    const timer = setTimeout(() => {
      const interval = 6;
      const injectionPoints = [];

      for (let i = interval; i < paragraphs.length; i += interval) {
        injectionPoints.push(paragraphs[i]);
      }

      injectionPoints.slice(0, 2).forEach((paragraph, index) => {
        if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
          return;
        }

        const adContainer = document.createElement("div");
        adContainer.className = "injected-ad my-8";
        adContainer.setAttribute("data-ad-index", String(index));
        adContainer.style.minHeight = "250px";

        paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);

        const root = createRoot(adContainer);
        contentRef.current.roots = contentRef.current.roots || [];
        contentRef.current.roots.push(root);
        
        if (index === 0) {
          root.render(<AdManagerDisplay adType="Display" idSuffix="pause" />);
        } else if (index === 1) {
          root.render(<AdManagerDisplay adType="Display" idSuffix={`body-${index}`} />);
        } else {
          root.render(<AdManagerDisplay adType="Display" idSuffix={`body-${index}`} className="my-8" />);
        }
      });
    }, 2000);

    return () => {
      clearTimeout(timer);
      if (contentRef.current && contentRef.current.roots) {
        contentRef.current.roots.forEach(root => {
          setTimeout(() => root.unmount(), 0);
        });
        contentRef.current.roots = [];
      }
    };
  }, [children]);

  return <div ref={contentRef}>{children}</div>;
}
