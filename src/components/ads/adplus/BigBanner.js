"use client";
import { useEffect, useState } from "react";

const BigBanner = ({ slotNumber = 1 }) => {
  const [slotConfig, setSlotConfig] = useState(null);

  // Pick correct size + adUnitPath based on screen width
  useEffect(() => {
    if (typeof window === "undefined") return;

    const width = window.innerWidth;
    let size = [970, 250];
    let sizeLabel = "970x250";

    if (width < 768) {
      size = [320, 100];
      sizeLabel = "320x100";
    } else if (width < 1024) {
      size = [728, 90];
      sizeLabel = "728x90";
    }

    setSlotConfig({
      size,
      sizeLabel,
      slotId: `${sizeLabel}-${slotNumber}`,
      adUnitPath: `/21849154601,22883051288/Ad.Plus-${sizeLabel}`,
    });
  }, [slotNumber]);

  useEffect(() => {
    if (!slotConfig || !window.googletag) return;

    const { slotId, size, adUnitPath } = slotConfig;

    window.googletag.cmd.push(function () {
      // Destroy old slot if it exists
      const existingSlot = window.googletag.pubads().getSlots()
        .find(s => s.getSlotElementId() === slotId);
      if (existingSlot) {
        window.googletag.destroySlots([existingSlot]);
      }

      // Define slot with size + path matching current breakpoint
      window.googletag.defineSlot(
        adUnitPath,
        size,
        slotId
      ).addService(window.googletag.pubads());

      if (!window.gptServicesEnabled) {
        window.googletag.pubads().enableSingleRequest();
        window.googletag.enableServices();
        window.gptServicesEnabled = true;
      }

      window.googletag.display(slotId);
    });
  }, [slotConfig]);

  if (!slotConfig) return null;

  return (
    <div
      id={slotConfig.slotId}
      className="flex justify-center items-center w-full my-6 min-h-[50px]"
      data-umami-event="bigbanner-ad"
    />
  );
};

export default BigBanner;
