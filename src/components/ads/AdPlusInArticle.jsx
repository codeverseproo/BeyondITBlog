"use client";
import React, { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";

function AdPlus300x250({ slotIndex }) {
  const adRef = useRef(null);
  const slotId = `300x250-${slotIndex}`;

  useEffect(() => {
    if (!adRef.current) return;
    let adSlot;

    window.googletag = window.googletag || { cmd: [] };
    window.googletag.cmd.push(function () {
      adSlot = googletag.defineSlot(
        '/21849154601,22883051288/Ad.Plus-300x250',
        [300, 250],
        slotId
      );
      if (adSlot) {
        adSlot.addService(googletag.pubads());
        googletag.display(slotId);
      }
    });

    return () => {
      if (adSlot && window.googletag) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlot]);
        });
      }
    };
  }, [slotId]);

  return (
    <div className="w-full flex justify-center my-8" aria-hidden="true">
      <div id={slotId} ref={adRef} style={{ minWidth: 300, minHeight: 250 }} />
    </div>
  );
}

function PauseBannerAd() {
  const adRef = useRef(null);
  const slotId = "adplus-pause-banner";

  useEffect(() => {
    if (!adRef.current) return;
    let adSlot;

    window.googletag = window.googletag || { cmd: [] };
    window.googletag.cmd.push(function () {
      adSlot = googletag.defineSlot(
        '/21849154601,22883051288/Ad.Plus-Pause-300x250',
        [300, 250],
        slotId
      );
      if (adSlot) {
        adSlot.setConfig({ contentPause: true });
        adSlot.addService(googletag.pubads());
        googletag.display(slotId);
      }
    });

    return () => {
      if (adSlot && window.googletag) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlot]);
        });
      }
    };
  }, []);

  return (
    <div className="w-full flex justify-center my-6" aria-hidden="true">
      <div id={slotId} ref={adRef} style={{ minWidth: 300, minHeight: 250 }} />
    </div>
  );
}

export default function AdPlusInArticle({ children }) {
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
    if (injectedRef.current) return;

    const injectAds = () => {
      const paragraphs = Array.from(contentRef.current.querySelectorAll("p"));
      const targets = [];
      let displayAdCount = 0;

      // Pause Banner after 1st paragraph
      if (paragraphs.length >= 2) {
        const pauseContainer = document.createElement("div");
        pauseContainer.className = "injected-ad adplus-pause";
        pauseContainer.setAttribute("data-ad-type", "pause");
        paragraphs[0].parentNode.insertBefore(pauseContainer, paragraphs[0].nextSibling);
        targets.push({ el: pauseContainer, type: "pause" });
        containersRef.current.push(pauseContainer);
      }

      // 300x250 display ads every 6 paragraphs (max 2)
      const interval = 6;
      for (let i = interval - 1; i < paragraphs.length; i += interval) {
        if (displayAdCount >= 2) break;

        const paragraph = paragraphs[i];
        if (paragraph.nextElementSibling?.classList?.contains("injected-ad")) continue;

        const adContainer = document.createElement("div");
        adContainer.className = "injected-ad adplus-display";
        adContainer.style.minHeight = "250px";
        adContainer.setAttribute("data-ad-type", "display");
        adContainer.setAttribute("data-slot-index", String(displayAdCount + 1));

        paragraph.parentNode.insertBefore(adContainer, paragraph.nextSibling);
        targets.push({ el: adContainer, type: "display", index: displayAdCount + 1 });
        containersRef.current.push(adContainer);
        displayAdCount++;
      }

      if (targets.length > 0) {
        injectedRef.current = true;
        setAdTargets(targets);
      }
    };

    observerRef.current = new MutationObserver((mutations, obs) => {
      const paragraphs = contentRef.current?.querySelectorAll("p");
      if (paragraphs && paragraphs.length >= 2) {
        obs.disconnect();
        observerRef.current = null;
        setTimeout(injectAds, 150);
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
        injectAds();
      }
    }, 1500);

    return () => {
      clearTimeout(fallbackTimer);
      cleanup();
    };
  }, [children, cleanup]);

  useEffect(() => {
    return () => {
      adTargets.forEach((target) => {
        if (target.el && target.el.parentNode) {
          target.el.parentNode.removeChild(target.el);
        }
      });
    };
  }, []);

  return (
    <div ref={contentRef}>
      {children}
      {adTargets.map((target, idx) =>
        target.type === "pause"
          ? createPortal(<PauseBannerAd key={`pause-${idx}`} />, target.el)
          : createPortal(
              <AdPlus300x250 key={`display-${target.index}`} slotIndex={target.index} />,
              target.el
            )
      )}
    </div>
  );
}
