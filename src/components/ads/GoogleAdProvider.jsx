"use client";
import Script from "next/script";

export default function GoogleAdProvider() {
  return (
    <>
      <Script
        id="gpt-script"
        src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <Script
        id="gpt-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.googletag = window.googletag || {cmd: []};
            googletag.cmd.push(function() {
              googletag.pubads().disableInitialLoad();
              googletag.pubads().enableSingleRequest();
              googletag.pubads().collapseEmptyDivs();
              googletag.enableServices();
            });
          `
        }}
      />
    </>
  );
}
