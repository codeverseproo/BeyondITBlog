import "./globals.css";
import { cx } from "@/src/utils";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Header from "@/src/components/Header";
import Footer from "../components/Footer";
import siteMetadata from "../utils/siteMetaData";
import Link from "next/link";
import Script from "next/script";
import { Partytown } from '@qwik.dev/partytown/react';
import Analytics from '@/src/components/Analytics';
import WebMCP from '@/src/components/SEO/WebMCP';
import SessionReadCounter from "@/src/components/Blog/SessionReadCounter";
import AdPlusProvider from "@/src/components/ads/AdPlusProvider";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-in",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mr",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    template: `%s | ${siteMetadata.title}`,
    default: siteMetadata.title,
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
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="alternate" type="application/rss+xml" title="RSS Feed" href="/rss.xml" />
        <link rel="alternate" type="application/atom+xml" title="Atom Feed" href="/atom.xml" />


        <link rel="dns-prefetch" href="https://securepubads.g.doubleclick.net" />
        <link rel="preconnect" href="https://securepubads.g.doubleclick.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://tpc.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://www.googletagservices.com" />
        <link rel="dns-prefetch" href="https://cdn.ad.plus" />
        <link rel="preconnect" href="https://cdn.ad.plus" crossOrigin="anonymous" />

        {/* CWV: Preconnect to image CDN and API */}
        <link rel="preconnect" href="https://ucarecdn.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://ucarecdn.com" />
        <link rel="preconnect" href="https://api.beehiiv.com" />
        <link rel="dns-prefetch" href="https://api.beehiiv.com" />

        <Partytown
          forward={['dataLayer.push', 'gtag']}
          lib="/~partytown/"
        />

        <Script id="theme-switcher" strategy="beforeInteractive">
          {`if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
              document.documentElement.classList.add('dark')
            } else {
              document.documentElement.classList.remove('dark')
            }`}
        </Script>
      </head>
      <body
        className={cx(
          inter.variable,
          spaceGrotesk.variable,
          jetbrainsMono.variable,
          "font-in bg-light dark:bg-dark text-dark dark:text-light selection:bg-primary selection:text-white"
        )}
      >
        <Header />
        <AdPlusProvider />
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
                  "name": "${siteMetadata.author}",
                  "url": "${siteMetadata.authorUrl}",
                  "image": {
                    "@type": "ImageObject",
                    "url": "${siteMetadata.siteUrl}/profile-img.png"
                  },
                  "knowsAbout": ${JSON.stringify(siteMetadata.knowsAbout || [])},
                  "jobTitle": "Software Engineer & Content Creator",
                  "sameAs": ${JSON.stringify(siteMetadata.sameAs)}
                }
              ]
            }
          `}
        </Script>
        {children}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[9999] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:text-sm focus:font-medium"
        >
          Skip to content
        </a>
        <SessionReadCounter />
        <Footer />
      </body>
    </html>
  );
}
