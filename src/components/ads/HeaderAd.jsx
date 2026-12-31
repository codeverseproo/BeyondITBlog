"use client";
import { useEffect, useId, useRef, useState } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function HeaderAd() {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.header;
  // Collapse the slot when GPT renders nothing, instead of leaving a
  // reserved empty box (100px mobile / 90px desktop) on the page.
  const [isEmpty, setIsEmpty] = useState(false);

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
      onRenderEnded: ({ isEmpty }) => setIsEmpty(isEmpty),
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

  if (!adsConfig.enabled || !cfg.enabled || isEmpty) {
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
      {/* Reserved height is responsive: 100px on mobile, 90px on desktop.
          The previous code always reserved the mobile height. */}
      <div className="w-full max-w-[970px] flex items-center justify-center overflow-hidden min-h-[100px] md:min-h-[90px]">
        <div
          ref={adRef}
          className="w-full flex items-center justify-center min-h-[100px] md:min-h-[90px]"
        />
      </div>
    </aside>
  );
}
