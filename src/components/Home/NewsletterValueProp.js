"use client";
import React from "react";
import { useNewsletter } from "@/src/hooks/useNewsletter";
import Link from "next/link";

const benefits = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
      </svg>
    ),
    title: "Deep-Dive Essays",
    desc: "2,000+ word technical breakdowns with working code, architecture diagrams, and production gotchas.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    ),
    title: "Early Access",
    desc: "Get posts 48 hours before they go public. Plus exclusive content never published on the blog.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
      </svg>
    ),
    title: "Curated Resources",
    desc: "Every issue includes 3 hand-picked tools, papers, or repos worth your time. No sponsored filler.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Weekly. No Spam.",
    desc: "One email every Sunday. Unsubscribe in one click. We respect your inbox like we respect our production clusters.",
  },
];

const sampleIssues = [
  { title: "The MCP Production Playbook", date: "May 2026" },
  { title: "Next.js 16: What Actually Changed", date: "Apr 2026" },
  { title: "React Fiber Deadlocks in the Wild", date: "Mar 2026" },
];

const NewsletterValueProp = () => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();
  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* Left: Benefits */}
        <div>
          <p className="text-xs font-semibold tracking-widest uppercase text-cobalt-text dark:text-cobalt-text mb-2">
            The Newsletter
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-dark dark:text-light tracking-tight font-mr mb-3">
            Get the signal, skip the noise
          </h2>
          <p className="text-dark/70 dark:text-light/70 font-in text-base mb-6">
            BeyondIT is a weekly briefing for senior engineers who want to ship faster, think deeper, and stay ahead of the curve.
          </p>

          <div className="space-y-4">
            {benefits.map((b, i) => (
              <div key={i} className="flex gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 dark:bg-accentDark/10 flex items-center justify-center text-cobalt-text dark:text-cobalt-text shrink-0">
                  {b.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-dark dark:text-light text-sm">{b.title}</h3>
                  <p className="text-dark/60 dark:text-light/60 text-sm font-in leading-relaxed">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Form + Sample Issues */}
        <div className="space-y-6">
          <div className="p-6 rounded-lg bg-light dark:bg-dark border border-dark/10 dark:border-light/10 shadow-sm">
            {isSuccess ? (
              <div className="flex items-center gap-3 text-green-600 dark:text-green-400">
                <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="font-semibold">{message || "You are subscribed!"}</span>
              </div>
            ) : (
              <form
                onSubmit={(e) => subscribe(e, { utm_source: "beyondit.blog", utm_medium: "newsletter_section" })}
                className="space-y-3"
              >
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-dark/5 dark:bg-light/5 text-dark dark:text-light placeholder:text-dark/60 dark:placeholder:text-light/60 border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-cobalt-text font-in text-sm disabled:opacity-60"
                  required
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full px-4 py-3 rounded-xl bg-primary text-light font-semibold text-sm hover:bg-primaryDark transition-colors duration-300 shadow-md disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Subscribing...
                    </>
                  ) : (
                    "Join The Signal — Free"
                  )}
                </button>
                {isError && <p className="text-sm text-red-500">{message}</p>}
                <p className="text-xs text-dark/60 dark:text-light/60 text-center font-in">
                  Join senior engineers who ship production code. No spam. Unsubscribe anytime.
                </p>
              </form>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-dark/60 dark:text-light/60 mb-3">
              Recent Issues
            </p>
            <div className="space-y-2">
              {sampleIssues.map((issue, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl bg-dark/5 dark:bg-light/5 border border-dark/5 dark:border-light/5"
                >
                  <span className="text-sm font-medium text-dark dark:text-light">{issue.title}</span>
                  <span className="text-xs text-dark/60 dark:text-light/60 font-in">{issue.date}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default NewsletterValueProp;
