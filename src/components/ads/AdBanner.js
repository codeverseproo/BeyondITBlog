"use client";
import { useEffect } from 'react';

const AdBanner = () => {
  useEffect(() => {
    // Create the external script
    const externalScript = document.createElement('script');
    externalScript.type = 'text/javascript';
    externalScript.async = true; // Add async attribute
    externalScript.setAttribute('data-cfasync', 'false'); // Add data-cfasync attribute
    externalScript.src = '//pl26724999.profitableratecpm.com/eb1af76a01cfd7dd3d249c5060a710c2/invoke.js';
    document.body.appendChild(externalScript);

    // Optional cleanup
    return () => {
      // It's good practice to remove the script when the component unmounts
      document.body.removeChild(externalScript);
    };
  }, []);

  return (
    <div
      // Tailwind classes for the wrapper to differentiate the ad
      className="
        my-5         // Margin top and bottom (20px)
        p-4          // Padding all around (16px) - You can adjust to p-3 (12px) or p-2 (8px) if preferred
        border       // 1px border
        border-gray-200 // Light grey border color
        rounded-md   // Medium rounded corners (6px)
        text-center  // Center content horizontally
        bg-gray-50   // Very light grey background color
        shadow-sm    // Small shadow for subtle lift
      "
    >
      <p
        // Tailwind classes for the "Advertisement" label
        className="
          text-xs      // Small font size (12px)
          text-gray-600 // Darker grey text color
          mb-2         // Margin bottom (8px)
          uppercase    // Uppercase text
          tracking-wide // Slightly wider letter spacing
        "
      >
        Advertisement
      </p>
      {/* The actual ad container where Adsterra injects content */}
      <div id="container-eb1af76a01cfd7dd3d249c5060a710c2" />
    </div>
  );
};

export default AdBanner;
