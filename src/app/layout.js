import "./globals.css";
import { cx } from "@/src/utils";
import { Inter, Manrope } from "next/font/google";
import Header from "@/src/components/Header";
import Footer from "../components/Footer";
import siteMetadata from "../utils/siteMetaData";
import SignalInitializer from "@/src/components/ads/SignalInitializer";
import Link from "next/link";
import Script from "next/script";
import { Partytown } from '@builder.io/partytown/react';
import Analytics from '@/src/components/Analytics';
import AdScripts from '@/src/components/ads/AdScripts';
import WebMCP from '@/src/components/SEO/WebMCP';

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-in",
});

const manrope = Manrope({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mr",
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


        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://securepubads.g.doubleclick.net" />
        <link rel="preconnect" href="https://securepubads.g.doubleclick.net" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="preconnect" href="https://pagead2.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://tpc.googlesyndication.com" />
        <link rel="preconnect" href="https://tpc.googlesyndication.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://www.googletagservices.com" />
        <link rel="preconnect" href="https://www.googletagservices.com" crossOrigin="anonymous" />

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
          manrope.variable,
          "font-mr bg-light dark:bg-dark"
        )}
      >
        <AdScripts />
        <Analytics />
        <Header />
        <SignalInitializer />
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
                  "contactPoint": ${JSON.stringify(siteMetadata.contactPoint)}
                },
                {
                  "@type": "Person",
                  "@id": "${siteMetadata.siteUrl}/#person",
                  "name": "${siteMetadata.author}",
                  "url": "${siteMetadata.siteUrl}",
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
        <Footer />
      </body>
    </html>
  );
}
