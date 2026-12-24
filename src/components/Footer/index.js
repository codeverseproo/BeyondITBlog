import React from "react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "../Icons";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    content: [
      { name: "All Blogs", href: "/categories/all" },
      { name: "Newsletter", href: "/newsletter" },
      { name: "Tools", href: "/tools" },
      { name: "Sponsor", href: "/sponsor" },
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
    <footer
      id="footer-useful-links"
      className="w-full bg-dark text-light border-t border-light/10 mt-20"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          <div className="md:col-span-5">
            <Link href="/" className="inline-block">
              <span className="text-2xl font-bold font-mr tracking-tight text-light">
                Beyond<span className="text-accentDark">IT</span>
              </span>
            </Link>
            <p className="mt-4 text-light/75 text-sm leading-relaxed max-w-sm">
              Deep technical clarity on AI, systems, and performance optimization. Built for senior engineers who ship.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a
                href={siteMetadata.linkedin}
                className="w-9 h-9 rounded-full bg-light/10 flex items-center justify-center hover:bg-primary transition-colors duration-200"
                aria-label="LinkedIn"
                target="_blank"
                rel="noopener noreferrer"
              >
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a
                href={siteMetadata.twitter}
                className="w-9 h-9 rounded-full bg-light/10 flex items-center justify-center hover:bg-primary transition-colors duration-200"
                aria-label="Twitter"
                target="_blank"
                rel="noopener noreferrer"
              >
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a
                href={siteMetadata.github}
                className="w-9 h-9 rounded-full bg-light/10 flex items-center justify-center hover:bg-primary transition-colors duration-200"
                aria-label="GitHub"
                target="_blank"
                rel="noopener noreferrer"
              >
                <GithubIcon className="w-4 h-4 fill-light" />
              </a>
            </div>
          </div>

          <div className="md:col-span-3 md:col-start-7">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-light/70 mb-4">
              Explore
            </h2>
            <ul className="space-y-3">
              {footerLinks.content.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-light/85 hover:text-accentDark transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-light/70 mb-4">
              Legal
            </h2>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-light/85 hover:text-accentDark transition-colors duration-200 text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-light/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-light/70 text-sm">
            &copy; {currentYear} BeyondIT. All rights reserved.
          </p>
          <p className="text-light/70 text-sm">
            Built with precision by{" "}
            <Link
              href="/about"
              className="text-light hover:text-accentDark transition-colors duration-200 underline-offset-4 hover:underline"
            >
              Hiteshsingh Solanki
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
