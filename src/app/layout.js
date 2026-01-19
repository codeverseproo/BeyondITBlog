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
        {/* Google Publisher Tag (GPT) */}
        <Script
          id="gpt-init"
          strategy="beforeInteractive"
          src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
          crossOrigin="anonymous"
        />

        {/* Ad.Plus Global Units (Interstitial, Anchors, Side Rails) */}
        <Script id="adplus-global-units" strategy="afterInteractive">
          {`
            window.googletag = window.googletag || {cmd: []};
            
            googletag.cmd.push(function() {
              // Interstitial
              var interstitialSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Interstitial', googletag.enums.OutOfPageFormat.INTERSTITIAL);
              if (interstitialSlot) interstitialSlot.addService(googletag.pubads());

              // Premium Sticky Anchor (Bottom - Default)
              // Logic: Show "Ad.Plus-Anchor" (Bottom) by default.
              // Note: User provided multiple anchor tags. We'll implement the "Ad.Plus-Anchor" which is likely the main premium one.
              var anchorSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Anchor', googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR);
              if (anchorSlot) anchorSlot.addService(googletag.pubads());

              // Sticky Side Rails (Desktop)
              var LeftSideRailSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL);
              if (LeftSideRailSlot) LeftSideRailSlot.addService(googletag.pubads());
              
              var RightSideRailSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL);
              if (RightSideRailSlot) RightSideRailSlot.addService(googletag.pubads());

              googletag.pubads().enableSingleRequest();
              googletag.pubads().collapseEmptyDivs();
              googletag.enableServices();
              window.gptServicesEnabled = true;

              // Display Global Units
              if (interstitialSlot) googletag.display(interstitialSlot);
              if (anchorSlot) googletag.display(anchorSlot);
              if (LeftSideRailSlot) googletag.display(LeftSideRailSlot);
              if (RightSideRailSlot) googletag.display(RightSideRailSlot);
            });

            // Refresh Anchors & Rails every 30s
            setInterval(function(){
              var slotsToRefresh = window.googletag.pubads().getSlots().filter(s => 
                s.getAdUnitPath().includes('Anchor') || s.getAdUnitPath().includes('Rail')
              );
              if (slotsToRefresh.length > 0) {
                 googletag.pubads().refresh(slotsToRefresh);
              }
            }, 30000);
          `}
        </Script>

        {/* Ad.Plus In-Page Video Player */}
        <Script
          src="https://cdn.ad.plus/player/adplus.js"
          strategy="lazyOnload"
        />
        <Script id="adplus-video-init" strategy="lazyOnload">
          {`
            (function(){
              var s = document.currentScript || document.scripts[document.scripts.length - 1]; // Fallback if currentScript null
              // Find a safe insertion point if s is null or not in DOM
              if (!s || !s.parentNode) {
                 // Creating a dummy script element as anchor if needed, but 's' should work in inline script
              }
              (window.playerPro=window.playerPro||[]).push({
                id:"z2I717k6zq5b",
                appParams:{"C_NETWORK_CODE":"22883051288", "C_WEBSITE":"beyondit.blog"}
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
