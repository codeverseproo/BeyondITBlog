"use client";
import React from "react";
import { useNewsletter } from "@/src/hooks/useNewsletter";
import Logo from "@/src/components/Header/Logo";

// The Signal — newsletter panel (spec 03 §3.4 H7). Fixed copy, cobalt
// panel, squared capture. No gradient blobs, no offset shadow.
const LeadMagnet = () => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();
  const isSuccess = status === "success";
  const isLoading = status === "loading";
  const isError = status === "error";

  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="rounded-md bg-cobalt text-white px-6 py-10 md:py-12 md:px-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="w-full md:w-1/2">
            {/* The newsletter had no logo at all — the wordmark is the
                brand mark (there is no logo image in the repo). */}
            <div className="mb-5">
              <Logo tone="light" />
            </div>
            <p className="text-sm font-medium text-white/90 mb-2">The Signal</p>
            <h2 className="font-mr font-semibold text-[clamp(28px,3.5vw,36px)] leading-tight tracking-tight mb-3">
              One signature essay every Sunday.
            </h2>
            <p className="text-base md:text-lg text-white/90 max-w-md">
              2,000+ words, working code, a named framework, and a toolkit you can run the same day.
            </p>
          </div>

          <div className="w-full md:w-5/12">
            {isSuccess ? (
              <p className="font-medium text-base border border-white/30 rounded-lg px-5 py-4" aria-live="polite">
                {message || "You are in. The next issue arrives on Sunday."}
              </p>
            ) : (
              <form onSubmit={subscribe} className="flex flex-col gap-3">
                <label htmlFor="signal-email" className="sr-only">Email address</label>
                <input
                  id="signal-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  disabled={isLoading}
                  className={`w-full min-h-12 px-4 py-3.5 rounded-lg bg-white text-[#12151A] placeholder:text-[#12151A]/40 border focus:ring-2 focus:ring-volt outline-none disabled:opacity-50 ${isError ? "border-red-500" : "border-transparent"}`}
                  required
                  aria-describedby={isError ? "signal-email-error" : "signal-email-note"}
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full min-h-12 px-4 py-3.5 rounded-lg bg-volt text-voltInk font-bold text-base hover:opacity-90 transition-opacity duration-150 disabled:opacity-70 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-cobalt"
                >
                  {isLoading ? "Subscribing…" : "Get The Signal — Sundays"}
                </button>
                {isError && (
                  <p id="signal-email-error" className="text-sm text-white font-medium">{message}</p>
                )}
                <p id="signal-email-note" className="text-sm text-white/90">
                  Join senior engineers who ship production code. Unsubscribe in one click. No spam, ever.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default LeadMagnet;
