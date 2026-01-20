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

        {/* Google Publisher Tag (GPT) - Load ONCE */}
        <Script
          src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
          strategy="beforeInteractive"
          crossOrigin="anonymous"
        />

        {/* GPT Initialization - All Out-of-Page Ads */}
        <Script
          id="gpt-init"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.googletag = window.googletag || { cmd: [] };
              
              googletag.cmd.push(function() {
                // Interstitial (best performing)
                var interstitialSlot = googletag.defineOutOfPageSlot(
                  '/21849154601,22883051288/Ad.Plus-Interstitial',
                  googletag.enums.OutOfPageFormat.INTERSTITIAL
                );
                if (interstitialSlot) interstitialSlot.addService(googletag.pubads());
                
                // Premium Anchor (best performing)
                var anchorSlot = googletag.defineOutOfPageSlot(
                  '/21849154601,22883051288/Ad.Plus-Anchor',
                  googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR
                );
                if (anchorSlot) anchorSlot.addService(googletag.pubads());
                
                // Side Rails (desktop)
                var leftRail = googletag.defineOutOfPageSlot(
                  '/21849154601,22883051288/Ad.Plus-Side-Anchor',
                  googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL
                );
                if (leftRail) leftRail.addService(googletag.pubads());
                
                var rightRail = googletag.defineOutOfPageSlot(
                  '/21849154601,22883051288/Ad.Plus-Side-Anchor',
                  googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL
                );
                if (rightRail) rightRail.addService(googletag.pubads());
                
                // Enable services ONCE
                googletag.pubads().enableSingleRequest();
                googletag.pubads().collapseEmptyDivs();
                googletag.enableServices();
                
                // Display all
                if (interstitialSlot) googletag.display(interstitialSlot);
                if (anchorSlot) googletag.display(anchorSlot);
                if (leftRail) googletag.display(leftRail);
                if (rightRail) googletag.display(rightRail);
                
                // Refresh anchor and rails every 30s
                setInterval(function() {
                  var slots = [anchorSlot, leftRail, rightRail].filter(Boolean);
                  if (slots.length > 0) googletag.pubads().refresh(slots);
                }, 30000);
              });
            `,
          }}
        />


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
    </html >
  );
}
