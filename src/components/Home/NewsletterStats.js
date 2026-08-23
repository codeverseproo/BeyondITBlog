"use client";
import { useEffect, useState } from "react";

export default function NewsletterStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/newsletter-stats", { cache: "no-store" });
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
      }
    } catch {
      // silent fail
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex items-center justify-center gap-2 text-dark/40 dark:text-light/40">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-medium tracking-wide">Connecting...</span>
        </div>
      </div>
    );
  }

  const formatNumber = (num) => {
    if (!num && num !== 0) return "—";
    if (num >= 1000) return (num / 1000).toFixed(1) + "k";
    return num.toString();
  };

  const hasSubscribers = stats?.totalSubscribers !== undefined && stats?.totalSubscribers !== null;
  const hasActive = stats?.activeSubscribers !== undefined && stats?.activeSubscribers !== null;

  return (
    <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2">
      <div className="flex flex-wrap items-center justify-center gap-3 md:gap-6">
        {/* Newsletter name with live pulse */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </div>
          <span className="text-sm font-semibold text-dark/70 dark:text-light/70 tracking-tight">
            {stats?.name || "BeyondIT Newsletter"}
          </span>
        </div>

        {hasSubscribers && (
          <div className="flex items-center gap-2 bg-dark/[0.04] dark:bg-light/[0.04] px-4 py-2 rounded-full border border-dark/[0.06] dark:border-light/[0.06]">
            <span className="text-xs font-medium text-dark/40 dark:text-light/40 uppercase tracking-wider">
              Subscribers
            </span>
            <span className="text-sm font-bold text-dark dark:text-light font-mr">
              {formatNumber(stats.totalSubscribers)}
            </span>
          </div>
        )}

        {hasActive && (
          <div className="flex items-center gap-2 bg-dark/[0.04] dark:bg-light/[0.04] px-4 py-2 rounded-full border border-dark/[0.06] dark:border-light/[0.06]">
            <span className="text-xs font-medium text-dark/40 dark:text-light/40 uppercase tracking-wider">
              Active
            </span>
            <span className="text-sm font-bold text-dark dark:text-light font-mr">
              {formatNumber(stats.activeSubscribers)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
