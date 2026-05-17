"use client";
import { useNewsletter } from "@/src/hooks/useNewsletter";

const ModernHero = () => {
  const { email, setEmail, status, message, subscribe } = useNewsletter();
  const isLoading = status === "loading";
  const isSuccess = status === "success";
  const isError = status === "error";

  return (
    <section className="relative w-full flex flex-col items-center justify-center pt-16 sm:pt-20 pb-8 sm:pb-10 px-4 overflow-hidden">
      {/* Background gradients for premium feel */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-accent/20 dark:bg-accentDark/20 rounded-full blur-[120px] mix-blend-multiply dark:mix-blend-screen animate-fadeIn transition-all duration-1000"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-accentDark/10 dark:bg-accent/10 rounded-full blur-[100px] mix-blend-multiply dark:mix-blend-screen animate-fadeIn transition-all duration-1000 delay-300"></div>

      <div className="relative z-10 max-w-4xl mx-auto text-center flex flex-col items-center animate-slideInUp">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-dark/5 dark:bg-light/10 border border-dark/10 dark:border-light/10 text-xs sm:text-sm font-medium mb-4 sm:mb-5 font-in backdrop-blur-md">
          <span className="flex h-2 w-2 rounded-full bg-accent animate-pulse"></span>
          Signal for Senior Builders
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-dark dark:text-light mb-4 sm:mb-5 font-mr leading-[1.1]">
          Deep Technical <br className="hidden sm:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Clarity</span>
        </h1>

        <p className="max-w-xl text-base sm:text-lg md:text-xl text-dark/70 dark:text-light/70 mb-6 sm:mb-8 leading-relaxed font-in px-2 sm:px-0">
          Essays on AI agents, systems architecture, and web performance. Written for engineers who ship production code, not tutorial followers.
        </p>

        {/* Inline Newsletter CTA in Hero */}
        {isSuccess ? (
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-green-500/20 text-green-600 dark:text-green-400 border border-green-500/30 font-medium mb-6 text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
            {message || "You are subscribed!"}
          </div>
        ) : (
          <form
            onSubmit={(e) => subscribe(e, { utm_source: "beyondit.blog", utm_medium: "hero_inline" })}
            className="w-full max-w-md flex flex-col sm:flex-row gap-2.5 mb-4"
          >
            <input
              type="email"
              placeholder="Enter your email for The Signal"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-grow px-5 py-3 rounded-full bg-light dark:bg-dark text-dark dark:text-light placeholder:text-dark/40 dark:placeholder:text-light/40 border border-dark/10 dark:border-light/10 focus:outline-none focus:ring-2 focus:ring-primary font-in text-sm disabled:opacity-60"
              required
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading}
              className="px-6 py-3 rounded-full bg-primary text-light font-semibold text-sm hover:bg-primaryDark transition-all duration-300 shadow-md whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
          </form>
        )}
        {isError && (
          <p className="text-sm text-red-500 font-medium mb-4">{message}</p>
        )}

        <p className="text-xs text-dark/40 dark:text-light/40 font-in">
          Join 10,000+ developers. Unsubscribe anytime. No spam, ever.
        </p>
      </div>
    </section>
  );
};

export default ModernHero;
