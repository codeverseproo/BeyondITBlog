"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";

export default function AdPlusProvider() {
  const pathname = usePathname();
  
  // No ads on home page
  if (pathname === "/") return null;

  return (
    <>
      {/* GPT Script - loaded ONCE globally */}
      <Script
        id="gpt-script"
        src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      
      {/* All out-of-page ad definitions in a single init block */}
      <Script
        id="adplus-outofpage-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.googletag = window.googletag || {cmd: []};
            
            googletag.cmd.push(function() {
              // --- Interstitial ---
              var interstitialSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Interstitial',
                googletag.enums.OutOfPageFormat.INTERSTITIAL
              );
              if (interstitialSlot) interstitialSlot.addService(googletag.pubads());

              // --- Premium Sticky Anchor (Bottom) ---
              var anchorSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Anchor',
                googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR
              );
              if (anchorSlot) anchorSlot.addService(googletag.pubads());

              // --- Sticky Anchor Small (Top) ---
              var topAnchorSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Anchor-Small',
                googletag.enums.OutOfPageFormat.TOP_ANCHOR
              );
              if (topAnchorSlot) topAnchorSlot.addService(googletag.pubads());

              // --- Side Rail (Desktop Only) ---
              var LeftSideRailSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Side-Anchor',
                googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL
              );
              if (LeftSideRailSlot) LeftSideRailSlot.addService(googletag.pubads());

              var RightSideRailSlot = googletag.defineOutOfPageSlot(
                '/21849154601,22883051288/Ad.Plus-Side-Anchor',
                googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL
              );
              if (RightSideRailSlot) RightSideRailSlot.addService(googletag.pubads());

              // Enable services ONCE
              googletag.pubads().enableSingleRequest();
              googletag.pubads().collapseEmptyDivs();
              googletag.enableServices();

              // Display out-of-page slots
              if (interstitialSlot) googletag.display(interstitialSlot);
              if (anchorSlot) googletag.display(anchorSlot);
              if (topAnchorSlot) googletag.display(topAnchorSlot);
              if (LeftSideRailSlot) googletag.display(LeftSideRailSlot);
              if (RightSideRailSlot) googletag.display(RightSideRailSlot);

              // Auto-refresh anchor and side rail slots every 30 seconds
              setInterval(function() {
                var refreshSlots = [];
                if (anchorSlot) refreshSlots.push(anchorSlot);
                if (topAnchorSlot) refreshSlots.push(topAnchorSlot);
                if (LeftSideRailSlot) refreshSlots.push(LeftSideRailSlot);
                if (RightSideRailSlot) refreshSlots.push(RightSideRailSlot);
                if (refreshSlots.length > 0) googletag.pubads().refresh(refreshSlots);
              }, 30000);
            });
          `
        }}
      />
    </>
  );
}
