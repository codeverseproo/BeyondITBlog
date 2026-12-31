"use client";
import Link from "next/link";
import Logo from "./Logo";
import SearchWrapper from "../Blog/SearchWrapper";
import { useThemeSwitch } from "../Hooks/useThemeSwitch";
import { useState, useEffect } from "react";
import { cx } from "@/src/utils";

// Masthead (2026 platform spec §2.1): sticky, 64px, paper background,
// 1px bottom border. Wordmark, nav, ⌘K search, theme toggle,
// Subscribe button. Social icons live in the footer only — not in
// the header. Nav order follows the spec; every link is a real route.
const NAV = [
  { label: "Essays", href: "/categories/all" },
  { label: "AI Agents", href: "/categories/ai-and-agents" },
  { label: "Architecture", href: "/categories/architecture" },
  { label: "Web Dev", href: "/categories/web-dev" },
  { label: "Newsletter", href: "/newsletter" },
];

const NavLinks = ({ mode, setMode, onNavigate }) => (
  <>
    {NAV.map((item) => (
      <Link
        key={item.href}
        href={item.href}
        onClick={onNavigate}
        className="text-dark dark:text-light hover:text-cobalt-text dark:hover:text-cobalt-text hover:underline text-base min-h-11 flex items-center"
      >
        {item.label}
      </Link>
    ))}
    {/* Theme toggle: text label, 44px minimum (spec 02 §2.3). */}
    <button
      onClick={() => setMode(mode === "light" ? "dark" : "light")}
      className="min-w-11 min-h-11 px-3 flex items-center justify-center rounded-md border border-border bg-card text-sm font-medium text-dark dark:text-light hover:border-primary transition-colors"
      aria-label={mode === "light" ? "Switch to dark theme" : "Switch to light theme"}
    >
      {mode === "light" ? "Dark" : "Light"}
    </button>
  </>
);

const Header = () => {
  const [mode, setMode] = useThemeSwitch();
  const [click, setClick] = useState(false);
  const toggle = () => setClick(!click);

  useEffect(() => {
    document.body.style.overflow = click ? 'hidden' : 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [click]);

  return (
    <header className="sticky top-0 z-50 w-full h-16 bg-light dark:bg-dark border-b border-border">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Logo />

        <button
          className="inline-block lg:hidden z-[100] min-w-11 min-h-11 flex items-center justify-center"
          onClick={toggle}
          aria-label="Menu"
          aria-expanded={click}
        >
          <div className="w-6 cursor-pointer relative h-5">
            <span className="absolute top-0 left-0 w-full h-0.5 bg-dark dark:bg-light transition-transform duration-150" style={{ transform: click ? "rotate(45deg) translateY(8px)" : "rotate(0) translateY(0)" }} />
            <span className="absolute top-2 left-0 w-full h-0.5 bg-dark dark:bg-light transition-opacity duration-150" style={{ opacity: click ? 0 : 1 }} />
            <span className="absolute bottom-0 left-0 w-full h-0.5 bg-dark dark:bg-light transition-transform duration-150" style={{ transform: click ? "rotate(-45deg) translateY(-8px)" : "rotate(0) translateY(0)" }} />
          </div>
        </button>

        <nav
          className={cx(
            "lg:hidden fixed top-16 left-0 w-full flex flex-col items-center bg-light dark:bg-dark border-b border-border transition-all duration-150 z-[99]",
            "py-8 overflow-y-auto",
            click ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          )}
        >
          <div className="flex flex-col items-center space-y-6">
            <NavLinks mode={mode} setMode={setMode} onNavigate={() => setClick(false)} />
          </div>
          <Link
            href="/newsletter"
            onClick={() => setClick(false)}
            className="mt-8 inline-flex items-center justify-center min-h-12 px-6 rounded-md bg-primary text-white font-semibold text-sm"
          >
            Subscribe
          </Link>
        </nav>

        <nav className="hidden lg:flex items-center gap-x-6">
          <NavLinks mode={mode} setMode={setMode} />
        </nav>

        <div className="hidden lg:flex items-center gap-x-4">
          <SearchWrapper />
          <Link
            href="/newsletter"
            className="inline-flex items-center justify-center min-h-11 px-5 rounded-md bg-primary text-white font-semibold text-sm hover:bg-primaryDark transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-cobalt-text focus:ring-offset-2"
          >
            Subscribe
          </Link>
        </div>

        <div className="flex lg:hidden items-center gap-x-3">
          <SearchWrapper />
        </div>
      </div>
    </header>
  );
};

export default Header;
