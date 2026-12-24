"use client";
import Script from "next/script";
import { adsConfig } from "@/src/config/ads.config";

export default function GoogleAdProvider({ children }) {
  if (!adsConfig.enabled) {
    return <>{children}</>;
  }

  const { cmp, gpt, targeting } = adsConfig;

  const initConfig = {
    enableSingleRequest: Boolean(gpt.enableSingleRequest),
    collapseEmptyDivs: Boolean(gpt.collapseEmptyDivs),
    disableInitialLoad: Boolean(gpt.disableInitialLoad),
    lazyLoad: gpt.lazyLoad?.enabled
      ? {
          fetchMarginPercent: gpt.lazyLoad.fetchMarginPercent,
          renderMarginPercent: gpt.lazyLoad.renderMarginPercent,
          mobileScaling: gpt.lazyLoad.mobileScaling,
        }
      : null,
    defaultReaderTier: targeting.defaultReaderTier || "standard",
    sendPageContext: Boolean(targeting.enabled),
    tcfEnabled: Boolean(cmp.enabled),
  };

  return (
    <>
      {cmp.enabled && cmp.scriptUrl ? (
        <Script
          id="cmp-funding-choices"
          src={cmp.scriptUrl}
          strategy="afterInteractive"
        />
      ) : null}
      <Script
        id="gpt-script"
        src={gpt.scriptUrl}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <Script
        id="gpt-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              var cfg = ${JSON.stringify(initConfig)};
              window.googletag = window.googletag || { cmd: [] };
              window.googletag.cmd.push(function() {
                var pubads = window.googletag.pubads();

                if (cfg.sendPageContext) {
                  var now = new Date();
                  var hour = now.getHours();
                  var hourBucket = hour >= 9 && hour < 18 ? 'business_hours' : hour >= 18 && hour < 22 ? 'evening' : (hour >= 22 || hour < 6) ? 'night' : 'morning';
                  var dayType = (now.getDay() === 0 || now.getDay() === 6) ? 'weekend' : 'weekday';
                  var path = window.location.pathname || '/';
                  var section = path.split('/')[1] || 'home';

                  pubads.setTargeting('hour_bucket', hourBucket);
                  pubads.setTargeting('day_type', dayType);
                  pubads.setTargeting('section', section);
                  pubads.setTargeting('reader_tier', cfg.defaultReaderTier);
                }

                if (cfg.tcfEnabled && typeof window.__tcfapi === 'function') {
                  window.__tcfapi('addEventListener', 2, function(tcData, success) {
                    if (success && (tcData.eventStatus === 'useractioncomplete' || tcData.eventStatus === 'tcloaded')) {
                      window.__tcfConsentReady = Boolean(
                        tcData.purpose && tcData.purpose.consents && tcData.purpose.consents['1'] === true
                      );
                    }
                  });
                }

                if (cfg.enableSingleRequest) pubads.enableSingleRequest();
                if (cfg.collapseEmptyDivs) pubads.collapseEmptyDivs();
                if (cfg.disableInitialLoad) pubads.disableInitialLoad();
                if (cfg.lazyLoad) pubads.enableLazyLoad(cfg.lazyLoad);

                window.googletag.enableServices();
              });
            })();
          `,
        }}
      />
      {children}
    </>
  );
}
