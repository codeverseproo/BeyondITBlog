/**
 * Ad Network Configuration
 * Centralized configuration for Google AdSense and Ad.Plus GPT
 */

export const AD_NETWORKS = {
  ADSENSE: 'adsense',
  ADPLUS: 'adplus',
};

export const AD_TYPES = {
  BANNER: 'banner',
  IN_ARTICLE: 'in-article',
  STICKY: 'sticky',
  INTERSTITIAL: 'interstitial',
  SIDE_RAIL: 'side-rail',
};

// Google AdSense Configuration
export const ADSENSE_CONFIG = {
  clientId: process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || 'ca-pub-7639947557992763',
  slots: {
    inArticle: '3037914578',
    banner: '1234567890', // Update with actual slot IDs
    sticky: '0987654321',
  },
};

// Ad.Plus GPT Configuration
export const ADPLUS_CONFIG = {
  siteId: process.env.NEXT_PUBLIC_ADPLUS_SITE_ID || '',
  enabled: !!process.env.NEXT_PUBLIC_ADPLUS_SITE_ID,
};

// Ad Placement Rules
export const AD_PLACEMENTS = {
  homepage: {
    hero: { network: AD_NETWORKS.ADSENSE, type: AD_TYPES.BANNER },
    sidebar: { network: AD_NETWORKS.ADPLUS, type: AD_TYPES.SIDE_RAIL },
  },
  blogPost: {
    beforeContent: { network: AD_NETWORKS.ADSENSE, type: AD_TYPES.BANNER },
    inArticle: { network: AD_NETWORKS.ADSENSE, type: AD_TYPES.IN_ARTICLE },
    afterContent: { network: AD_NETWORKS.ADPLUS, type: AD_TYPES.BANNER },
    sticky: { network: AD_NETWORKS.ADPLUS, type: AD_TYPES.STICKY },
  },
};

// Responsive Ad Sizes
export const AD_SIZES = {
  mobile: {
    width: 320,
    height: 100,
  },
  tablet: {
    width: 728,
    height: 90,
  },
  desktop: {
    width: 970,
    height: 250,
  },
};

// Performance Settings
export const AD_PERFORMANCE = {
  lazyLoadMargin: '200px', // Load ads 200px before they enter viewport
  refreshInterval: 30000, // 30 seconds minimum for sticky ads
  viewabilityThreshold: 0.5, // 50% visible to count as viewable
};

export default {
  AD_NETWORKS,
  AD_TYPES,
  ADSENSE_CONFIG,
  ADPLUS_CONFIG,
  AD_PLACEMENTS,
  AD_SIZES,
  AD_PERFORMANCE,
};
