"use client";
import { useState, useEffect, useRef } from 'react';

/**
 * A full-page, responsive ad component that blocks content for a set duration.
 * It displays a countdown timer and only allows closing after the timer finishes.
 * It uses Google Publisher Tags (GPT) for ad serving and is styled with Tailwind CSS.
 */
const FullScreenAd = () => {
  // State to control the ad's visibility.
  const [showAd, setShowAd] = useState(true);
  
  // State for the 20-second countdown timer.
  const [countdown, setCountdown] = useState(20);

  const adSlotRef = useRef(null);
  const adId = "div-gpt-ad-full-screen-interstitial"; // A unique ID for the ad div

  // Effect to handle the countdown timer.
  useEffect(() => {
    // Only run the timer if the ad is visible and the countdown is not finished.
    if (showAd && countdown > 0) {
      const timer = setInterval(() => {
        setCountdown(prevCountdown => prevCountdown - 1);
      }, 1000);

      // Cleanup interval on component unmount or when countdown finishes.
      return () => clearInterval(timer);
    }
  }, [showAd, countdown]);

  // Effect to define, display, and clean up the Google ad slot.
  useEffect(() => {
    // Ensure the ad is meant to be shown and the googletag library is available.
    if (!showAd || !window.googletag) {
      return;
    }

    // Use the googletag command queue to safely define and display the ad.
    window.googletag.cmd.push(() => {
      // Define a size mapping for responsive ad serving.
      // This tells GPT which ad sizes to request based on the viewport width.
      const mapping = window.googletag.sizeMapping()
        .addSize([1024, 768], [[970, 250], [728, 90]]) // Desktop sizes
        .addSize([640, 480], [[336, 280], [300, 250]])  // Tablet sizes
        .addSize([0, 0], [[320, 100], [300, 250], [320, 480]])      // Mobile sizes
        .build();

      // Define the ad slot with its path, sizes, and the unique div ID.
      adSlotRef.current = window.googletag
        .defineSlot(
          '/21849154601,22883051288/Ad.Plus-FullScreen', // Example ad unit path
          [[300, 250], [320, 100], [336, 280], [728, 90], [970, 250], [320, 480]], // List of all possible sizes
          adId
        )
        .defineSizeMapping(mapping) // Apply the responsive mapping
        .addService(window.googletag.pubads());

      // Enable GPT services if they haven't been enabled already.
      // This is a common pattern to avoid re-enabling services on every ad load.
      if (!window.gptServicesEnabled) {
        window.googletag.pubads().enableSingleRequest();
        window.googletag.enableServices();
        window.gptServicesEnabled = true;
      }

      // Display the ad.
      window.googletag.display(adId);
    });

    // Cleanup function to destroy the ad slot when the component unmounts or hides.
    return () => {
      if (adSlotRef.current && window.googletag) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlotRef.current]);
        });
      }
    };
    // Re-run this effect only if the ad's visibility state changes.
  }, [showAd]);

  // Function to handle closing the ad.
  const handleClose = () => {
    // Prevent closing if the countdown is still active.
    if (countdown > 0) return;

    // Directly hide the component without a fade-out effect.
    setShowAd(false);
  };

  // If showAd is false, the component renders nothing.
  if (!showAd) {
    return null;
  }

  return (
    // Main container: now positioned behind all other content and made fully invisible and non-interactive.
    <div
      className="fixed inset-0 flex items-center justify-center z-[-10] opacity-0 pointer-events-none"
      aria-modal="true"
      role="dialog"
      aria-hidden="true"
    >
      {/* Ad content container */}
      <div className="bg-white rounded-lg shadow-2xl overflow-hidden relative max-w-4xl w-11/12 max-h-[90vh] flex flex-col">
        {/* Header section with title and close button */}
        <div className="flex justify-between items-center p-2 bg-gray-100 border-b">
          <span className="text-sm text-gray-500 font-semibold">Advertisement</span>
          <button
            onClick={handleClose}
            disabled={countdown > 0}
            className={`
              px-4 py-2 text-sm font-medium rounded-md transition-colors duration-300
              ${countdown > 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
              }
            `}
            aria-label={countdown > 0 ? `Close ad in ${countdown} seconds` : 'Close ad'}
          >
            {countdown > 0 ? `Please wait ${countdown}s` : 'Close Ad'}
          </button>
        </div>

        {/* Ad display area */}
        <div className="flex-grow flex items-center justify-center p-4 min-h-[250px] sm:min-h-[400px]">
          <div id={adId} className="w-full h-full flex items-center justify-center"></div>
        </div>
      </div>
    </div>
  );
};

export default FullScreenAd;

