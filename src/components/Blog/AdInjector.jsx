"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import InArticleAd from "../ads/InArticleAd";

export default function AdInjector({ children }) {
  const contentRef = useRef(null);
  const [adTargets, setAdTargets] = useState([]);
  const injectedRef = useRef(false);
  const observerRef = useRef(null);
  const containersRef = useRef([]);

  const cleanup = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    
    // Clean up any created containers
    containersRef.current.forEach((container) => {
      if (container && container.parentNode) {
        container.parentNode.removeChild(container);
      }
    });
    containersRef.current = [];
    
    setAdTargets([]);
    injectedRef.current = false;
  }, []);

  useEffect(() => {
    if (!contentRef.current) return;
    if (injectedRef.current) return; // Prevent duplicate injection

    const injectAds = () => {
      const paragraphs = Array.from(contentRef.current.querySelectorAll("p"));
      if (paragraphs.length < 6) {
        console.log("[AdInjector] Not enough paragraphs for ad injection");
        return;
      }

      const interval = 6;
      const targets = [];

      for (let i = interval - 1; i < paragraphs.length; i += interval) {
        if (targets.length >= 2) break;

        const paragraph = paragraphs[i];
        
        // Skip if already has an ad container after it
        if (paragraph.nextElementSibling?.classList?.contains("injected-ad")) {
          continue;
        }

        const adContainer = document.createElement("div");
        adContainer.className = "injected-ad my-8";
        adContainer.style.minHeight = "250px";
        adContainer.setAttribute("data-ad-injected", "true");

        // Insert into DOM
        paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);
        targets.push(adContainer);
        containersRef.current.push(adContainer);
      }

      if (targets.length > 0) {
        injectedRef.current = true;
        setAdTargets(targets);
        console.log(`[AdInjector] Injected ${targets.length} ads`);
      }
    };

    // Use MutationObserver to wait for MDX content to fully render
    observerRef.current = new MutationObserver((mutations, obs) => {
      const paragraphs = contentRef.current?.querySelectorAll("p");
      if (paragraphs && paragraphs.length >= 2) {
        // Content is rendered, disconnect and inject
        obs.disconnect();
        observerRef.current = null;
        
        // Small delay to ensure React hydration is complete
        setTimeout(injectAds, 150);
      }
    });

    observerRef.current.observe(contentRef.current, {
      childList: true,
      subtree: true,
    });

    // Fallback: inject after 1.5 seconds if observer doesn't trigger
    const fallbackTimer = setTimeout(() => {
      if (!injectedRef.current) {
        observerRef.current?.disconnect?.();
        observerRef.current = null;
        injectAds();
      }
    }, 1500);

    return () => {
      clearTimeout(fallbackTimer);
      cleanup();
    };
  }, [children, cleanup]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      adTargets.forEach((target) => {
        if (target && target.parentNode) {
          target.parentNode.removeChild(target);
        }
      });
    };
  }, []);

  return (
    <div ref={contentRef}>
      {children}
      {adTargets.map((target, index) =>
        createPortal(
          <InArticleAd index={index + 100} className={index > 1 ? "my-8" : ""} />,
          target
        )
      )}
    </div>
  );
}
