import "./globals.css";
import { cx } from "@/src/utils";
import { Inter, Manrope } from "next/font/google";
import Header from "@/src/components/Header";
import Footer from "../components/Footer";
import siteMetadata from "../utils/siteMetaData";
import SignalInitializer from "@/src/components/ads/SignalInitializer";
import Script from "next/script";
import { Partytown } from '@builder.io/partytown/react';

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
          debug={true}
          forward={[]}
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


        <Script id="gpt-stub" strategy="beforeInteractive">
          {`
            window.googletag = window.googletag || { cmd: [] };
            window.googletag.cmd.push(function() {
              window.googletag.pubads().enableSingleRequest();
              window.googletag.pubads().collapseEmptyDivs();
            });
          `}
        </Script>

        <Script
          id="google-adsense"
          strategy="lazyOnload"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7639947557992763"
          crossOrigin="anonymous"
        />

        <Script
          id="gpt-core"
          strategy="lazyOnload"
          src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
          crossOrigin="anonymous"
        />

        <Script id="gpt-init" strategy="lazyOnload">
          {`
            window.googletag.cmd.push(function () {
              var interstitialSlot = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Interstitial', window.googletag.enums.OutOfPageFormat.INTERSTITIAL);
              if (interstitialSlot) interstitialSlot.addService(window.googletag.pubads());

              var anchorSlot = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Anchor', window.googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR);
              if (anchorSlot) anchorSlot.addService(window.googletag.pubads());

              var leftRail = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', window.googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL);
              if (leftRail) leftRail.addService(window.googletag.pubads());

              var rightRail = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', window.googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL);
              if (rightRail) rightRail.addService(window.googletag.pubads());

              window.googletag.enableServices();

              if (interstitialSlot) window.googletag.display(interstitialSlot);
              if (anchorSlot) window.googletag.display(anchorSlot);
              if (leftRail) window.googletag.display(leftRail);
              if (rightRail) window.googletag.display(rightRail);
            });`}
        </Script>

        <Header />
        <SignalInitializer />
        {children}
        <Footer />
      </body>
    </html>
  );
}
