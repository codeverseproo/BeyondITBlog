"use client";

import Script from "next/script";
import useInteraction from "../Hooks/useInteraction";

const AdScripts = () => {
  const interaction = useInteraction();

  return (
    <>
      {interaction && (
        <>
          {/* Load Adsense Async for Auto Ads */}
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
