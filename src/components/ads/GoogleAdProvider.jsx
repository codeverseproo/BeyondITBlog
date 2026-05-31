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
            
            // Prevent duplicate initialization
            if (window.__GPT_INITIALIZED__) {
              console.log('[GoogleAdProvider] Already initialized, skipping');
            } else {
              window.__GPT_INITIALIZED__ = true;
              
              googletag.cmd.push(function() {
                try {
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

                  // Apply targeting configuration
                  googletag.pubads().setTargeting('os', os);
                  googletag.pubads().setTargeting('hour_bucket', hourBucket);
                  googletag.pubads().setTargeting('day_type', dayType);
                  googletag.pubads().setTargeting('engagement', engagementLevel);
                  googletag.pubads().setTargeting('session_depth', sessionDepth);
                  googletag.pubads().setTargeting('section', section);
                  googletag.pubads().setTargeting('reader_tier', 'premium');

                  // Configuration
                  googletag.pubads().collapseEmptyDivs(true);
                  googletag.pubads().disableInitialLoad();
                  
                  // Viewability tracking
                  googletag.pubads().addEventListener('impressionViewable', function(event) {
                    console.log('[GPT] Viewable:', event.slot.getAdUnitPath());
                    if (window.gtag) {
                      window.gtag('event', 'ad_viewable', {
                        'event_category': 'ads',
                        'event_label': event.slot.getAdUnitPath()
                      });
                    }
                  });
                  
                  googletag.pubads().addEventListener('slotRenderEnded', function(event) {
                    if (window.gtag) {
                      window.gtag('event', event.isEmpty ? 'ad_empty' : 'ad_rendered', {
                        'event_category': 'ads',
                        'event_label': event.slot.getAdUnitPath(),
                        'value': event.isEmpty ? 0 : 1
                      });
                    }
                  });
                  
                  googletag.pubads().addEventListener('slotOnload', function(event) {
                    console.log('[GPT] Loaded:', event.slot.getAdUnitPath());
                  });

                  googletag.enableServices();
                  console.log('[GoogleAdProvider] GPT initialized successfully');
                  
                } catch (err) {
                  console.error('[GoogleAdProvider] Initialization error:', err);
                }
              });
            }

            // Wait for the IAB TCF consent signal to be ready, then trigger the ads
            window.__tcfapi = window.__tcfapi || function() {};
            
            window.__tcfapi('addEventListener', 2, function(tcData, success) {
              if (success && (tcData.eventStatus === 'tcloaded' || tcData.eventStatus === 'useractioncomplete')) {
                window.__tcfConsentReady = true;
                googletag.cmd.push(function() {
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
