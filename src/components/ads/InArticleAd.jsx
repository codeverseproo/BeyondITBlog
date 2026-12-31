"use client";
import { useEffect, useId, useRef } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function InArticleAd({ index, slotNumber, className = "" }) {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.inArticle;
  const resolvedIndex = Number(index ?? slotNumber ?? 0) || 0;

  useEffect(() => {
    if (!adsConfig.enabled || !cfg.enabled || !adRef.current) return;

    const isMobile = window.innerWidth < cfg.mobileBreakpointPx;
    const slotId = `div-gpt-ad-article-${isMobile ? "m" : "d"}-${resolvedIndex}-${reactId}`;
    const adUnitPath = isMobile ? cfg.mobileAdUnitPath : cfg.desktopAdUnitPath;
    const sizes = isMobile ? cfg.mobileSizes : cfg.desktopSizes;

    adRef.current.id = slotId;

    return mountGptSlot({
      slotId,
      adUnitPath,
      sizes,
      element: adRef.current,
    });
  }, [cfg, reactId, resolvedIndex]);

  if (!adsConfig.enabled || !cfg.enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className={`not-prose w-full flex flex-col items-center justify-center overflow-hidden my-8 ${className}`}
    >
      {cfg.label ? (
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 select-none">
          {cfg.label}
        </span>
      ) : null}
      <div
        ref={adRef}
        className="w-full flex items-center justify-center"
        style={{ minHeight: `${cfg.reservedMinHeightPx}px` }}
      />
    </aside>
  );
}
