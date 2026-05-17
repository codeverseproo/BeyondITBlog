"use client";
import { useEffect, useState, useRef } from "react";
import { useNewsletter } from "@/src/hooks/useNewsletter";

const SubscribePopup = () => {
  const [showPopup, setShowPopup] = useState(false);
  const [hasShown, setHasShown] = useState(false);
  const popupRef = useRef();
  const { email, setEmail, status, message, subscribe } = useNewsletter();

  const isSuccess = status === "success";
  const isLoading = status === "loading";
  const isError = status === "error";

  // Allow popup to show on exit intent — once per browser session only
  useEffect(() => {
    const SESSION_KEY = 'beyondit_popup_shown';
    if (sessionStorage.getItem(SESSION_KEY)) {
      setHasShown(true);
      return;
    }

    const handleMouseLeave = (e) => {
      if (e.clientY <= 0 && !hasShown) {
        setShowPopup(true);
        setHasShown(true);
        sessionStorage.setItem(SESSION_KEY, '1');
      }
    };

    document.addEventListener("mouseleave", handleMouseLeave);
    return () => document.removeEventListener("mouseleave", handleMouseLeave);
  }, [hasShown]);

  // Optional fallback after 15s — also persist to sessionStorage
  useEffect(() => {
    if (hasShown) return;

    const SESSION_KEY = 'beyondit_popup_shown';
    if (sessionStorage.getItem(SESSION_KEY)) {
      setHasShown(true);
      return;
    }

    const timer = setTimeout(() => {
      setShowPopup(true);
      setHasShown(true);
      sessionStorage.setItem(SESSION_KEY, '1');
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

  // Auto-close on success after 3s
  useEffect(() => {
    if (isSuccess) {
      const timer = setTimeout(() => setShowPopup(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isSuccess]);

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
            Get deep technical clarity on AI, systems, and performance optimization straight to your inbox. Join the builders.
          </p>

          {isSuccess ? (
            <div className="w-full flex flex-col gap-3 bg-emerald-500/10 border border-emerald-500/20 px-5 py-4 rounded-xl">
              <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400">
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span className="font-semibold">{message}</span>
              </div>
            </div>
          ) : (
            <form
              onSubmit={subscribe}
              className="w-full flex flex-col gap-4"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading}
                className={`w-full px-5 py-4 rounded-xl bg-surfaceLight dark:bg-dark text-dark dark:text-light border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-primary font-in shadow-inner disabled:opacity-50 ${
                  isError ? "border-red-500 focus:ring-red-500" : ""
                }`}
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-5 py-4 rounded-xl bg-primary text-light font-bold text-lg hover:bg-primaryDark transition-all duration-300 shadow-premium hover:-translate-y-1 font-mr disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Joining...
                  </>
                ) : (
                  "Get Free Access"
                )}
              </button>
              {isError && (
                <p className="text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {message}
                </p>
              )}
            </form>
          )}

          <p className="text-xs text-muted dark:text-mutedDark mt-6 font-in opacity-80">
            No spam. Only signal. Unsubscribe anytime.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SubscribePopup;
