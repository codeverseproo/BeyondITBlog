"use client";
import { useEffect, useId, useRef, useState } from "react";
import { adsConfig } from "@/src/config/ads.config";
import { mountGptSlot } from "@/src/utils/gptQueue";

export default function HeaderAd() {
  const adRef = useRef(null);
  const reactId = useId().replace(/:/g, "-");
  const cfg = adsConfig.slots.header;
  // Phase 14 (CLS): this used to return null when GPT rendered
  // nothing, which deleted the aside — its my-4 margins and the
  // "Advertisement" label — and dropped the hero ~50px after paint
  // (the page wrapper only reserved 100/90px, not the margins and
  // label). The slot is now always rendered with its reserved height
  // (the outer div's min-h survives GPT collapsing the slot div
  // itself); on no-fill only the label is hidden, with `invisible`
  // so its layout space stays. An empty slot leaves a reserved empty
  // box — the price of zero shift for a slot with content below it.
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

  if (!adsConfig.enabled || !cfg.enabled) {
    return null;
  }

  return (
    <aside
      aria-label="Advertisement"
      className="w-full max-w-full flex flex-col items-center justify-center overflow-hidden my-4"
    >
      {cfg.label ? (
        <span className={`text-[10px] uppercase tracking-widest text-muted-foreground mb-1 select-none ${isEmpty ? "invisible" : ""}`}>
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
