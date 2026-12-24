"use client";
import Link from "next/link";
import Logo from "./Logo";
import SearchWrapper from "../Blog/SearchWrapper";
import {
  GithubIcon,
  LinkedinIcon,
  MoonIcon,
  SunIcon,
  TwitterIcon,
} from "../Icons";
import siteMetadata from "@/src/utils/siteMetaData";
import { useThemeSwitch } from "../Hooks/useThemeSwitch";
import { useState, useEffect } from "react";
import { cx } from "@/src/utils";

const NavLinks = ({ mode, setMode, onNavigate }) => (
  <>
    <Link href="/" onClick={onNavigate} className="text-dark dark:text-light hover:underline text-base lg:text-lg whitespace-nowrap">
      Home
    </Link>
    <Link href="/categories/all" onClick={onNavigate} className="text-dark dark:text-light hover:underline text-base lg:text-lg whitespace-nowrap">
      Blogs
    </Link>
    <Link href="/newsletter" onClick={onNavigate} className="text-dark dark:text-light hover:underline text-base lg:text-lg whitespace-nowrap">
      Newsletter
    </Link>
    <Link href="/contactus" onClick={onNavigate} className="text-dark dark:text-light hover:underline text-base lg:text-lg whitespace-nowrap">
      Contact Us
    </Link>
    <Link href="/#footer-useful-links" onClick={onNavigate} className="text-dark dark:text-light hover:underline text-base lg:text-lg whitespace-nowrap">
      Useful Links
    </Link>

    <button
      type="button"
      onClick={() => setMode(mode === "light" ? "dark" : "light")}
      className={cx(
        "w-8 h-8 flex items-center justify-center rounded-full p-1 transition-colors duration-200",
        mode === "light" ? "bg-dark text-light hover:bg-dark/80" : "bg-light text-dark hover:bg-light/80"
      )}
      aria-label={`Switch to ${mode === "light" ? "dark" : "light"} mode`}
    >
      {mode === "light" ? (
        <MoonIcon className="fill-dark w-full h-auto" />
      ) : (
        <SunIcon className="fill-dark w-full h-auto" />
      )}
    </button>
  </>
);

const SocialIcons = () => (
  <>
    <a
      href={siteMetadata.linkedin}
      className="w-7 h-7"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="LinkedIn"
    >
      <LinkedinIcon className="hover:scale-125 transition-transform duration-200" />
    </a>
    <a
      href={siteMetadata.twitter}
      className="w-7 h-7"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Twitter"
    >
      <TwitterIcon className="hover:scale-125 transition-transform duration-200" />
    </a>
    <a
      href={siteMetadata.github}
      className="w-7 h-7"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="GitHub"
    >
      <GithubIcon className="hover:scale-125 transition-transform duration-200 dark:fill-light" />
    </a>
  </>
);

const Header = () => {
  const [mode, setMode] = useThemeSwitch();
  const [click, setClick] = useState(false);
  const toggle = () => setClick((prev) => !prev);
  const closeMenu = () => setClick(false);

  useEffect(() => {
    document.body.style.overflow = click ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [click]);

  return (
    <header className="w-full px-5 sm:px-10 py-4 flex items-center justify-between z-[9999] relative bg-transparent">
      <Logo />

      {/* Mobile & Tablet Controls (< lg) */}
      <div className="flex lg:hidden items-center gap-x-3">
        <SearchWrapper />
        <button
          type="button"
          className="inline-flex items-center justify-center p-2 z-[100]"
          onClick={toggle}
          aria-label="Toggle navigation menu"
          aria-expanded={click}
          aria-controls="mobile-nav"
        >
          <div className="w-6 cursor-pointer relative transition-all ease duration-300 h-5">
            <span
              className="absolute top-0 left-0 w-full h-0.5 bg-dark dark:bg-light rounded transition-transform duration-300"
              style={{
                transform: click
                  ? "rotate(45deg) translateY(8px)"
                  : "rotate(0) translateY(0)",
              }}
            />
            <span
              className="absolute top-2 left-0 w-full h-0.5 bg-dark dark:bg-light rounded transition-opacity duration-300"
              style={{ opacity: click ? 0 : 1 }}
            />
            <span
              className="absolute bottom-0 left-0 w-full h-0.5 bg-dark dark:bg-light rounded transition-transform duration-300"
              style={{
                transform: click
                  ? "rotate(-45deg) translateY(-8px)"
                  : "rotate(0) translateY(0)",
              }}
            />
          </div>
        </button>
      </div>

      {/* Mobile & Tablet Drawer Navigation (< lg) */}
      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        className={cx(
          "lg:hidden fixed top-0 left-0 w-full h-full flex flex-col items-center backdrop-blur-md transition-all ease duration-300 z-[99]",
          "bg-light/95 dark:bg-dark/95",
          "py-24 overflow-y-auto",
          click ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <div className="flex flex-col items-center space-y-8">
          <NavLinks mode={mode} setMode={setMode} onNavigate={closeMenu} />
        </div>

        <div className="flex items-center space-x-8 mt-12">
          <SocialIcons />
        </div>
      </nav>

      {/* Desktop Navigation (>= lg) */}
      <nav
        aria-label="Primary navigation"
        className="hidden lg:flex items-center gap-x-6 px-8 py-3 border border-border rounded-full bg-light/85 dark:bg-dark/85 backdrop-blur-sm fixed top-6 right-1/2 translate-x-1/2 z-40 shadow-sm"
      >
        <NavLinks mode={mode} setMode={setMode} />
      </nav>

      {/* Social Icons + Search (Desktop Only >= lg) */}
      <div className="hidden lg:flex items-center gap-x-4 ml-4">
        <SearchWrapper />
        <SocialIcons />
      </div>
    </header>
  );
};

export default Header;
