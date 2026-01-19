// file: components/AdSenseScript.js

import Script from 'next/script';

const AdSenseScript = () => {
  return (
    <Script
      async
      src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7639947557992763"
      crossOrigin="anonymous"
      strategy="afterInteractive"
      id="adsense-script" // Adding an ID is good practice
    />
  );
};

export default AdSenseScript;