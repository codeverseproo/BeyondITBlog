"use client";
import { useEffect, useId, useRef, useState } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function InArticleAd({ index, slotNumber, className = "" }) {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.inArticle;
  const resolvedIndex = Number(index ?? slotNumber ?? 0) || 0;
  // Phase 14 (CLS): GPT runs with collapseEmptyDivs, so when no ad
  // fills, GPT sets display:none on the slot div itself — which used
  // to delete the reserved 250px and shift everything below the slot
  // up. The reserved height now lives on the <aside> (which GPT
  // never touches), so the slot keeps its space fill or no-fill. On
  // no-fill the label is hidden with `invisible` (layout space kept)
  // instead of removing the slot.
  const [isEmpty, setIsEmpty] = useState(false);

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
      onRenderEnded: ({ isEmpty }) => setIsEmpty(isEmpty),
    });
  }, [cfg, reactId, resolvedIndex]);

  if (!adsConfig.enabled || !cfg.enabled) {
    return null;
  }

  // Label line is ~19px (10px text + mb-1); the aside reserves the
  // slot height plus the label so its height is identical whether
  // the slot fills or not.
  const labelHeightPx = cfg.label ? 22 : 0;

  return (
    <aside
      aria-label="Advertisement"
      className={`not-prose w-full flex flex-col items-center justify-center overflow-hidden my-8 ${className}`}
      style={{ minHeight: `${cfg.reservedMinHeightPx + labelHeightPx}px` }}
    >
      {cfg.label ? (
        <span
          className={`text-[10px] uppercase tracking-widest text-muted-foreground mb-1 select-none ${isEmpty ? "invisible" : ""}`}
        >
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
