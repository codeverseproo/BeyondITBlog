import React from "react";
import { GithubIcon, LinkedinIcon, TwitterIcon } from "../Icons";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";
import Analytics from "@/src/components/Analytics";

// Footer (2026 platform spec §2.9): 4 columns, quiet. No newsletter
// form here — the form belongs in the newsletter panel only. Same ink
// background in both themes (the old footer turned cyan in dark).
// Social icons (16px) live here only, never in the header. Text never
// below white/60 on the ink background (the 4.5:1 floor).
const Footer = () => {
  const currentYear = new Date().getFullYear();

  const columns = [
    {
      heading: "Pillars",
      links: [
        { name: "AI Agents", href: "/categories/ai-and-agents" },
        { name: "Architecture", href: "/categories/architecture" },
        { name: "Web Dev", href: "/categories/web-dev" },
      ],
    },
    {
      heading: "Essays",
      links: [
        { name: "All essays", href: "/categories/all" },
        { name: "Start Here", href: "/#start-here" },
        { name: "Newsletter", href: "/newsletter" },
      ],
    },
    {
      heading: "About",
      links: [
        { name: "About", href: "/about" },
        { name: "Contact", href: "/contactus" },
        { name: "Sponsor", href: "/sponsor" },
      ],
    },
    {
      heading: "Connect",
      links: [
        { name: "RSS", href: "/rss.xml" },
        { name: "GitHub", href: siteMetadata.github },
        { name: "LinkedIn", href: siteMetadata.linkedin },
      ],
    },
  ];

  return (
    <footer id="footer-useful-links" className="w-full bg-[#12151A] text-[#EDEFF5] border-t-2 border-cobalt">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8">
          <div className="md:col-span-4">
            <Link href="/" className="inline-block">
              <span className="font-mr text-2xl font-bold tracking-tight">
                Beyond<span className="text-[#8FA0FF]">IT</span>
              </span>
            </Link>
            <p className="mt-4 text-white/60 text-sm leading-relaxed max-w-sm">
              Deep technical clarity on AI, systems, and performance optimization. Built for senior engineers who ship.
            </p>
            <div className="flex items-center gap-4 mt-6">
              <a href={siteMetadata.linkedin} className="w-11 h-11 rounded-md bg-white/10 flex items-center justify-center hover:bg-primary transition-colors duration-150" aria-label="LinkedIn" target="_blank" rel="noopener noreferrer">
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a href={siteMetadata.twitter} className="w-11 h-11 rounded-md bg-white/10 flex items-center justify-center hover:bg-primary transition-colors duration-150" aria-label="X (formerly Twitter)" target="_blank" rel="noopener noreferrer">
                <TwitterIcon className="w-4 h-4" />
              </a>
              <a href={siteMetadata.github} className="w-11 h-11 rounded-md bg-white/10 flex items-center justify-center hover:bg-primary transition-colors duration-150" aria-label="GitHub" target="_blank" rel="noopener noreferrer">
                <GithubIcon className="w-4 h-4 fill-white" />
              </a>
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.heading} className="md:col-span-2">
              <h3 className="text-sm font-semibold text-white/60 mb-4">{col.heading}</h3>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-white/70 hover:text-white transition-colors duration-150 text-sm">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-white/60 text-sm">© {currentYear} BeyondIT. Built with Next.js 16.</p>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/rss.xml" className="text-white/60 hover:text-white transition-colors">RSS</Link>
            <Link href="/privacy-policy" className="text-white/60 hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms" className="text-white/60 hover:text-white transition-colors">Terms</Link>
            {/* Merge fix: working-adx footer linked Disclaimer; the revamp
                footer dropped it, leaving /disclaimer unlinked. */}
            <Link href="/disclaimer" className="text-white/60 hover:text-white transition-colors">Disclaimer</Link>
          </div>
        </div>
      </div>
      <Analytics />
    </footer>
  );
};

export default Footer;
