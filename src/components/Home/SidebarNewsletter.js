"use client";
import React from "react";
import { useNewsletter } from "@/src/hooks/useNewsletter";

const SidebarNewsletter = () => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();

  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <div className="w-full bg-gradient-to-br from-primary/10 to-accent/10 dark:from-primary/20 dark:to-accent/20 p-6 rounded-2xl border border-primary/20 dark:border-primary/30">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">📡</span>
        <h4 className="font-bold text-dark dark:text-light text-lg">The Signal</h4>
      </div>
      <p className="text-sm text-dark/70 dark:text-light/70 mb-4 leading-relaxed">
        Weekly deep-dives on AI, systems, and performance. No fluff. Just signal.
      </p>

      {isSuccess ? (
        <div className="flex items-center gap-2 py-2 px-3 rounded-lg bg-green-500/20 text-green-600 dark:text-green-400 text-sm font-medium">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          {message || "Subscribed!"}
        </div>
      ) : (
        <form onSubmit={(e) => subscribe(e, { utm_source: "beyondit.blog", utm_medium: "sidebar_widget" })} className="flex flex-col gap-2">
          <input
            type="email"
            placeholder="your@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg bg-light dark:bg-dark text-dark dark:text-light placeholder:text-dark/40 dark:placeholder:text-light/40 border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-primary text-sm disabled:opacity-60"
            required
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading}
            className="w-full px-3 py-2.5 rounded-lg bg-primary text-light font-semibold text-sm hover:bg-primaryDark transition-colors disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                ...
              </>
            ) : (
              "Join Free"
            )}
          </button>
          {isError && (
            <p className="text-xs text-red-500 font-medium">{message}</p>
          )}
        </form>
      )}
    </div>
  );
};

export default SidebarNewsletter;
