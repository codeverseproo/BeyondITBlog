"use client";
import React, { useEffect } from "react";
import { DribbbleIcon, GithubIcon, LinkedinIcon, TwitterIcon } from "../Icons";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";
import NewsletterForm from "../Newsletter/NewsletterForm";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";

const Footer = () => {
  useEffect(() => {
    // Load Google Analytics script
    const script = document.createElement("script");
    script.src = "https://www.googletagmanager.com/gtag/js?id=G-9BPTLL3W8K";
    script.async = true;
    document.head.appendChild(script);

    // Inline script for gtag
    window.dataLayer = window.dataLayer || [];
    function gtag() {
      window.dataLayer.push(arguments);
    }
    gtag('js', new Date());
    gtag('config', 'G-9BPTLL3W8K');
  }, []);

  return (
    <footer className="mt-16 rounded-2xl m-2 sm:m-10 flex flex-col items-center" style={{
      backgroundColor: 'var(--bg-secondary)',
      color: 'var(--text-primary)'
    }}>
      <h3 className="mt-16 font-bold text-center capitalize text-2xl sm:text-3xl lg:text-4xl px-4">
        Stop Scrolling, Start Achieving
      </h3>

      <p className="mt-5 px-4 text-center w-full sm:w-3/5 font-medium text-sm sm:text-base" style={{
        color: 'var(--text-secondary)'
      }}>
        Join the inner circle receiving proven tactics for mastering technology, amplifying productivity, and finding deep focus. Delivered straight to your inbox – no fluff, just results.
      </p>

      {/* Universal Newsletter Form */}
      <div className="mt-8 w-full max-w-md px-4">
        <NewsletterForm variant="default" source="footer" />
      </div>

      {/* Social Icons */}
      <div className="flex items-center mt-8">
        <a
          href={siteMetadata.linkedin}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Reach out to me via LinkedIn"
          target="_blank"
          rel="noopener noreferrer"
        >
          <LinkedinIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
        <a
          href={siteMetadata.twitter}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Reach out to me via Twitter"
          target="_blank"
          rel="noopener noreferrer"
        >
          <TwitterIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
        <a
          href={siteMetadata.github}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Check my profile on Github"
          target="_blank"
          rel="noopener noreferrer"
        >
          <GithubIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
        <a
          href={siteMetadata.dribbble}
          className="inline-block w-6 h-6 mr-4"
          aria-label="Check my profile on Dribbble"
          target="_blank"
          rel="noopener noreferrer"
        >
          <DribbbleIcon className="hover:scale-125 transition-all ease duration-200" />
        </a>
      </div>

      {/* Footer Links */}
      <div className="mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
        <Link href="/about" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
          About
        </Link>
        <Link href="/contactus" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
          Contact
        </Link>
        <Link href="/terms" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
          Terms & Conditions
        </Link>
        <Link href="/privacy-policy" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
          Privacy Policy
        </Link>
        <Link href="/disclaimer" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
          Disclaimer
        </Link>
      </div>

      {/* Copyright */}
      <div className="w-full mt-16 md:mt-24 relative font-medium py-6 px-8 flex flex-col md:flex-row items-center justify-between" style={{
        borderTop: '1px solid var(--border-secondary)'
      }}>
        <span className="text-center" style={{ color: 'var(--text-secondary)' }}>
          &copy;2025 BeyondIT. All rights reserved.
        </span>

        <div className="text-center" style={{ color: 'var(--text-secondary)' }}>
          Made with &hearts; by{" "}
          <a href="https://beyondit.blog" className="underline" target="_blank">
            BeyondIT
          </a>
        </div>
      </div>

      <SpeedInsights />
      <Analytics />
    </footer>
  );
};

export default Footer;
