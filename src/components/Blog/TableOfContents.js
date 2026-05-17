'use client';

import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

const TOCItem = ({ id, text, active, level }) => (
  <a
    href={`#${id}`}
    className={`block py-1 text-sm transition-colors duration-200 border-l-2 pl-3 ${
      level === 2
        ? 'border-l-primary/60'
        : 'border-l-primary/30 pl-5'
    } ${
      active
        ? 'text-primary font-medium border-l-primary'
        : 'text-muted-foreground/70 hover:text-foreground border-l-primary/40'
    }`}
    onClick={(e) => {
      e.preventDefault();
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }}
  >
    {text}
  </a>
);

const TableOfContents = ({ headings = [] }) => {
  const [activeId, setActiveId] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const observerRef = useRef(null);

  useEffect(() => {
    setIsMobile(window.innerWidth < 1024);
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!headings.length) return;

    const ids = headings.map((h) => h.id);

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: 0 }
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observerRef.current.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [headings]);

  if (!headings.length) return null;

  if (isMobile) {
    return (
      <div className="mb-8 lg:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          aria-expanded={isOpen}
          aria-controls="toc-mobile"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="15" y2="18" />
          </svg>
          {isOpen ? 'Hide' : 'Show'} Table of Contents
        </button>
        {isOpen && (
          <div
            id="toc-mobile"
            className="mt-3 p-4 bg-muted/30 dark:bg-muted/10 rounded-lg border border-border"
            role="navigation"
            aria-label="Table of contents"
          >
            {headings.map((h) => (
              <TOCItem
                key={h.id}
                id={h.id}
                text={h.text}
                level={h.level}
                active={activeId === h.id}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <nav
      className="hidden lg:block sticky top-24 self-start max-h-[calc(100vh-8rem)] overflow-y-auto"
      aria-label="Table of contents"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
        On This Page
      </p>
      <div className="space-y-1">
        {headings.map((h) => (
          <TOCItem
            key={h.id}
            id={h.id}
            text={h.text}
            level={h.level}
            active={activeId === h.id}
          />
        ))}
      </div>
    </nav>
  );
};

export default TableOfContents;