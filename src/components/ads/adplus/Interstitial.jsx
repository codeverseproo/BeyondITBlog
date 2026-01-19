"use client";
import { useEffect } from "react";

const Interstitial = () => {
  useEffect(() => {
    // No need to check for script or load it, it's already in layout.js
    if (typeof window === "undefined" || !window.googletag) return;

    window.googletag.cmd.push(function () {
      const interstitialSlot = window.googletag.defineOutOfPageSlot(
        "/21849154601,22883051288/Ad.Plus-Interstitial",
        window.googletag.enums.OutOfPageFormat.INTERSTITIAL
      );

      if (interstitialSlot) {
        interstitialSlot.addService(window.googletag.pubads());

        // Use the global flag to enable services only once
        if (!window.gptServicesEnabled) {
          window.googletag.pubads().enableSingleRequest();
          window.googletag.enableServices();
          window.gptServicesEnabled = true;
        }

        // According to Google's best practices, you should display the slot
        // even if it's an out-of-page format.
        window.googletag.display(interstitialSlot);
      }
    });
  }, []); // Empty dependency array, so it only runs once on mount

  return <div data-umami-event="intersterial ad"></div>;
};

export default Interstitial;