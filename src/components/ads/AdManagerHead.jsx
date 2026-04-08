"use client";
import Script from "next/script";

export default function AdManagerHead() {
  return (
    <>
      <Script
        id="gpt-script"
        src="https://securepubads.g.doubleclick.net/tag/js/gpt.js"
        crossOrigin="anonymous"
        strategy="beforeInteractive"
      />
      <Script
        id="gpt-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.googletag = window.googletag || {cmd: []};
            googletag.cmd.push(function() {
              googletag.defineSlot('/22883051288/Display', [[320, 100], [336, 280], [300, 50], [300, 100], [1024, 768], [300, 250], [250, 250], [320, 50], 'fluid'], 'div-gpt-ad-1775668461981-0').addService(googletag.pubads());
              googletag.enableServices();
            });
          `
        }}
      />
    </>
  );
}
