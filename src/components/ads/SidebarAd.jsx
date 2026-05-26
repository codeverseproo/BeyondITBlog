"use client";
import { useEffect, useRef, useState } from "react";

export default function SidebarAd() {
  const adRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [uniqueId] = useState(() => Math.random().toString(36).substring(2, 9));

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    let adSlot;
    const slotId = `div-gpt-ad-1778226131432-0-sidebar-${uniqueId}`;
    const adUnitPath = "/22883051288/ca-pub-1469539638475845-tag/Sidebar";
    const sizes = [[300, 600], [300, 250], [160, 600]];

    if (typeof window !== "undefined" && adRef.current) {
      window.googletag = window.googletag || { cmd: [] };
      window.googletag.cmd.push(() => {
        const existingSlots = window.googletag.pubads().getSlots();
        const existingSlot = existingSlots.find((s) => s.getSlotElementId() === slotId);

        if (existingSlot) {
          window.googletag.destroySlots([existingSlot]);
        }

        adSlot = window.googletag.defineSlot(adUnitPath, sizes, slotId);

        if (adSlot) {
          adSlot.addService(window.googletag.pubads());
          window.googletag.display(slotId);
          if (window.__tcfConsentReady) {
            window.googletag.pubads().refresh([adSlot]);
          }
        }
      });
    }

    return () => {
      if (typeof window !== "undefined" && window.googletag && adSlot) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlot]);
        });
      }
    };
  }, [mounted, uniqueId]);

  if (!mounted) {
    return (
      <div
        className="w-full flex justify-center text-center overflow-hidden min-h-[250px]"
        aria-hidden={true}
      />
    );
  }

  const slotId = `div-gpt-ad-1778226131432-0-sidebar-${uniqueId}`;

  return (
    <div
      className="w-full flex justify-center text-center overflow-hidden min-h-[250px]"
      aria-hidden={true}
    >
      <div
        id={slotId}
        ref={adRef}
        style={{ minWidth: "300px", minHeight: "250px" }}
      />
    </div>
  );
}
