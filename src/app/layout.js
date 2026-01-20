import "./globals.css";
import { cx } from "@/src/utils";
import { Inter, Manrope } from "next/font/google";
import Header from "@/src/components/Header";
import Footer from "../components/Footer";
import siteMetadata from "../utils/siteMetaData";
import Script from "next/script";
import PreconnectLinks from "@/src/components/PreconnectLinks";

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
    default: siteMetadata.title, // a default is required when creating a template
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
    googleBot: {
      index: true,
      follow: true,
      noimageindex: true,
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
    <html lang="en">
      <body
        className={cx(
          inter.variable,
          manrope.variable,
          "font-mr bg-light dark:bg-dark"
        )}
      >
        <PreconnectLinks />

        {/* Google Publisher Tag (GPT) - Load before interactive */}
        <Script
          id="gpt-script"
          strategy="beforeInteractive"
          src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
          crossOrigin="anonymous"
        />

        {/* Ad.Plus Interstitial */}
        <Script id="adplus-interstitial" strategy="afterInteractive">
          {`
            window.googletag = window.googletag || {cmd: []};
            googletag.cmd.push(function() {
              var interstitialSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Interstitial',
                googletag.enums.OutOfPageFormat.INTERSTITIAL
              );
              if (interstitialSlot) {
                interstitialSlot.addService(googletag.pubads());
              }
              if (!window.gptServicesEnabled) {
                googletag.pubads().enableSingleRequest();
                googletag.pubads().collapseEmptyDivs();
                googletag.enableServices();
                window.gptServicesEnabled = true;
              }
              if (interstitialSlot) googletag.display(interstitialSlot);
            });
          `}
        </Script>

        {/* Ad.Plus Premium Sticky Anchor (Bottom) with 30s refresh */}
        <Script id="adplus-anchor" strategy="afterInteractive">
          {`
            window.googletag = window.googletag || {cmd: []};
            var anchorSlot;
            googletag.cmd.push(function() {
              anchorSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Anchor',
                googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR
              );
              if (anchorSlot) {
                anchorSlot.addService(googletag.pubads());
              }
              if (!window.gptServicesEnabled) {
                googletag.pubads().enableSingleRequest();
                googletag.pubads().collapseEmptyDivs();
                googletag.enableServices();
                window.gptServicesEnabled = true;
              }
              if (anchorSlot) googletag.display(anchorSlot);
            });
            setInterval(function() {
              if (anchorSlot && window.googletag && window.googletag.pubads) {
                googletag.pubads().refresh([anchorSlot]);
              }
            }, 30000);
          `}
        </Script>

        {/* Ad.Plus Sticky Side Rails (Desktop) with 30s refresh */}
        <Script id="adplus-side-rails" strategy="afterInteractive">
          {`
            window.googletag = window.googletag || {cmd: []};
            var LeftSideRailSlot, RightSideRailSlot;
            googletag.cmd.push(function() {
              LeftSideRailSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Side-Anchor',
                googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL
              );
              if (LeftSideRailSlot) {
                LeftSideRailSlot.addService(googletag.pubads());
              }
              
              RightSideRailSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Side-Anchor',
                googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL
              );
              if (RightSideRailSlot) {
                RightSideRailSlot.addService(googletag.pubads());
              }
              
              if (!window.gptServicesEnabled) {
                googletag.pubads().enableSingleRequest();
                googletag.pubads().collapseEmptyDivs();
                googletag.enableServices();
                window.gptServicesEnabled = true;
              }
              
              if (LeftSideRailSlot) googletag.display(LeftSideRailSlot);
              if (RightSideRailSlot) googletag.display(RightSideRailSlot);
            });
            setInterval(function() {
              if (window.googletag && window.googletag.pubads) {
                var railSlots = [LeftSideRailSlot, RightSideRailSlot].filter(Boolean);
                if (railSlots.length > 0) {
                  googletag.pubads().refresh(railSlots);
                }
              }
            }, 30000);
          `}
        </Script>

        {/* Ad.Plus In-Page Video Player */}
        <Script
          src="https://cdn.ad.plus/player/adplus.js"
          strategy="lazyOnload"
        />
        <Script id="adplus-video" strategy="lazyOnload">
          {`
            (function() {
              var s = document.querySelector('script[data-playerPro="current"]') || document.currentScript;
              if (s) s.removeAttribute && s.removeAttribute("data-playerPro");
              (window.playerPro = window.playerPro || []).push({
                id: "z2I717k6zq5b",
                after: s,
                appParams: {
                  "C_NETWORK_CODE": "22883051288",
                  "C_WEBSITE": "beyondit.blog"
                }
              });
            })();
          `}
        </Script>
        <Script id="theme-switcher" strategy="beforeInteractive">
          {`if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }`}
        </Script>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
