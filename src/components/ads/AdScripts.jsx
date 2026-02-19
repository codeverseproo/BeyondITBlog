"use client";

import Script from "next/script";
import useInteraction from "../Hooks/useInteraction";

const AdScripts = () => {
    const interaction = useInteraction();
    return (
        <>
            <Script id="gpt-stub" strategy="beforeInteractive">
                {`
          window.googletag = window.googletag || { cmd: [] };
          window.googletag.cmd.push(function() {
            window.googletag.pubads().enableSingleRequest();
            window.googletag.pubads().collapseEmptyDivs();
            window.googletag.enableServices();
          });
        `}
            </Script>

            {interaction && (
                <>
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

                // Services enabled in stub, but displaying OOP slots here
                if (interstitialSlot) window.googletag.display(interstitialSlot);
                if (anchorSlot) window.googletag.display(anchorSlot);
                if (leftRail) window.googletag.display(leftRail);
                if (rightRail) window.googletag.display(rightRail);
              });`}
                    </Script>
                </>
            )}
        </>
    );
};

export default AdScripts;
