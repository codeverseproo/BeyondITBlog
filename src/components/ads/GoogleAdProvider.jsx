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
              // Device/OS targeting
              var ua = navigator.userAgent.toLowerCase();
              var os = 'unknown';
              if (ua.indexOf('mac') !== -1) os = 'mac';
              else if (ua.indexOf('win') !== -1) os = 'windows';
              else if (ua.indexOf('iphone') !== -1 || ua.indexOf('ipad') !== -1) os = 'ios';
              else if (ua.indexOf('android') !== -1) os = 'android';
              googletag.pubads().setTargeting('os', os);

              // Content section
              var path = window.location.pathname;
              var section = path.split('/')[1] || 'home';
              googletag.pubads().setTargeting('section', section);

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
