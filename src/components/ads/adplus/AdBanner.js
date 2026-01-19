'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { AVAILABLE_AD_SIZES } from './adInventory';

const AdBanner = ({ id, isResponsive = false, placement = 'default' }) => {
  const containerRef = useRef(null);
  const adSlotRef = useRef(null);
  const pathname = usePathname();

  // --- Premium-Only Responsive Sizes ---
  const PREMIUM_SIZES = [
    [970, 250], // Billboard
    [728, 90],  // Leaderboard
    [336, 280], // Large Rectangle
    [300, 600], // Half Page
    [300, 250], // Medium Rectangle
    [320, 100], // Large Mobile Banner
  ];

  // --- Placement Styles ---
  const placementStyles = {
    inArticle: 'w-full max-w-3xl mx-auto my-6',
    header: 'w-full md:w-[728px] lg:w-[970px] mx-auto my-4',
    sidebar: 'w-full max-w-[300px] min-h-[250px] mx-auto my-4',
    default: 'w-full',
  };

  const displayAd = (containerWidth) => {
    if (!window.googletag) return;

    window.googletag.cmd.push(() => {
      // Clean up old slot if it exists
      if (adSlotRef.current) {
        window.googletag.destroySlots([adSlotRef.current]);
      }

      let adSizesToDefine, adPath;

      if (isResponsive) {
        // ✅ Premium-only filter
        adSizesToDefine = PREMIUM_SIZES.filter(([w]) => w <= containerWidth);
        adPath = `/21849154601,22883051288/Ad.Plus-ResponsivePremium`;
      } else {
        // ✅ Legacy fixed-size mode (backward compatible)
        const [width, height] = id.split('-')[0].split('x').map(Number);
        if (isNaN(width) || isNaN(height)) return;
        adSizesToDefine = [[width, height]];
        adPath = `/21849154601,22883051288/Ad.Plus-${width}x${height}`;
      }

      if (!adSizesToDefine || adSizesToDefine.length === 0) return;

      adSlotRef.current = window.googletag
        .defineSlot(adPath, adSizesToDefine, id)
        .addService(window.googletag.pubads());

      if (!window.gptServicesEnabled) {
        window.googletag.pubads().enableSingleRequest();
        window.googletag.enableServices();
        window.gptServicesEnabled = true;
      }

      window.googletag.display(id);
    });
  };

  useEffect(() => {
    console.log(
      `%c[AdBanner] useEffect TRIGGERED for ID: "${id}"`,
      'color: blue; font-weight: bold;',
      { pathname, id, isResponsive }
    );

    const container = containerRef.current;
    if (!container) return;

    if (!isResponsive) {
      console.log(`[AdBanner] Fixed-size mode for "${id}".`);
      displayAd();
      return;
    }

    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        const { width } = entry.contentRect;
        if (width > 0) {
          console.log(`[AdBanner] Responsive mode for "${id}", width=${width}`);
          displayAd(width);
        }
      }
    });

    observer.observe(container);

    return () => {
      observer.disconnect();
      if (adSlotRef.current && window.googletag) {
        window.googletag.cmd.push(() => {
          console.log(`[AdBanner] Destroying ad slot for "${id}"`);
          window.googletag.destroySlots([adSlotRef.current]);
        });
      }
    };
  }, [pathname, id, isResponsive]);

  const containerClasses =
    `p-2 flex items-center justify-center min-h-[50px] ${placementStyles[placement] || placementStyles.default}`;

  return (
    <div
      id={id}
      ref={containerRef}
      data-umami-event="banner ad"
      className={containerClasses}
    />
  );
};

export default AdBanner;
