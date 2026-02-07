"use client";
import { useEffect, useState, useRef } from "react";

const SubscribePopup = () => {
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [hasShown, setHasShown] = useState(false);
  const popupRef = useRef();

  // Load iframe invisibly first
  const [iframeReady, setIframeReady] = useState(false);



  useEffect(() => {
    // Defer iframe creation
    const loadIframe = () => {
      const iframe = document.createElement("iframe");
      iframe.src =
        "https://embeds.beehiiv.com/a4614dfe-c09f-47c9-89d0-8d3304086cb3";
      iframe.width = "100%";
      iframe.height = "320";
      iframe.style.display = "none";
      iframe.onload = () => {
        setIframeLoaded(true);
        iframe.remove(); // Cleanup hidden one
      };
      document.body.appendChild(iframe);
    };

    if ('requestIdleCallback' in window) {
      requestIdleCallback(loadIframe, { timeout: 5000 });
    } else {
      setTimeout(loadIframe, 3000);
    }
  }, []);

  // Now allow popup to show on exit intent
  useEffect(() => {
    if (!iframeLoaded) return;

    const handleMouseLeave = (e) => {
      if (e.clientY <= 0 && !hasShown) {
        setShowPopup(true);
        setHasShown(true);
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [iframeLoaded, hasShown]);

  // Optional fallback after 10s
  useEffect(() => {
    if (!iframeLoaded || hasShown) return;

    const timer = setTimeout(() => {
      setShowPopup(true);
      setHasShown(true);
    }, 10000);

    return () => clearTimeout(timer);
  }, [iframeLoaded, hasShown]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setShowPopup(false);
      }
    };

    if (showPopup) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPopup]);

  if (!showPopup) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={popupRef}
        className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 animate-fadeInUp overflow-hidden"
      >
        {/* Close Button */}
        <button
          onClick={() => setShowPopup(false)}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 dark:hover:text-white text-xl"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Render iframe only when popup is shown */}
        <iframe
          src="https://embeds.beehiiv.com/a4614dfe-c09f-47c9-89d0-8d3304086cb3"
          width="100%"
          height="320"
          frameBorder="0"
          scrolling="no"
          style={{
            border: "none",
            width: "100%",
            backgroundColor: "transparent",
          }}
        ></iframe>
      </div>
    </div>
  );
};

export default SubscribePopup;

