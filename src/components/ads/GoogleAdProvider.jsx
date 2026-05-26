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
              // Target variables
              var ua = navigator.userAgent.toLowerCase();
              var os = 'unknown';
              if (ua.indexOf('mac') !== -1) os = 'mac';
              else if (ua.indexOf('win') !== -1) os = 'windows';
              else if (ua.indexOf('iphone') !== -1 || ua.indexOf('ipad') !== -1) os = 'ios';
              else if (ua.indexOf('android') !== -1) os = 'android';

              var now = new Date();
              var hour = now.getHours();
              var hourBucket = hour >= 9 && hour < 18 ? 'business_hours' : hour >= 18 && hour < 22 ? 'evening' : hour >= 22 || hour < 6 ? 'night' : 'morning';
              
              var dayType = now.getDay() === 0 || now.getDay() === 6 ? 'weekend' : 'weekday';

              var engagementLevel = 'low';
              var sessionDepth = '0';
              try {
                var pageViews = parseInt(sessionStorage.getItem('page_views') || '0') + 1;
                sessionStorage.setItem('page_views', pageViews);
                engagementLevel = pageViews >= 5 ? 'high' : pageViews >= 3 ? 'medium' : 'low';
                sessionDepth = String(pageViews);
              } catch(e) {}

              var path = window.location.pathname;
              var section = path.split('/')[1] || 'home';

              // Apply targeting configuration using setConfig
              googletag.setConfig({
                pageSettings: {
                  singleRequest: true,
                  collapseEmptyDivs: true
                },
                targeting: {
                  os: os,
                  hour_bucket: hourBucket,
                  day_type: dayType,
                  engagement: engagementLevel,
                  session_depth: sessionDepth,
                  section: section,
                  reader_tier: 'premium'
                }
              });

              googletag.pubads().disableInitialLoad();
              googletag.enableServices();
            });

            // Wait for the IAB TCF consent signal to be ready, then trigger the ads
            window.__tcfapi = window.__tcfapi || function() {};
            
            window.__tcfapi('addEventListener', 2, function(tcData, success) {
              if (success && (tcData.eventStatus === 'tcloaded' || tcData.eventStatus === 'useractioncomplete')) {
                window.__tcfConsentReady = true;
                googletag.cmd.push(function() {
                  // Refresh and fetch the ads now that the TCF signal exists
                  googletag.pubads().refresh();
                });
              }
            });
          `
        }}
      />
    </>
  );
}
