'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

let cachedPosts = null;

const SearchModal = ({ posts: initialPosts, onClose }) => {
  const [posts, setPosts] = useState(initialPosts || cachedPosts || []);
  const [loading, setLoading] = useState(!initialPosts && !cachedPosts);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (initialPosts || cachedPosts) return;
    let cancelled = false;
    fetch('/search-index.json')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (cancelled) return;
        cachedPosts = Array.isArray(data) ? data : [];
        setPosts(cachedPosts);
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [initialPosts]);

  const search = useCallback(
    (q) => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      const lower = q.toLowerCase();
      const filtered = posts
        .filter(
          (p) =>
            p.title?.toLowerCase().includes(lower) ||
            p.description?.toLowerCase().includes(lower) ||
            p.tags?.some((t) => t.toLowerCase().includes(lower))
        )
        .slice(0, 8);
      setResults(filtered);
      setSelected(0);
    },
    [posts]
  );

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 30);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  const navigate = (slug) => {
    onClose?.();
    router.push(`/blogs/${slug}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, Math.max(0, results.length - 1)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && results[selected]) {
      navigate(results[selected].slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-start justify-center pt-[10vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search articles"
    >
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={() => onClose?.()}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-xl mx-4 bg-background text-foreground border border-border rounded-xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground flex-shrink-0" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search posts, topics, tags..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              search(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground border-0 focus:ring-0"
            aria-label="Search query"
            autoComplete="off"
          />
          <button
            type="button"
            onClick={() => onClose?.()}
            className="inline-flex items-center px-2 py-0.5 text-xs text-muted-foreground hover:text-foreground bg-muted rounded border border-border"
            aria-label="Close search"
          >
            ESC
          </button>
        </div>
        {results.length > 0 ? (
          <ul className="max-h-[60vh] overflow-y-auto py-2" role="listbox" aria-label="Search results">
            {results.map((post, i) => (
              <li key={post.slug} role="option" aria-selected={i === selected}>
                <Link
                  href={`/blogs/${post.slug}`}
                  onClick={() => onClose?.()}
                  className={`flex flex-col px-4 py-3 mx-2 rounded-lg transition-colors ${
                    i === selected ? 'bg-primary/10 text-primary dark:text-accentDark' : 'hover:bg-muted/70'
                  }`}
                >
                  <span className="text-sm font-medium line-clamp-1">{post.title}</span>
                  <span className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{post.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        {query && !results.length ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            {loading ? 'Loading search index...' : `No results for "${query}"`}
          </div>
        ) : null}
        {!query ? (
          <div className="px-4 py-6 text-center text-xs text-muted-foreground">
            {loading ? 'Loading articles...' : `Search across ${posts.length} articles`}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default SearchModal;
