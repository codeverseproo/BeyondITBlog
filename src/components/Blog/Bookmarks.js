'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

const BOOKMARKS_KEY = 'beyondit_bookmarks';

const Bookmarks = () => {
  const [bookmarks, setBookmarks] = useState([]);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(BOOKMARKS_KEY);
    if (stored) {
      try {
        setBookmarks(JSON.parse(stored));
      } catch {
        setBookmarks([]);
      }
    }
  }, []);

  const removeBookmark = (slug) => {
    const updated = bookmarks.filter((b) => b.slug !== slug);
    setBookmarks(updated);
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(updated));
  };

  const hasBookmark = (slug) => bookmarks.some((b) => b.slug === slug);

  return (
    <div>
      {bookmarks.length > 0 && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-expanded={isOpen}
          aria-label={`Saved posts (${bookmarks.length})`}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill={isOpen ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
          </svg>
          Saved ({bookmarks.length})
        </button>
      )}

      {isOpen && (
        <div
          className="mt-4 p-4 bg-muted/30 dark:bg-muted/10 rounded-lg border border-border"
          role="navigation"
          aria-label="Bookmarked posts"
        >
          {bookmarks.length === 0 ? (
            <p className="text-sm text-muted-foreground">No saved posts yet.</p>
          ) : (
            <div className="space-y-3">
              {bookmarks.map((b) => (
                <div key={b.slug} className="flex items-start justify-between gap-2">
                  <Link
                    href={`/blogs/${b.slug}`}
                    className="text-sm font-medium hover:text-cobalt-text transition-colors line-clamp-2"
                  >
                    {b.title}
                  </Link>
                  <button
                    onClick={() => removeBookmark(b.slug)}
                    className="text-muted-foreground hover:text-red-500 transition-colors flex-shrink-0"
                    aria-label={`Remove "${b.title}" from saved posts`}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export const BookmarkButton = ({ slug, title }) => {
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(BOOKMARKS_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      setBookmarked(parsed.some((b) => b.slug === slug));
    }
  }, [slug]);

  const toggle = () => {
    const stored = localStorage.getItem(BOOKMARKS_KEY);
    let current = stored ? JSON.parse(stored) : [];
    if (bookmarked) {
      current = current.filter((b) => b.slug !== slug);
    } else {
      current = [...current, { slug, title }];
    }
    localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(current));
    setBookmarked(!bookmarked);
  };

  return (
    <button
      onClick={toggle}
      aria-label={bookmarked ? 'Remove from saved posts' : 'Save post'}
      aria-pressed={bookmarked}
      className="text-muted-foreground hover:text-cobalt-text transition-colors"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
};

export default Bookmarks;