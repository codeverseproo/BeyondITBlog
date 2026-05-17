"use client";
import React from "react";
import { useNewsletter } from "@/src/hooks/useNewsletter";

const NewsletterEmbed = () => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();

  const isSuccess = status === "success";
  const isLoading = status === "loading";
  const isError = status === "error";

  if (isSuccess) {
    return (
      <div className="w-full flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 rounded-lg text-emerald-400">
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <span className="text-sm font-medium">{message}</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={subscribe}
      className="w-full flex sm:flex-row flex-col gap-2 relative z-10"
    >
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        disabled={isLoading}
        className={`flex-grow px-4 py-3 rounded-lg bg-light dark:bg-dark text-dark dark:text-light border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-primary font-in text-sm disabled:opacity-50 ${
          isError ? "border-red-500 focus:ring-red-500" : ""
        }`}
        required
      />
      <button
        type="submit"
        disabled={isLoading}
        className="px-6 py-3 rounded-lg bg-primary text-light font-semibold text-sm hover:bg-primaryDark transition-colors shadow-sm font-mr whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Joining...
          </>
        ) : (
          "Subscribe"
        )}
      </button>
      {isError && (
        <p className="absolute -bottom-6 left-0 text-xs text-red-400 flex items-center gap-1">
          <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {message}
        </p>
      )}
    </form>
  );
};

export default NewsletterEmbed;
