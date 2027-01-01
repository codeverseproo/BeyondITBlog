"use client";
import { useEffect, useId, useRef, useState } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function SidebarAd() {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.sidebar;
  // Phase 14 (CLS): same treatment as InArticleAd — the reserved
  // height lives on the <aside> (which GPT never touches), so a
  // no-fill collapse of the slot div cannot move the TOC below it.
  // On no-fill only the label is hidden, with `invisible` so its
  // layout space stays.
  const [isEmpty, setIsEmpty] = useState(false);

  useEffect(() => {
    if (!adsConfig.enabled || !cfg.enabled || !adRef.current) return;

    const slotId = `div-gpt-ad-sidebar-${reactId}`;
    adRef.current.id = slotId;

    return mountGptSlot({
      slotId,
      adUnitPath: cfg.adUnitPath,
      sizes: cfg.sizes,
      element: adRef.current,
      onRenderEnded: ({ isEmpty }) => setIsEmpty(isEmpty),
    });
  }, [cfg, reactId]);

  if (!adsConfig.enabled || !cfg.enabled) {
    return null;
  }

  // Label line is ~19px (10px text + mb-1); the aside reserves the
  // slot height plus the label so its height is identical whether
  // the slot fills or not. (The page wrapper also reserves 250px —
  // belt and braces.)
  const labelHeightPx = cfg.label ? 22 : 0;

  return (
    <aside
      aria-label="Advertisement"
      className="w-full flex flex-col items-center justify-center overflow-hidden"
      style={{ minHeight: `${cfg.reservedMinHeightPx + labelHeightPx}px` }}
    >
      {cfg.label ? (
        <span className={`text-[10px] uppercase tracking-widest text-muted-foreground mb-1 select-none ${isEmpty ? "invisible" : ""}`}>
          {cfg.label}
        </span>
      ) : null}
      <div
        ref={adRef}
        className="w-full flex items-center justify-center"
        style={{ minWidth: "300px", minHeight: `${cfg.reservedMinHeightPx}px` }}
      />
    </aside>
  );
}
