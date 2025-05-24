"use client";
import { useEffect } from 'react';

const AdBanner = () => {
  useEffect(() => {
    // Create the script that sets ad options
    const inlineScript = document.createElement('script');
    inlineScript.type = 'text/javascript';
    inlineScript.innerHTML = `
      atOptions = {
        'key' : '58a93d01d1ec760635bb448faf59ecf8',
        'format' : 'iframe',
        'height' : 60,
        'width' : 468,
        'params' : {}
      };
    `;
    document.body.appendChild(inlineScript);

    // Create the external script
    const externalScript = document.createElement('script');
    externalScript.type = 'text/javascript';
    externalScript.src = '//www.highperformanceformat.com/58a93d01d1ec760635bb448faf59ecf8/invoke.js';
    document.body.appendChild(externalScript);

    // Optional cleanup
    return () => {
      document.body.removeChild(inlineScript);
      document.body.removeChild(externalScript);
    };
  }, []);

  return <div id="ad-container" />;
};

export default AdBanner;

