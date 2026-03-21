"use client";
import { useEffect, useState, useRef } from "react";

const SubscribePopup = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [hasShown, setHasShown] = useState(false);
  const popupRef = useRef();

  // Allow popup to show on exit intent
  useEffect(() => {
    const handleMouseLeave = (e) => {
      if (e.clientY <= 0 && !hasShown) {
        setShowPopup(true);
        setHasShown(true);
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [hasShown]);

  // Optional fallback after 15s to not be too aggressive
  useEffect(() => {
    if (hasShown) return;

    const timer = setTimeout(() => {
      setShowPopup(true);
      setHasShown(true);
    }, 15000);

    return () => clearTimeout(timer);
  }, [hasShown]);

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
    <div className="fixed inset-0 z-[100] bg-dark/60 backdrop-blur-md flex items-center justify-center p-4">
      <div
        ref={popupRef}
        className="relative w-full max-w-lg bg-light dark:bg-surfaceDark rounded-3xl shadow-premium border border-dark/10 dark:border-light/10 animate-slideInUp overflow-hidden"
      >
        {/* Decorative corner glows */}
        <div className="absolute top-[-20%] right-[-20%] w-48 h-48 bg-primary/20 rounded-full blur-[60px] pointer-events-none"></div>

        {/* Close Button */}
        <button
          onClick={() => setShowPopup(false)}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-dark/5 dark:bg-light/10 text-dark/60 hover:text-dark dark:text-light/60 dark:hover:text-light transition-colors z-20"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="p-8 md:p-12 text-center flex flex-col items-center relative z-10">
          <div className="w-16 h-16 bg-primary/10 rounded-max flex items-center justify-center mb-6 border border-primary/20">
            <span className="text-3xl">🚀</span>
          </div>
          
          <h3 className="text-2xl md:text-3xl font-bold font-mr text-dark dark:text-light mb-3 tracking-tight">
            Join the <span className="text-primary">Signal</span>
          </h3>
          
          <p className="text-dark/70 dark:text-mutedDark font-in mb-8 leading-relaxed">
            Get deep technical clarity on AI, systems, and performance optimization straight to your inbox. Join 10,000+ builders.
          </p>
          
          <form className="w-full flex flex-col gap-4" onSubmit={(e) => { e.preventDefault(); setShowPopup(false); }}>
            <input 
              type="email" 
              placeholder="Enter your email" 
              className="w-full px-5 py-4 rounded-xl bg-surfaceLight dark:bg-dark text-dark dark:text-light border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-primary font-in shadow-inner"
              required
            />
            <button 
              type="submit" 
              className="w-full px-5 py-4 rounded-xl bg-primary text-light font-bold text-lg hover:bg-primaryDark transition-all duration-300 shadow-premium hover:-translate-y-1 font-mr"
            >
              Get Free Access
            </button>
          </form>
          
          <p className="text-xs text-muted dark:text-mutedDark mt-6 font-in opacity-80">
            No spam. Only signal. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscribePopup;
