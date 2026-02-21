"use client";

import Script from "next/script";
import useInteraction from "../Hooks/useInteraction";

const AdScripts = () => {
  const interaction = useInteraction();

  return (
    <>
      {/* 1. GPT Setup Stub definition (MUST run early to prevent queue race conditions with React slots) */}
      <Script id="gpt-stub" strategy="beforeInteractive">
        {`
          window.googletag = window.googletag || { cmd: [] };
          window.googletag.cmd.push(function() {
            window.googletag.pubads().disableInitialLoad();
            window.googletag.pubads().enableSingleRequest();
            window.googletag.pubads().collapseEmptyDivs();
            window.googletag.enableServices();
          });
        `}
      </Script>

      {interaction && (
        <>
          {/* 2. Load GPT Core Async (Waits for the 800ms Buffer frame from useInteraction) */}
          <Script
            id="gpt-core"
            src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />

          {/* 3. Initialize Out Of Page Slots once interaction happens (pushed to queue after setup) */}
          <Script id="gpt-oop-init" strategy="afterInteractive">
            {`
              window.googletag = window.googletag || { cmd: [] };
              window.googletag.cmd.push(function () {
                var interstitialSlot = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Interstitial', window.googletag.enums.OutOfPageFormat.INTERSTITIAL);
                if (interstitialSlot) interstitialSlot.addService(window.googletag.pubads());

                var anchorSlot = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Anchor', window.googletag.enums.OutOfPageFormat.BOTTOM_ANCHOR);
                if (anchorSlot) anchorSlot.addService(window.googletag.pubads());

                var leftRail = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', window.googletag.enums.OutOfPageFormat.LEFT_SIDE_RAIL);
                if (leftRail) leftRail.addService(window.googletag.pubads());

                var rightRail = window.googletag.defineOutOfPageSlot('/21849154601,22883051288/Ad.Plus-Side-Anchor', window.googletag.enums.OutOfPageFormat.RIGHT_SIDE_RAIL);
                if (rightRail) rightRail.addService(window.googletag.pubads());

                if (interstitialSlot) window.googletag.display(interstitialSlot);
                if (anchorSlot) window.googletag.display(anchorSlot);
                if (leftRail) window.googletag.display(leftRail);
                if (rightRail) window.googletag.display(rightRail);

                // Fetch ads for out of page slots explicitly since InitialLoad is disabled
                var oopSlots = [interstitialSlot, anchorSlot, leftRail, rightRail].filter(Boolean);
                if (oopSlots.length > 0) {
                  window.googletag.pubads().refresh(oopSlots);
                }
              });
            `}
          </Script>

          {/* 4. Load Adsense Async */}
          <Script
            id="google-adsense"
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7639947557992763"
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        </>
      )}
    </>
  );
};

export default AdScripts;
