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
            // 1. Get or create simulated PPID
            function getOrCreatePPID() {
              try {
                let ppid = localStorage.getItem('beyondit_ppid');
                if (!ppid) {
                  // Generate a 32 character hex string (realistic simulated PPID)
                  const arr = new Uint8Array(16);
                  crypto.getRandomValues(arr);
                  ppid = Array.from(arr).map(b => b.toString(16).padStart(2, '0')).join('');
                  localStorage.setItem('beyondit_ppid', ppid);
                }
                return ppid;
              } catch (e) {
                return null; // Fallback if localStorage is disabled
              }
            }

            window.googletag = window.googletag || {cmd: []};
            googletag.cmd.push(function() {
              const userPPID = getOrCreatePPID();
              if (userPPID) {
                googletag.pubads().setPublisherProvidedId(userPPID);
                console.log("GAM PPID Set:", userPPID); // For easy testing in console
              }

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
