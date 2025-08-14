"use client";
import Link from "next/link";
import Logo from "./Logo";
import Script from "next/script";
import {
  DribbbleIcon,
  GithubIcon,
  LinkedinIcon,
  MoonIcon,
  SunIcon,
  TwitterIcon,
} from "../Icons";
import siteMetadata from "@/src/utils/siteMetaData";
import { useThemeSwitch } from "../Hooks/useThemeSwitch";
import { useState } from "react";
import { cx } from "@/src/utils";
import SubscribePopup from "@/src/components/Subscription/SubscribePopup";

// Navigation Links Component
const NavLinks = ({ mode, setMode }) => (
  <>
    <Link href="/" className="text-dark dark:text-light hover:underline">Home</Link>
    <Link href="/categories/dsa" className="text-dark dark:text-light hover:underline">Learn DSA</Link>
    <Link href="/categories/technology" className="text-dark dark:text-light hover:underline">Technology</Link>
    <Link href="/categories/productivity" className="text-dark dark:text-light hover:underline">Productivity</Link>
    <Link href="/#footer-useful-links" className="text-dark dark:text-light hover:underline">Useful Links</Link>

    {/* Theme Switcher */}
    <button
      onClick={() => setMode(mode === "light" ? "dark" : "light")}
      className={cx(
        "w-6 h-6 flex items-center justify-center rounded-full p-1 mt-1",
        mode === "light" ? "bg-dark text-light" : "bg-light text-dark"
      )}
      aria-label="theme-switcher"
    >
      {mode === "light" ? (
        <MoonIcon className={"fill-dark"} />
      ) : (
        <SunIcon className={"fill-dark"} />
      )}
    </button>
  </>
);

const Header = () => {
  const [mode, setMode] = useThemeSwitch();
  const [click, setClick] = useState(false);
  const toggle = () => setClick(!click);

  return (
    <header className="w-full px-5 sm:px-10 py-4 flex items-center justify-between z-50 relative">
      {/* Meta & Ads */}
      <meta name="robots" content="max-image-preview:large" />
      <meta name="google-adsense-account" content="ca-pub-7639947557992763" />
      <Script
        async
        src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7639947557992763"
        crossOrigin="anonymous"
      />
      {/* Google Publisher Script */}
      <Script
        src="https://news.google.com/swg/js/v1/swg-basic.js"
        strategy="beforeInteractive"
        async
      />
      <Script id="swg-init" strategy="afterInteractive">{`
        (self.SWG_BASIC = self.SWG_BASIC || []).push(basicSubscriptions => {
          basicSubscriptions.init({
            type: "NewsArticle",
            isPartOfType: ["Product"],
            isPartOfProductId: "CAow2ZW7DA:openaccess",
            clientOptions: { theme: "light", lang: "en" },
          });
        });
      `}</Script>

      {/* Logo */}
      <Logo />

      {/* Hamburger (Mobile) */}
      <button
        className="inline-block sm:hidden z-50"
        onClick={toggle}
        aria-label="Hamburger Menu"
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

      {/* Mobile Nav (Full Screen Overlay) */}
      <nav
        className={cx(
          "sm:hidden fixed top-0 left-0 w-full h-full flex flex-col items-center text-center py-10 px-6 space-y-6 border-t border-dark dark:border-light backdrop-blur-md transition-all ease duration-300 z-40 overflow-y-auto",
          "bg-light/90 dark:bg-dark/90",
          click ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        {/* Close Button inside menu */}
        <button
          onClick={toggle}
          className={cx(
            "absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full p-1",
            mode === "light" ? "bg-dark text-light" : "bg-light text-dark"
          )}
          aria-label="close-mobile-menu"
        >
          ✕
        </button>

        <NavLinks mode={mode} setMode={setMode} />
      </nav>

      {/* Desktop Nav */}
      <nav className="hidden sm:flex gap-x-6 px-8 py-3 border border-dark dark:border-light rounded-full bg-light/80 dark:bg-dark/80 backdrop-blur-sm fixed top-6 right-1/2 translate-x-1/2 z-40">
        <NavLinks mode={mode} setMode={setMode} />
      </nav>

      {/* Social Icons (Desktop Only) */}
      <div className="hidden sm:flex items-center ml-4">
        <a
          href={siteMetadata.linkedin}
          className="w-6 h-6 mr-4"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
        >
          <LinkedinIcon className="hover:scale-125 transition-transform duration-200" />
        </a>
        <a
          href={siteMetadata.twitter}
          className="w-6 h-6 mr-4"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Twitter"
        >
          <TwitterIcon className="hover:scale-125 transition-transform duration-200" />
        </a>
        <a
          href={siteMetadata.github}
          className="w-6 h-6 mr-4"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
        >
          <GithubIcon className="hover:scale-125 transition-transform duration-200 dark:fill-light" />
        </a>
        <a
          href={siteMetadata.dribbble}
          className="w-6 h-6"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Dribbble"
        >
          <DribbbleIcon className="hover:scale-125 transition-transform duration-200" />
        </a>
      </div>
    </header>
  );
};

export default Header;
