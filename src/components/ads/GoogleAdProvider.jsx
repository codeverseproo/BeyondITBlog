"use client";
import Script from "next/script";

export default function GoogleAdProvider({ children }) {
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
              // OS Targeting
              var ua = navigator.userAgent.toLowerCase();
              var os = 'unknown';
              if (ua.indexOf('mac') !== -1) os = 'mac';
              else if (ua.indexOf('win') !== -1) os = 'windows';
              else if (ua.indexOf('iphone') !== -1 || ua.indexOf('ipad') !== -1) os = 'ios';
              else if (ua.indexOf('android') !== -1) os = 'android';
              googletag.pubads().setTargeting('os', os);

              // Time context (B2B advertisers pay premiums during business hours)
              var now = new Date();
              var hour = now.getHours();
              var hourBucket = hour >= 9 && hour < 18 ? 'business_hours' : hour >= 18 && hour < 22 ? 'evening' : hour >= 22 || hour < 6 ? 'night' : 'morning';
              googletag.pubads().setTargeting('hour_bucket', hourBucket);

              var dayType = now.getDay() === 0 || now.getDay() === 6 ? 'weekend' : 'weekday';
              googletag.pubads().setTargeting('day_type', dayType);

              // Session engagement (page view count this session)
              try {
                var pageViews = parseInt(sessionStorage.getItem('page_views') || '0') + 1;
                sessionStorage.setItem('page_views', pageViews);
                var engagementLevel = pageViews >= 5 ? 'high' : pageViews >= 3 ? 'medium' : 'low';
                googletag.pubads().setTargeting('engagement', engagementLevel);
                googletag.pubads().setTargeting('session_depth', String(pageViews));
              } catch(e) {}

              // Content Context
              var path = window.location.pathname;
              var section = path.split('/')[1] || 'home';
              googletag.pubads().setTargeting('section', section);

              // Reader tier — signal premium inventory
              googletag.pubads().setTargeting('reader_tier', 'premium');
              
              // TCF Consent API v2 — wait for user signal before ads fetch
              if (typeof window.__tcfapi === 'function') {
                window.__tcfapi('addEventListener', 2, function(tcData, success) {
                  if (success && tcData.eventStatus === 'useractioncomplete') {
                    if (tcData.purpose && tcData.purpose.consents && tcData.purpose.consents['1'] === true) {
                      window.__tcfConsentReady = true;
                    }
                  }
                });
              }

              googletag.pubads().enableSingleRequest();
              googletag.pubads().collapseEmptyDivs();
              googletag.pubads().disableInitialLoad();
              googletag.enableServices();
            });
          `
        }}
      />
      {children}
    </>
  );
}
