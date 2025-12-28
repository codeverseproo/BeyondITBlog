"use client";
import AdSlot from './AdSlot';
import { ADSENSE_CONFIG } from '@/src/utils/ad-config';

/**
 * AdBanner Component - Wrapper for in-article ads
 * Now uses the optimized AdSlot component
 */

const AdBanner = ({ className = '', minHeight = 250 }) => {
  return (
    <div className={`my-8 ${className}`}>
      <AdSlot
        slotId={ADSENSE_CONFIG.slots.inArticle}
        format="fluid"
        layout="in-article"
        responsive={true}
        minHeight={minHeight}
        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900/50 shadow-sm"
      />
    </div>
  );
};

export default AdBanner;

