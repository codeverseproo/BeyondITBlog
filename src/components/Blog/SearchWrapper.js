'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';

const SearchModal = dynamic(() => import('@/src/components/Blog/SearchModal'), {
  ssr: false,
});

export default function SearchWrapper() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Search posts (Ctrl+K)"
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded-lg px-3 py-1.5 hover:border-primary/40"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span className="hidden sm:inline text-xs">Search</span>
        <kbd className="hidden sm:inline text-[10px] bg-muted px-1.5 py-0.5 rounded border border-border text-muted-foreground">
          ⌘K
        </kbd>
      </button>
      {isOpen ? <SearchModal onClose={() => setIsOpen(false)} /> : null}
    </>
  );
}
