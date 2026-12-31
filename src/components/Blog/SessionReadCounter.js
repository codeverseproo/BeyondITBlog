'use client';

import { useEffect, useState } from 'react';

const SessionReadCounter = () => {
  const [mounted, setMounted] = useState(false);
  const [count, setCount] = useState(0);

  useEffect(() => {
    setMounted(true);
    let current = [];
    try {
      const stored = localStorage.getItem('beyondit_reads');
      current = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(current)) current = [];
    } catch {
      current = [];
    }
    setCount(current.length);
  }, []);

  if (!mounted || count === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 left-6 z-50 flex items-center gap-2 px-3 py-2 bg-muted/80 dark:bg-dark/80 backdrop-blur-sm border border-border rounded-lg text-xs text-muted-foreground shadow-md"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
      </svg>
      <span>{count} post{count !== 1 ? 's' : ''} read this session</span>
    </div>
  );
};

export const useTrackRead = (slug) => {
  useEffect(() => {
    const KEY = 'beyondit_reads';
    let current = [];
    try {
      const stored = localStorage.getItem(KEY);
      current = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(current)) current = [];
    } catch {
      current = [];
    }
    const already = current.includes(slug);
    if (!already) {
      const updated = [...current, slug].slice(-50); // keep last 50
      localStorage.setItem(KEY, JSON.stringify(updated));
    }
  }, [slug]);
};

export default SessionReadCounter;