"use client";
import { useNewsletter } from "@/src/hooks/useNewsletter";

export default function NewsletterForm({
  variant = "default",
  onSuccess,
  placeholder = "Enter your email",
  buttonText = "Subscribe",
  successText = "You are in. Check your inbox.",
  utmMedium = "newsletter_form",
}) {
  const { email, setEmail, status, message, subscribe } = useNewsletter();

  const handleSubmit = async (e) => {
    await subscribe(e, {
      utm_source: "beyondit.blog",
      utm_medium: utmMedium,
    });
    if (onSuccess) onSuccess();
  };

  const isInline = variant === "inline";
  const isHero = variant === "hero";
  const isCard = variant === "card";

  if (status === "success") {
    return (
      <div
        className={`flex items-center gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-5 py-4 text-emerald-700 dark:text-emerald-400 ${
          isInline ? "w-full" : ""
        }`}
      >
        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
        <span className="text-sm font-medium">{message || successText}</span>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative ${isInline ? "flex sm:flex-row flex-col gap-2 w-full" : ""} ${
        isHero ? "flex flex-col sm:flex-row gap-3 w-full max-w-md" : ""
      } ${isCard ? "flex flex-col gap-4 w-full" : "flex flex-col gap-3 w-full"}`}
      noValidate
    >
      <div className={`relative ${isInline || isHero ? "flex-grow" : "w-full"}`}>
        <input
          type="email"
          aria-label="Email address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={placeholder}
          disabled={status === "loading"}
          required
          className={`w-full rounded-xl bg-light dark:bg-dark text-dark dark:text-light placeholder:text-muted-foreground border border-border focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed font-in transition-all ${
            isInline
              ? "px-4 py-3 text-sm rounded-lg"
              : isHero
              ? "px-5 py-4 text-base rounded-full"
              : "px-5 py-4 text-base rounded-xl"
          } ${status === "error" ? "border-red-500 focus:ring-red-500" : ""}`}
        />
      </div>

      <button
        type="submit"
        disabled={status === "loading"}
        className={`shrink-0 font-semibold text-light bg-primary hover:bg-primaryDark disabled:opacity-70 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 ${
          isInline
            ? "px-6 py-3 rounded-lg text-sm whitespace-nowrap shadow-sm"
            : isHero
            ? "px-8 py-4 rounded-full text-base shadow-premium"
            : "px-5 py-4 rounded-xl text-lg w-full shadow-md"
        }`}
      >
        {status === "loading" ? "Joining..." : buttonText}
      </button>

      {status === "error" ? (
        <p
          role="alert"
          className={`text-red-600 dark:text-red-400 text-sm flex items-center gap-1 ${
            isInline || isHero ? "absolute -bottom-7 left-0" : "mt-2"
          }`}
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
