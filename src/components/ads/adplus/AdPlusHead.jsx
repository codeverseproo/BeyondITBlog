"use client";

import Script from "next/script";

export default function AdPlusHead() {
  return (
    <>
      <Script
        id="adplus-gpt"
        src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      
      <Script
        id="adplus-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.googletag = window.googletag || {cmd: []};
            var interstitialSlot, anchorSlot, LeftSideRailSlot, RightSideRailSlot;
            
            googletag.cmd.push(function() {
              interstitialSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Interstitial', googletag.enums.OutOfPageFormat.INTERSTITIAL);
              if (interstitialSlot) interstitialSlot.addService(googletag.pubads());
              
              anchorSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Anchor', googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR);
              if (anchorSlot) anchorSlot.addService(googletag.pubads());
              
              LeftSideRailSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL);
              if (LeftSideRailSlot) LeftSideRailSlot.addService(googletag.pubads());
              
              RightSideRailSlot = googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL);
              if (RightSideRailSlot) RightSideRailSlot.addService(googletag.pubads());

              googletag.pubads().enableSingleRequest();
              googletag.enableServices();
              
              if (interstitialSlot) googletag.display(interstitialSlot);
              if (anchorSlot) googletag.display(anchorSlot);
              if (LeftSideRailSlot) googletag.display(LeftSideRailSlot);
              if (RightSideRailSlot) googletag.display(RightSideRailSlot);
            });
            
            setInterval(function(){
              if (window.googletag && window.googletag.pubads) {
                var slots = [];
                if (anchorSlot) slots.push(anchorSlot);
                if (LeftSideRailSlot) slots.push(LeftSideRailSlot);
                if (RightSideRailSlot) slots.push(RightSideRailSlot);
                if (slots.length > 0) {
                  googletag.pubads().refresh(slots);
                }
              }
            }, 30000);
          `
        }}
      />
    </>
  );
}
