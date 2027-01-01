'use client';

import dynamic from 'next/dynamic';
import { useState, useEffect, useRef, useCallback } from 'react';

// Phase 1: SearchModal is loaded only when search opens, and the search
// data comes from the slim public/search-index.json (slug/title/
// description/tags only, generated at build time) — NOT from importing
// the whole `@/.velite/generated` corpus (megabytes of MDX bodies) into
// a client component on every page.
const SearchModal = dynamic(() => import('@/src/components/Blog/SearchModal'), {
  ssr: false,
});

export default function SearchWrapper() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [posts, setPosts] = useState([]);
  const [indexLoaded, setIndexLoaded] = useState(false);
  const indexRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const loadIndex = useCallback(async () => {
    if (indexRef.current) return indexRef.current;
    try {
      const res = await fetch('/search-index.json');
      const data = await res.json();
      indexRef.current = Array.isArray(data) ? data : [];
    } catch {
      indexRef.current = [];
    }
    setPosts(indexRef.current);
    setIndexLoaded(true);
    return indexRef.current;
  }, []);

  const openSearch = useCallback(() => {
    setIsOpen(true);
    loadIndex();
  }, [loadIndex]);

  // ⌘K / Ctrl+K opens search from anywhere (previously advertised in the
  // UI but with no global listener at all).
  useEffect(() => {
    const handleKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsOpen((open) => {
          if (!open) loadIndex();
          return !open;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [loadIndex]);

  if (!mounted) {
    // Phase 14: no opacity-50 — the pre-hydration placeholder rendered
    // muted text at 50% opacity (~2.1:1), below the 4.5:1 floor, for
    // every first paint. It looks identical without the dimming.
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground border border-border rounded-md px-3 py-1.5">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span className="hidden sm:inline text-xs">Search</span>
        <kbd className="hidden sm:inline text-[10px] bg-muted px-1.5 py-0.5 rounded border border-border text-muted-foreground">⌘K</kbd>
      </div>
    );
  }

  return (
    <>
      <button
        onClick={openSearch}
        aria-label="Search posts (Ctrl+K)"
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded-md px-3 py-1.5 hover:border-accent/40"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <span className="hidden sm:inline text-xs">Search</span>
        <kbd className="hidden sm:inline text-[10px] bg-muted px-1.5 py-0.5 rounded border border-border text-muted-foreground">⌘K</kbd>
      </button>
      {isOpen && (
        <SearchModal
          posts={indexLoaded ? posts : []}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
