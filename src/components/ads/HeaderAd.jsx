"use client";
import { useEffect, useId, useRef } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function HeaderAd() {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.header;

  useEffect(() => {
    if (!adsConfig.enabled || !cfg.enabled || !adRef.current) return;

    const isMobile = window.innerWidth < cfg.mobileBreakpointPx;
    const slotId = `div-gpt-ad-header-${isMobile ? "m" : "d"}-${reactId}`;
    const adUnitPath = isMobile ? cfg.mobileAdUnitPath : cfg.desktopAdUnitPath;
    const sizes = isMobile ? cfg.mobileSizes : cfg.desktopSizes;

    adRef.current.id = slotId;

    return mountGptSlot({
      slotId,
      adUnitPath,
      sizes,
      element: adRef.current,
      sizeMappingBuilder: (builder) =>
        isMobile
          ? builder.addSize([0, 0], cfg.mobileSizes).build()
          : builder
              .addSize([1024, 0], cfg.desktopSizes)
              .addSize([768, 0], [[728, 90]])
              .addSize([0, 0], [])
              .build(),
    });
  }, [cfg, reactId]);

  if (!adsConfig.enabled || !cfg.enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className="w-full max-w-full flex flex-col items-center justify-center overflow-hidden my-4"
    >
      {cfg.label ? (
        <span className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1 select-none">
          {cfg.label}
        </span>
      ) : null}
      <div
        className="w-full max-w-[970px] flex items-center justify-center overflow-hidden"
        style={{ minHeight: `${cfg.reservedMinHeightMobilePx}px` }}
      >
        <div
          ref={adRef}
          className="w-full flex items-center justify-center min-h-[100px] md:min-h-[90px]"
        />
      </div>
    </aside>
  );
}
