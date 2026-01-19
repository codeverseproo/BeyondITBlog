// /components/SideAlertAd.js (Tailwind CSS Version)

"use client";
import { useState, useEffect, useRef } from 'react';

const SideAlertAd = () => {
  // State to control the visibility of the ad container
  const [isVisible, setIsVisible] = useState(false);
  const adSlotRef = useRef(null);
  const adId = "div-gpt-ad-side-alert"; // Unique ID for the ad div

  // Effect to show the ad after a short delay once the component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 500); // 0.5-second delay

    return () => clearTimeout(timer); // Cleanup timer on unmount
  }, []);

  // Effect to define and display the ad slot when it becomes visible
  useEffect(() => {
    // Only run this if the ad is visible and googletag is available
    if (!isVisible || !window.googletag) {
      return;
    }

    window.googletag.cmd.push(() => {
      adSlotRef.current = window.googletag
        .defineSlot(
          '/21849154601,22883051288/Ad.Plus-SideAlert',
          [[300, 250], [320, 100], [300, 600]],
          adId
        )
        .addService(window.googletag.pubads());

      if (!window.gptServicesEnabled) {
        window.googletag.pubads().enableSingleRequest();
        window.googletag.enableServices();
        window.gptServicesEnabled = true;
      }

      window.googletag.display(adId);
    });

    // Cleanup function to destroy the ad slot
    return () => {
      if (adSlotRef.current && window.googletag) {
        window.googletag.cmd.push(() => {
          window.googletag.destroySlots([adSlotRef.current]);
        });
      }
    };
  }, [isVisible]);

  // We conditionally render the component based on visibility, 
  // but the transition is now handled by changing the `right` property class.
  return (
    <div
      className={`
        fixed top-[60px] w-[320px] bg-white shadow-2xl rounded-l-lg 
        overflow-hidden z-[10000] transition-[right] duration-500 ease-in-out
        ${isVisible ? 'right-[20px]' : '-right-[340px]'}
      `}
    >
      <div className="flex justify-end px-2 py-1 bg-gray-100">
        <button
          onClick={() => setIsVisible(false)}
          className="
            p-0 text-2xl leading-none text-gray-500 cursor-pointer bg-none border-none
            transition-all duration-200 ease-in-out
            hover:text-black hover:rotate-90 hover:scale-110
          "
          aria-label="Close"
        >
          &times;
        </button>
      </div>
      <div className="flex items-center justify-center w-full min-h-[250px]">
        <div id={adId} style={{ width: '100%' }}></div>
      </div>
    </div>
  );
};

export default SideAlertAd;