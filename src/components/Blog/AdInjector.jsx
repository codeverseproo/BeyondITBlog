"use client";
import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import InArticleAd from "../ads/InArticleAd";

export default function AdInjector({ children }) {
  const contentRef = useRef(null);
  const [adTargets, setAdTargets] = useState([]);

  useEffect(() => {
    if (!contentRef.current) return;

    // Use requestAnimationFrame to let React finish rendering the DOM children first
    const frame = requestAnimationFrame(() => {
      const paragraphs = Array.from(contentRef.current.querySelectorAll("p"));
      if (paragraphs.length < 6) return;

      const interval = 6;
      const targets = [];

      for (let i = interval - 1; i < paragraphs.length; i += interval) {
        if (targets.length >= 2) break; // Limit to 2 injected ads
        
        const paragraph = paragraphs[i];
        
        // Skip if already has an ad container
        if (paragraph.nextElementSibling?.classList.contains("injected-ad")) {
          continue;
        }

        const adContainer = document.createElement("div");
        adContainer.className = "injected-ad my-8";
        adContainer.style.minHeight = "250px";

        // Insert immediately into DOM so layout holds space
        paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);
        targets.push(adContainer);
      }

      setAdTargets(targets);
    });

    return () => {
      cancelAnimationFrame(frame);
      setAdTargets(targets => {
        targets.forEach(t => t.remove());
        return [];
      });
    };
  }, [children]);

  return (
    <div ref={contentRef}>
      {children}
      {adTargets.map((target, index) => 
        createPortal(
          <InArticleAd index={index} className={index > 1 ? "my-8" : ""} />, 
          target
        )
      )}
    </div>
  );
}
