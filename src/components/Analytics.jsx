"use client";

import Script from "next/script";
import useInteraction from "./Hooks/useInteraction";

const Analytics = () => {
  const interaction = useInteraction();

  if (!interaction) return null;

  return (
    <>
      <Script
        strategy="afterInteractive"
        src="https://www.googletagmanager.com/gtag/js?id=G-9BPTLL3W8K"
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){window.dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-9BPTLL3W8K');
          `,
        }}
      />
    </>
  );
};

export default Analytics;
