"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import NewsletterForm from "../Newsletter/NewsletterForm";
import Logo from "../Header/Logo";

export default function NewsletterInjector({ children }) {
  const contentRef = useRef(null);
  const [target, setTarget] = useState(null);
  const injectedRef = useRef(false);
  const observerRef = useRef(null);
  const containerRef = useRef(null);

  const cleanup = useCallback(() => {
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
    
    if (containerRef.current && containerRef.current.parentNode) {
      containerRef.current.parentNode.removeChild(containerRef.current);
    }
    containerRef.current = null;
    
    setTarget(null);
    injectedRef.current = false;
  }, []);

  useEffect(() => {
    if (!contentRef.current) return;
    if (injectedRef.current) return;

    const injectNewsletter = () => {
      const paragraphs = Array.from(contentRef.current.querySelectorAll("p"));
      // Inject after 5th paragraph (index 4)
      const targetIndex = 4; 
      
      if (paragraphs.length <= targetIndex) {
        return;
      }

      const paragraph = paragraphs[targetIndex];
      
      if (paragraph.nextElementSibling?.classList?.contains("injected-newsletter")) {
        return;
      }

      const container = document.createElement("div");
      container.className = "injected-newsletter my-10";
      container.setAttribute("data-newsletter-injected", "true");

      paragraph.parentNode.insertBefore(container, paragraph.nextSibling);
      containerRef.current = container;
      
      injectedRef.current = true;
      setTarget(container);
    };

    observerRef.current = new MutationObserver((mutations, obs) => {
      const paragraphs = contentRef.current?.querySelectorAll("p");
      if (paragraphs && paragraphs.length >= 2) {
        obs.disconnect();
        observerRef.current = null;
        setTimeout(injectNewsletter, 150);
      }
    });

    observerRef.current.observe(contentRef.current, {
      childList: true,
      subtree: true,
    });

    const fallbackTimer = setTimeout(() => {
      if (!injectedRef.current) {
        observerRef.current?.disconnect?.();
        observerRef.current = null;
        injectNewsletter();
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
      if (target && target.parentNode) {
        target.parentNode.removeChild(target);
      }
    };
  }, [target]);

  return (
    <div ref={contentRef}>
      {children}
      {target &&
        createPortal(
          <div className="w-full bg-cobalt-tint p-8 rounded-md border border-primary/20 dark:border-primary/30 my-8">
            <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
              {/* The newsletter had no logo — the wordmark is the brand mark. */}
              <div className="mb-5">
                <Logo />
              </div>
              <span className="inline-block w-3 h-3 bg-volt mb-4" aria-hidden="true" />
              <h3 className="text-2xl md:text-3xl font-bold text-dark dark:text-light mb-3">
                Enjoying this article?
              </h3>
              <p className="text-dark/70 dark:text-light/70 mb-6 text-lg font-medium">
                Join our newsletter to get weekly deep-dives on AI, systems, and performance directly in your inbox. No fluff. Just signal.
              </p>
              <div className="w-full max-w-md mx-auto">
                <NewsletterForm variant="card" buttonText="Subscribe Now" />
              </div>
            </div>
          </div>,
          target
        )}
    </div>
  );
}
