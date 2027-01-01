'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';

const SearchModal = ({ posts = [], onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);
  const router = useRouter();

  // Debounced search: the input only sets the query; this effect runs
  // the (cheap, local) filter 150 ms after typing stops.
  useEffect(() => {
    const t = setTimeout(() => search(query), 150);
    return () => clearTimeout(t);
  }, [query, search]);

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
            p.tags?.some((t) => t.toLowerCase().includes(lower)) ||
            p.category?.toLowerCase().includes(lower)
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
    setTimeout(() => inputRef.current?.focus(), 50);
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
      setQuery('');
      setResults([]);
    };
  }, []);

  const navigate = (slug) => {
    onClose?.();
    router.push(`/blogs/${slug}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.min(s + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.max(s - 1, 0));
    } else if (e.key === 'Enter' && results[selected]) {
      navigate(results[selected].slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-start justify-center pt-[10vh]"
      role="dialog"
      aria-modal="true"
      aria-label="Search"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => onClose?.()} aria-hidden="true" />
      <div className="relative w-full max-w-xl mx-4 bg-background border border-border rounded-md shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-muted-foreground flex-shrink-0">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            placeholder="Search posts, topics, tags..."
            value={query}
            onChange={(e) => { setQuery(e.target.value); }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            aria-label="Search query"
            autoComplete="off"
          />
          <kbd className="hidden sm:inline-flex items-center px-2 py-0.5 text-xs text-muted-foreground bg-muted rounded border border-border">
            ESC
          </kbd>
        </div>
        {results.length > 0 && (
          <ul className="max-h-[60vh] overflow-y-auto py-2" role="listbox" aria-label="Search results">
            {results.map((post, i) => (
              <li key={post.slug} role="option" aria-selected={i === selected}>
                <Link
                  href={`/blogs/${post.slug}`}
                  onClick={() => onClose?.()}
                  className={`flex items-center gap-3 px-4 py-2.5 mx-2 rounded-md transition-colors ${
                    i === selected ? 'bg-accent/10 text-accent' : 'hover:bg-muted/50'
                  }`}
                >
                  {/* Thumbnail rows (2026 platform spec §4): 48×36 thumb,
                      title, tag, date. No dead space in the modal.
                      Phase 13: plain <img> from the search index's
                      prebuilt 192w WebP thumb — no next/image (this is
                      a client component; the manifest must not ship to
                      the client) and no runtime optimisation. No thumb
                      renders the accent block, never a full-size JPEG
                      squeezed into 48px. */}
                  {post.thumb ? (
                    <span className="relative block w-12 h-9 shrink-0 overflow-hidden rounded-md bg-muted">
                      <img
                        src={post.thumb}
                        alt=""
                        width={48}
                        height={36}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </span>
                  ) : (
                    <span className="block w-12 h-9 shrink-0 rounded-md bg-accent" aria-hidden="true" />
                  )}
                  <span className="min-w-0">
                    <span className="block text-sm font-medium line-clamp-1">{post.title}</span>
                    <span className="block text-xs text-muted-foreground mt-0.5 line-clamp-1">
                      {(post.tags?.[0] || 'Essays')}
                      {post.date ? ` · ${format(new Date(post.date), 'd MMM yyyy')}` : ''}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        {query && !results.length && (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground">
            No results for &ldquo;{query}&rdquo;
          </div>
        )}
        {!query && (
          <div className="px-4 py-6 text-center text-xs text-muted-foreground">
            Type to search all posts
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchModal;