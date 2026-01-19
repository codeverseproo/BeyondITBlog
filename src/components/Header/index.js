"use client";
import Link from "next/link";
import Logo from "./Logo";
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
import { useState, useEffect } from "react";
import { cx } from "@/src/utils";


// Reusable Navigation Links Component
const NavLinks = ({ mode, setMode }) => (
  <>
    <Link href="/" className="text-dark dark:text-light hover:underline text-lg">
      Home
    </Link>
    <Link href="/categories/all" className="text-dark dark:text-light hover:underline text-lg">
      Blogs
    </Link>
    <Link href="/contactus" className="text-dark dark:text-light hover:underline text-lg">
      Contact Us
    </Link>
    <Link href="/#footer-useful-links" className="text-dark dark:text-light hover:underline text-lg">
      Useful Links
    </Link>

    {/* Theme Switcher */}
    <button
      onClick={() => setMode(mode === "light" ? "dark" : "light")}
      className={cx(
        "w-8 h-8 flex items-center justify-center rounded-full p-1 mt-2",
        mode === "light" ? "bg-dark text-light" : "bg-light text-dark"
      )}
      aria-label="theme-switcher"
    >
      {mode === "light" ? (
        <MoonIcon className={"fill-dark w-full h-auto"} />
      ) : (
        <SunIcon className={"fill-dark w-full h-auto"} />
      )}
    </button>
  </>
);

// Reusable Social Icons Component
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
    <a
      href={siteMetadata.dribbble}
      className="w-7 h-7"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Dribbble"
    >
      <DribbbleIcon className="hover:scale-125 transition-transform duration-200" />
    </a>
  </>
);


const Header = () => {
  const [mode, setMode] = useThemeSwitch();
  const [click, setClick] = useState(false);
  const toggle = () => setClick(!click);

  // Effect to lock body scroll when mobile menu is open
  useEffect(() => {
    if (click) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    // Cleanup function to ensure scroll is restored if component unmounts
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [click]);


  return (
    <header className="w-full px-5 sm:px-10 py-4 flex items-center justify-between z-[9999] relative bg-transparent bg-grid-pattern-light dark:bg-grid-pattern-dark bg-grid-size">
      {/* Meta & Ads */}
      <meta name="robots" content="max-image-preview:large" />
      <meta name="google-adsense-account" content="ca-pub-7639947557992763" />

      {/* Logo */}
      <Logo />

      {/* Hamburger Menu Button (Mobile) - now with z-[100] to be on top of the menu */}
      <button
        className="inline-block sm:hidden z-[100]"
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

      {/* Mobile Navigation Menu - Now with dominant z-index and safe-area padding */}
      <nav
        className={cx(
          "sm:hidden fixed top-0 left-0 w-full h-full flex flex-col items-center backdrop-blur-md transition-all ease duration-300 z-[99]",
          "bg-light/90 dark:bg-dark/90",
          "py-24 overflow-y-auto", // Padding for device notches and allows scrolling on small screens
          click ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        )}
      >
        <div className="flex flex-col items-center space-y-8">
            <NavLinks mode={mode} setMode={setMode} />
        </div>
        
        <div className="flex items-center space-x-8 mt-12">
            <SocialIcons />
        </div>
      </nav>

      {/* Desktop Navigation */}
      <nav className="hidden sm:flex gap-x-6 px-8 py-3 border border-dark dark:border-light rounded-full bg-light/80 dark:bg-dark/80 backdrop-blur-sm fixed top-6 right-1/2 translate-x-1/2 z-40">
        <NavLinks mode={mode} setMode={setMode} />
      </nav>

      {/* Social Icons (Desktop Only) */}
      <div className="hidden sm:flex items-center space-x-4 ml-4">
        <SocialIcons />
      
      </div>
    
   
 
    </header>
  );
};

export default Header;