"use client";
import { useEffect, useId, useRef } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function SidebarAd() {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.sidebar;

  useEffect(() => {
    if (!adsConfig.enabled || !cfg.enabled || !adRef.current) return;

    const slotId = `div-gpt-ad-sidebar-${reactId}`;
    adRef.current.id = slotId;

    return mountGptSlot({
      slotId,
      adUnitPath: cfg.adUnitPath,
      sizes: cfg.sizes,
      element: adRef.current,
    });
  }, [cfg, reactId]);

  if (!adsConfig.enabled || !cfg.enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className="w-full flex flex-col items-center justify-center overflow-hidden"
    >
      {cfg.label ? (
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 select-none">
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
