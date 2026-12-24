'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'beyondit_session_reads';

const SessionReadCounter = () => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    try {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      const current = stored ? JSON.parse(stored) : [];
      setCount(Array.isArray(current) ? current.length : 0);
    } catch {
      setCount(0);
    }
  }, []);

  if (count === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 left-6 z-40 hidden sm:flex items-center gap-2 px-3 py-2 bg-muted/95 backdrop-blur-sm border border-border rounded-full text-xs text-muted-foreground shadow-md"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
      </svg>
      <span>{count} post{count !== 1 ? 's' : ''} read this session</span>
    </div>
  );
};

export const useTrackRead = (slug) => {
  useEffect(() => {
    if (!slug) return;
    try {
      const stored = window.sessionStorage.getItem(STORAGE_KEY);
      const current = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(current)) return;
      if (!current.includes(slug)) {
        const updated = [...current, slug].slice(-50);
        window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    } catch {
      // Ignore storage errors
    }
  }, [slug]);
};

export default SessionReadCounter;
