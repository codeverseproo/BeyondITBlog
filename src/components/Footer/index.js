import React from "react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "../Icons";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";
import Analytics from "@/src/components/Analytics";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    content: [
      { name: "Blogs", href: "/blogs" },
      { name: "Categories", href: "/categories" },
      { name: "About", href: "/about" },
      { name: "Contact", href: "/contactus" },
    ],
    legal: [
      { name: "Privacy Policy", href: "/privacy-policy" },
      { name: "Terms & Conditions", href: "/terms" },
      { name: "Disclaimer", href: "/disclaimer" },
    ],
  };

  return (
    <footer className="w-full bg-dark dark:bg-accentDark/90 text-light dark:text-dark mt-20">
      {/* Main Footer */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <h2 className="text-2xl font-bold font-mr tracking-tight">
                Beyond<span className="text-primary">IT</span>
              </h2>
            </Link>
            <p className="mt-4 text-light/60 dark:text-dark/60 text-sm leading-relaxed max-w-sm">
              Deep technical clarity on AI, systems, and performance optimization. Built for senior engineers who ship.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a
                href={siteMetadata.linkedin}
                className="w-9 h-9 rounded-full bg-light/10 dark:bg-dark/10 flex items-center justify-center hover:bg-primary transition-colors duration-200"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href={siteMetadata.twitter}
                className="w-9 h-9 rounded-full bg-light/10 dark:bg-dark/10 flex items-center justify-center hover:bg-primary transition-colors duration-200"
                aria-label="Twitter"
                target="_blank"
                rel="noopener noreferrer"
              >
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a
                href={siteMetadata.github}
                className="w-9 h-9 rounded-full bg-light/10 dark:bg-dark/10 flex items-center justify-center hover:bg-primary transition-colors duration-200"
                aria-label="GitHub"
                target="_blank"
                rel="noopener noreferrer"
              >
                <GithubIcon className="w-4 h-4 fill-light dark:fill-dark" />
              </a>
            </div>
          </div>

          {/* Content Links */}
          <div className="md:col-span-3 md:col-start-7">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-light/40 dark:text-dark/40 mb-4">
              Content
            </h3>
            <ul className="space-y-3">
              {footerLinks.content.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-light/70 dark:text-dark/70 hover:text-primary dark:hover:text-primary transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div className="md:col-span-3">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-light/40 dark:text-dark/40 mb-4">
              Legal
            </h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-light/70 dark:text-dark/70 hover:text-primary dark:hover:text-primary transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-light/10 dark:border-dark/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-light/40 dark:text-dark/40 text-sm">
            &copy; {currentYear} BeyondIT. All rights reserved.
          </p>
          <p className="text-light/40 dark:text-dark/40 text-sm">
            Built with precision by{" "}
            <a
              href="https://beyondit.blog"
              className="hover:text-primary transition-colors duration-200"
              target="_blank"
              rel="noopener noreferrer"
            >
              BeyondIT
            </a>
          </p>
        </div>
      </div>
      <Analytics />
    </footer>
  );
};

export default Footer;
