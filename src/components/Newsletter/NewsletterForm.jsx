"use client";
import { useState } from "react";
// Newsletter goes through POST /api/newsletter ONLY — that route is
// rate-limited. The old path called the Beehiiv Server Action directly
// from this client component, bypassing all rate limiting.

export default function NewsletterForm({
  variant = "default",
  onSuccess,
  placeholder = "Enter your email",
  buttonText = "Subscribe",
  // Phase 14: the visible button text ("Subscribe" / "Subscribe Now")
  // repeats across the header link, the author card and both article
  // forms, but a link to the newsletter page and a form submit are
  // different purposes — identical accessible names for different
  // purposes fail "identical links have the same purpose". Callers
  // pass a context-specific accessible name for the submit button.
  buttonAriaLabel = "Subscribe to the newsletter",
  successText = "You are in. Check your inbox.",
}) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    setMessage("");

    let result = { success: false, error: "Something went wrong." };
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      result = await res.json().catch(() => result);
      if (res.status === 429) {
        result = { success: false, error: "Too many tries — please wait a minute and try again." };
      }
    } catch {
      result = { success: false, error: "Network error. Please try again." };
    }

    if (result.success) {
      setStatus("success");
      setMessage(successText);
      setEmail("");
      if (onSuccess) onSuccess();
    } else {
      setStatus("error");
      setMessage(result.error || "Something went wrong.");
    }
  };

  const isInline = variant === "inline";
  const isHero = variant === "hero";
  const isCard = variant === "card";
  const isBand = variant === "band";

  if (status === "success") {
    return (
      <div
        className={`flex items-center gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-4 text-emerald-700 dark:text-emerald-400 ${
          isInline ? "w-full" : ""
        }`}
      >
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <span className="text-sm font-medium">{message}</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative ${isInline ? "flex sm:flex-row flex-col gap-2 w-full" : ""} ${
        isHero ? "flex flex-col sm:flex-row gap-3 w-full max-w-md" : ""
      } ${isBand ? "flex flex-col sm:flex-row gap-3 w-full" : ""} ${isCard ? "flex flex-col gap-4 w-full" : "flex flex-col gap-3 w-full"}`}
      noValidate
    >
      <div className={`relative ${isInline ? "flex-grow" : isHero ? "flex-grow" : isBand ? "flex-grow" : "w-full"}`}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          disabled={status === "loading"}
          required
          className={`w-full bg-white text-[#1B1A17] placeholder:text-[#6B655A] border border-border focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-50 disabled:cursor-not-allowed font-in transition-all ${
            isInline
              ? "px-4 py-3 text-sm rounded-lg"
              : isHero
              ? "px-5 py-4 text-base rounded-lg"
              : isBand
              ? "px-4 py-3 text-base rounded-md min-h-11"
              : isCard
              ? "px-5 py-4 text-base rounded-xl"
              : "px-5 py-4 text-base rounded-xl"
          } ${status === "error" ? "border-red-500 focus:ring-red-500" : ""}`}
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        aria-label={buttonAriaLabel}
        className={`shrink-0 font-semibold text-on-accent bg-accent hover:bg-accent-dark disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 ${
          isInline
            ? "px-6 py-3 rounded-lg text-sm whitespace-nowrap shadow-sm"
            : isHero
            ? "px-8 py-4 rounded-lg text-base shadow-card"
            : isBand
            ? "px-6 py-3 rounded-md text-sm whitespace-nowrap min-h-11"
            : isCard
            ? "px-5 py-4 rounded-xl text-lg w-full shadow-card"
            : "px-5 py-4 rounded-xl text-lg w-full shadow-card"
        }`}
      >
        {status === "loading" ? (
          <>
            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <span>Joining...</span>
          </>
        ) : (
          buttonText
        )}
      </button>

      {status === "error" && (
        <p
          className={`text-red-600 dark:text-red-400 text-sm flex items-center gap-1 ${
            isInline || isHero ? "absolute -bottom-7 left-0" : "mt-2"
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {message}
        </p>
      )}
    </form>
  );
}
