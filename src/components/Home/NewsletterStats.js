"use client";
import { useEffect, useState } from "react";

export default function NewsletterStats() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/newsletter-stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.success && data.stats) {
          setStats(data.stats);
        }
      })
      .catch(() => {
        // Fallback gracefully to static label
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const formatNumber = (num) => {
    if (!num && num !== 0) return null;
    if (num >= 1000) return `${(num / 1000).toFixed(1)}k`;
    return num.toString();
  };

  const totalText = formatNumber(stats?.totalSubscribers);
  const activeText = formatNumber(stats?.activeSubscribers);

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2 min-h-[44px] flex items-center justify-center">
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
        <div className="flex items-center gap-2.5">
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" aria-hidden="true" />
          <span className="text-sm font-semibold text-dark/80 dark:text-light/80 tracking-tight">
            {stats?.name || "BeyondIT Newsletter"}
          </span>
        </div>

        {totalText ? (
          <div className="flex items-center gap-2 bg-dark/[0.04] dark:bg-light/[0.06] px-4 py-1.5 rounded-full border border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Subscribers
            </span>
            <span className="text-sm font-bold text-dark dark:text-light font-mr">
              {totalText}
            </span>
          </div>
        ) : null}

        {activeText ? (
          <div className="flex items-center gap-2 bg-dark/[0.04] dark:bg-light/[0.06] px-4 py-1.5 rounded-full border border-border">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Active
            </span>
            <span className="text-sm font-bold text-dark dark:text-light font-mr">
              {activeText}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
