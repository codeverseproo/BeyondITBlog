"use client";

import React, { useState, useCallback } from "react";

export default function CopyCodeButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async (e) => {
    const button = e.currentTarget;
    const wrapper = button.closest('.relative.group');
    const pre = wrapper?.querySelector('pre');
    const code = pre?.innerText || '';

    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = code;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (e) {
        // ignore
      }
      document.body.removeChild(textArea);
    }
  }, []);

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? "Copied" : "Copy code"}
      className={`
        absolute top-3 right-3
        px-3 py-1.5 rounded-md text-xs font-medium
        transition-all duration-200
        border opacity-0 group-hover:opacity-100 focus:opacity-100
        ${copied
          ? "bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400 opacity-100"
          : "bg-dark/5 dark:bg-light/10 border-dark/10 dark:border-light/10 text-dark/60 dark:text-light/60 hover:bg-dark/10 dark:hover:bg-light/20 hover:text-dark dark:hover:text-light"
        }
      `}
    >
      {copied ? (
        <span className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
          Copied
        </span>
      ) : (
        <span className="flex items-center gap-1.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
            <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
          </svg>
          Copy
        </span>
      )}
    </button>
  );
}
