import "./globals.css";
import { cx } from "@/src/utils";
import { Newsreader, Archivo, JetBrains_Mono } from "next/font/google";
import TopBar from "@/src/components/TopBar";
import Footer from "../components/Footer";
import siteMetadata from "../utils/siteMetaData";
import { getAuthor } from "@/src/lib/author";
import { blogs } from "@/.velite/generated";
import { getPublishedBlogs, getLeadBlog } from "@/src/utils";
import { getCurrentIssue, formatIssueDateLong } from "@/src/lib/issue";
import Script from "next/script";
import WebMCP from '@/src/components/SEO/WebMCP';
import SessionReadCounter from "@/src/components/Blog/SessionReadCounter";
import GoogleAdProvider from "@/src/components/ads/GoogleAdProvider";
import VitalsReporter from "@/src/components/VitalsReporter";

// Ink & Signal type: Newsreader for display/H1 (font-mr), Archivo for
// UI + body (font-in), JetBrains Mono for code. Self-hosted via next/font.
// Phase 4: weights trimmed to what the design actually uses —
// Newsreader 500/600/700 normal only, Archivo 400/500/600/700,
// Mono 400/500. Italic Newsreader was measured at +116 KB of woff2
// and is used nowhere (the wordmark is single-colour, MDX
// blockquotes render as the Blockquote component, not <blockquote>),
// so it is not loaded.
const newsreader = Newsreader({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mr",
  weight: ["500", "600", "700"],
});

const archivo = Archivo({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-in",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400", "500"],
});

export const metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    // Short suffix: the old template appended the full 52-char site
    // tagline, pushing every article title to ~109 chars in SERPs.
    // "%s | BeyondIT" keeps the brand and fits far more titles.
    template: "%s | BeyondIT",
    default: "BeyondIT",
  },
  description: siteMetadata.description,
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: siteMetadata.siteUrl,
    siteName: siteMetadata.title,
    images: [siteMetadata.socialBanner],
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    card: "summary_large_image",
    title: siteMetadata.title,
    images: [siteMetadata.socialBanner],
  },
};

export default function RootLayout({ children }) {
  // The top bar's centre issue line is computed at build time from
  // frontmatter (Phase 12): "ISSUE Nº 38 — SUNDAY 26 JULY 2026".
  const publishedBlogs = getPublishedBlogs(blogs);
  const issue = getCurrentIssue(publishedBlogs, getLeadBlog(publishedBlogs));
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="alternate" type="application/rss+xml" title="RSS Feed" href="/rss.xml" />
        <link rel="alternate" type="application/atom+xml" title="Atom Feed" href="/atom.xml" />


        {/* Phase 13: no image CDN is preconnected on first paint — all
            article images are local prebuilt derivatives (public/_media/),
            so there is no remote image host left to preconnect. Ad
            domains and the Beehiiv API are likewise not preconnected:
            GPT loads afterInteractive and the newsletter API only on
            submit, so those preconnects would cost first-paint time
            for nothing. */}

        {/* Reveal-on-scroll must not hide content when JS is off. */}
        <noscript>
          <style>{`.reveal{opacity:1 !important;transform:none !important;}`}</style>
        </noscript>

        {/* working-adx: same theme logic as the revamp, wrapped in
            try/catch so privacy-mode localStorage errors cannot break
            first paint. */}
        <Script id="theme-switcher" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){}})()`}
        </Script>
      </head>
      <body
        className={cx(
          newsreader.variable,
          archivo.variable,
          jetbrainsMono.variable,
          "font-in bg-light dark:bg-dark text-dark dark:text-light selection:bg-accent selection:text-on-accent"
        )}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-accent focus:text-on-accent focus:rounded-md focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        <TopBar
          issueNumber={issue?.number}
          issueCoverDate={issue ? formatIssueDateLong(issue.coverDate) : null}
        />
        <GoogleAdProvider />
        <WebMCP />
        <Script id="schema-org-graph" type="application/ld+json">
          {`
            {
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  "@id": "${siteMetadata.siteUrl}/#organization",
                  "name": "${siteMetadata.title}",
                  "url": "${siteMetadata.siteUrl}",
                  "logo": {
                    "@type": "ImageObject",
                    "url": "${siteMetadata.siteUrl}${siteMetadata.siteLogo}"
                  },
                  "sameAs": ${JSON.stringify(siteMetadata.sameAs)},
                  "foundingDate": "${siteMetadata.foundingDate}",
                  "knowsAbout": ${JSON.stringify(siteMetadata.knowsAbout || [])},
                  "contactPoint": ${JSON.stringify(siteMetadata.contactPoint).replace("@", "\\u0040")}
                },
                {
                  "@type": "Person",
                  "@id": "${siteMetadata.siteUrl}/#person",
                  "name": "${getAuthor().name}",
                  "url": "${getAuthor().absoluteUrl}",
                  "image": {
                    "@type": "ImageObject",
                    "url": "${siteMetadata.siteUrl}${getAuthor().avatar}"
                  },
                  "knowsAbout": ${JSON.stringify(getAuthor().knowsAbout)},
                  "jobTitle": "${getAuthor().jobTitle}",
                  "sameAs": ${JSON.stringify(getAuthor().sameAs)}
                }
              ]
            }
          `}
        </Script>
        {/* Phase 14: the skip link above targets #main-content, and
            this is the page's ONE <main> landmark (PageSpeed Insights
            1 Jan 2027: "Document does not have a main landmark"). It
            used to be a <div> because some pages carried their own
            <main>; those pages now use a plain <div> instead — a page
            must have exactly one <main>, and it lives here so every
            route (including article pages) has one. */}
        <main id="main-content">{children}</main>
        <SessionReadCounter />
        <Footer />
        {/* Phase 13: real-user Core Web Vitals, sampled 10% — log-only
            beacon to /api/vitals (see src/app/api/vitals/route.js). */}
        <VitalsReporter />
      </body>
    </html>
  );
}
