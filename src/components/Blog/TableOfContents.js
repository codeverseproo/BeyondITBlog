'use client';

import { useEffect, useState, useRef } from 'react';

const TOCItem = ({ id, text, active, level }) => (
  <a
    href={`#${id}`}
    className={`block py-1 text-sm transition-colors duration-200 border-l-2 pl-3 ${
      level === 2
        ? 'border-l-primary/60'
        : 'border-l-primary/30 pl-5'
    } ${
      active
        ? 'text-cobalt-text font-medium border-l-primary'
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
  const observerRef = useRef(null);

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

  // Desktop sidebar only — the article template renders this inside a
  // `hidden lg:block` aside; mobile uses the InlineTOC <details> in
  // the article body. The old mobile branch here (resize listener +
  // toggle button) was unreachable dead code.
  return (
    <nav
      className="hidden lg:block sticky top-24 self-start max-h-[calc(100vh-8rem)] overflow-y-auto"
      aria-label="Table of contents"
    >
      <p className="text-sm font-medium text-muted-foreground mb-4">
        On this page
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