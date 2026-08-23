'use client';

import SearchModal from '@/src/components/Blog/SearchModal';
import { blogs } from '@/.velite/generated';
import { useState, useEffect } from 'react';

export default function SearchWrapper() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground border border-border rounded-lg px-3 py-1.5 opacity-50">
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
        onClick={() => setIsOpen(true)}
        aria-label="Search posts (Ctrl+K)"
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors border border-border rounded-lg px-3 py-1.5 hover:border-primary/40"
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
          posts={blogs.map((b) => ({ slug: b.slug, title: b.title, description: b.description, tags: b.tags, category: b.category }))}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}