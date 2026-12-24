"use client";
import React from "react";
import { useNewsletter } from "@/src/hooks/useNewsletter";

const LeadMagnet = () => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();

  const isSuccess = status === "success";
  const isLoading = status === "loading";
  const isError = status === "error";

  return (
    <section className="w-full max-w-[1200px] mx-auto py-10 px-4 sm:px-6 lg:px-8">
      <div className="relative rounded-[2rem] bg-dark text-light dark:bg-light dark:text-dark px-6 py-10 md:py-14 md:px-12 overflow-hidden flex flex-col md:flex-row items-center justify-between shadow-premium group">
        {/* Decorative background shapes */}
        <div className="absolute top-0 right-[-10%] w-64 h-64 bg-accent/30 rounded-full blur-[80px] group-hover:bg-accent/40 transition-colors duration-500"></div>
        <div className="absolute bottom-[-10%] left-[-10%] w-64 h-64 bg-accentDark/30 rounded-full blur-[80px] group-hover:bg-accentDark/40 transition-colors duration-500"></div>

        <div className="w-full md:w-1/2 z-10 mb-6 md:mb-0 text-center md:text-left">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight tracking-tight mb-3 text-balance">
            Join The Signal
          </h2>
          <p className="text-base md:text-lg opacity-80 font-in max-w-md mx-auto md:mx-0 text-balance">
            One email every Sunday. Deep technical essays, curated resources, and production insights you will not find on the blog.
          </p>
        </div>

        <div className="w-full md:w-5/12 z-10">
          {isSuccess ? (
            <div className="flex flex-col gap-3 bg-light/10 dark:bg-dark/10 p-5 rounded-2xl backdrop-blur-md border border-emerald-500/30 dark:border-emerald-500/30">
              <div className="flex items-center gap-3 text-emerald-400">
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-semibold text-base">{message}</span>
              </div>
              <p className="text-sm opacity-70">
                Welcome to The Signal. Check your inbox for the confirmation email.
              </p>
            </div>
          ) : (
            <form
              onSubmit={subscribe}
              className="flex flex-col gap-3 bg-light/10 dark:bg-dark/10 p-5 rounded-2xl backdrop-blur-md border border-light/20 dark:border-dark/20"
            >
              <input
                type="email"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                disabled={isLoading}
                className={`w-full px-4 py-3.5 rounded-xl bg-light dark:bg-dark text-dark dark:text-light placeholder:text-muted-foreground border-none focus:ring-2 focus:ring-accent outline-none font-in disabled:opacity-50 ${
                  isError ? "ring-2 ring-red-500" : ""
                }`}
                required
              />
              <button
                type="submit"
                disabled={isLoading}
                className="w-full px-4 py-3.5 rounded-xl bg-primary text-light font-bold text-base hover:bg-primaryDark transition-colors duration-300 shadow-md font-mr disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                <p className="text-sm text-red-400 flex items-center gap-1">
                  <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {message}
                </p>
              )}
              <p className="text-xs text-center opacity-70 mt-1 font-in">
                No spam. Unsubscribe anytime.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

export default LeadMagnet;
