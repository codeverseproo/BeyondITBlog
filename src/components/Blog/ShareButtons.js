"use client";

import { useState } from "react";

// Share buttons — native share sheet where the browser has one,
// otherwise copy link. No share counts (none exist), no third party.
const ShareButtons = ({ title, url }) => {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("input");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const share = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User dismissed the sheet — fall through to copy.
      }
    }
    await copyLink();
  };

  return (
    <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Share this essay">
      <span className="text-sm font-medium text-muted-foreground">Share this essay</span>
      <button
        type="button"
        onClick={share}
        aria-label="Share this article"
        className="inline-flex items-center justify-center min-h-11 min-w-11 px-5 rounded-md bg-accent text-on-accent font-semibold text-sm hover:bg-accent-dark transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
      >
        Share
      </button>
      <button
        type="button"
        onClick={copyLink}
        aria-live="polite"
        className="inline-flex items-center justify-center min-h-11 min-w-11 px-5 rounded-md border border-border bg-card text-sm font-semibold text-dark dark:text-light hover:border-accent transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
      >
        {copied ? "Copied" : "Copy link"}
      </button>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center min-h-11 min-w-11 px-5 rounded-md border border-border bg-card text-sm font-semibold text-dark dark:text-light hover:border-accent transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
      >
        LinkedIn
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center min-h-11 min-w-11 px-5 rounded-md border border-border bg-card text-sm font-semibold text-dark dark:text-light hover:border-accent transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2"
      >
        X
      </a>
    </div>
  );
};

export default ShareButtons;
