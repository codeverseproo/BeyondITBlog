'use client';
import { useEffect } from 'react';

const AnchorAd = () => {
  useEffect(() => {
    if (typeof window === 'undefined' || !window.googletag) return;
    
    // Check if an anchor slot has already been defined to prevent duplicates
    if (window.anchorSlot) {
      return;
    }

    window.googletag.cmd.push(function () {
      window.anchorSlot = window.googletag.defineOutOfPageSlot(
        '/21849154601,22883051288/Ad.Plus-Anchor',
        window.googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR
      );

      if (window.anchorSlot) {
        window.anchorSlot.addService(window.googletag.pubads());
        
        if (!window.gptServicesEnabled) {
          window.googletag.pubads().enableSingleRequest();
          window.googletag.enableServices();
          window.gptServicesEnabled = true;
        }

        window.googletag.display(window.anchorSlot);
        console.log("Anchor Ad slot defined and displayed.");
      }
    });

    // IMPORTANT: The original script's 30-second interval refresh is against
    // Google Ad Manager policy unless it's based on user interaction. 
    // It's safer to remove it to avoid being penalized.
    // Do not use: setInterval(function(){googletag.pubads().refresh([anchorSlot]);}, 30000);

  }, []); // Runs once when the component mounts

  return null; // This component does not render any visible div itself
};

export default AnchorAd;