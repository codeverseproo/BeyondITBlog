/**
 * CENTRALIZED ADS & MONETIZATION CONTROL PANEL
 * ---------------------------------------------------------------------------
 * Edit this single file to control ALL Google Ad Manager / AdX behavior across
 * the entire site: master kill-switch, network/publisher IDs, ad unit paths,
 * responsive size mappings, reserved heights (CLS = 0), lazy loading,
 * active-view gated refresh rules, CMP/consent, and in-article cadence.
 */

export const adsConfig = {
  /** Master kill-switch for all ads site-wide */
  enabled: true,

  /** Enable console diagnostics only in non-production or debug mode */
  debug: false,

  /** Google Ad Manager / AdSense identifiers */
  networkCode: "22883051288",
  publisherId: "ca-pub-1469539638475845",

  /** Consent Management Platform (TCF v2.2 / Google Funding Choices) */
  cmp: {
    // Honest state: no CMP is configured (scriptUrl is empty, Funding
    // Choices is not set up), so ads run without TCF consent gating.
    // Do not set enabled: true until a real CMP script URL is added.
    enabled: false,
    /**
     * Optional: paste your Google Funding Choices / TCF v2.2 CMP script URL
     * (e.g., "https://fundingchoicesmessages.google.com/i/pub-1469539638475845?ers=1")
     * Leave empty if managed via Google Tag Manager / external CMP.
     */
    scriptUrl: "",
    /** If __tcfapi is present, wait up to this ms for consent signal before initial ad load */
    waitForTcfTimeoutMs: 1500,
  },

  /** Google Publisher Tag (GPT) runtime settings */
  gpt: {
    scriptUrl: "https://securepubads.g.doubleclick.net/tag/js/gpt.js",
    enableSingleRequest: true,
    collapseEmptyDivs: true,
    disableInitialLoad: true,
    /** Native GPT lazy loading boosts Active View viewability & Lighthouse score */
    lazyLoad: {
      enabled: true,
      fetchMarginPercent: 200,
      renderMarginPercent: 100,
      mobileScaling: 2.0,
    },
  },

  /**
   * Policy-compliant Active-View Ad Refresh
   * Google AdX requires >= 30s minimum between refreshes (60s+ recommended)
   * and refreshing only visible slots on active tabs.
   */
  refresh: {
    enabled: true,
    /** Progressive intervals in seconds: 60s -> +60s -> +90s... */
    scheduleSeconds: [60, 60, 90],
    /** Hard floor preventing any slot from refreshing faster than 60s */
    minCooldownSeconds: 60,
    /** Maximum automatic refreshes per slot per pageview */
    maxRefreshesPerSlot: 6,
    /** Only refresh when document.visibilityState === "visible" */
    requireVisibleTab: true,
    /** Only refresh a slot when >= 50% of it is in the viewport */
    requireInViewport: true,
    /** Only refresh if user interacted within the last N seconds */
    requireRecentActivitySeconds: 90,
  },

  /** First-party contextual targeting (non-PII, policy-safe) */
  targeting: {
    enabled: true,
    defaultIabCategory: "599",
    defaultReaderTier: "standard",
    iabTaxonomy: {
      ai: "684",
      "ai-and-agents": "684",
      agents: "684",
      "machine-learning": "684",
      llm: "684",
      "web-dev": "484",
      frontend: "484",
      react: "484",
      nextjs: "484",
      typescript: "484",
      css: "484",
      "backend-systems": "678",
      architecture: "678",
      systems: "678",
      backend: "678",
      devops: "678",
      "cloud-computing": "678",
      "data-engineering": "678",
      "software-engineering": "685",
      security: "685",
      cybersecurity: "685",
      "ai-security": "685",
      dsa: "685",
      productivity: "599",
      career: "599",
      "career-growth": "599",
    },
  },

  /** Individual slot definitions */
  slots: {
    header: {
      enabled: true,
      label: "Advertisement",
      desktopAdUnitPath: "/22883051288/ca-pub-1469539638475845-tag/Header",
      mobileAdUnitPath: "/22883051288/ca-pub-1469539638475845-tag/HeaderSmall",
      desktopSizes: [
        [970, 90],
        [728, 90],
      ],
      mobileSizes: [
        [320, 100],
        [320, 50],
      ],
      /** Breakpoint width (px) separating mobile and desktop ad unit paths */
      mobileBreakpointPx: 768,
      /** Reserved CSS min-height to prevent CLS */
      reservedMinHeightMobilePx: 100,
      reservedMinHeightDesktopPx: 90,
    },

    sidebar: {
      enabled: true,
      label: "Advertisement",
      adUnitPath: "/22883051288/ca-pub-1469539638475845-tag/Sidebar",
      sizes: [
        [300, 600],
        [300, 250],
        [160, 600],
      ],
      reservedMinHeightPx: 250,
    },

    inArticle: {
      enabled: true,
      label: "Advertisement",
      desktopAdUnitPath: "/22883051288/ca-pub-1469539638475845-tag/In-Article",
      mobileAdUnitPath: "/22883051288/ca-pub-1469539638475845-tag/In-ArticleMobile",
      desktopSizes: [
        "fluid",
        [336, 280],
        [300, 250],
      ],
      mobileSizes: ["fluid", [300, 250]],
      mobileBreakpointPx: 768,
      reservedMinHeightPx: 250,
    },
  },

  /** Deterministic build-time injection inside articles (0 CLS) */
  inArticleInjection: {
    enabled: true,
    /** Minimum paragraphs required before injecting ads */
    minParagraphs: 6,
    /** Inject an in-article ad every N top-level paragraphs */
    paragraphInterval: 6,
    /** Hard cap of in-article ad slots per article */
    maxSlotsPerArticle: 2,
    /** Inject newsletter CTA after this 1-based paragraph number (if missing) */
    injectNewsletterAfterParagraph: 5,
  },
};

/**
 * Resolve IAB Content Category ID from an article's tags.
 * @param {string[]} tags
 * @returns {string}
 */
export function getIABCategory(tags = []) {
  if (!Array.isArray(tags) || tags.length === 0) {
    return adsConfig.targeting.defaultIabCategory;
  }
  for (const tag of tags) {
    const key = String(tag).trim().toLowerCase().replace(/\s+/g, "-").replace(/&/g, "and");
    if (adsConfig.targeting.iabTaxonomy[key]) {
      return adsConfig.targeting.iabTaxonomy[key];
    }
    const rawLower = String(tag).trim().toLowerCase();
    if (adsConfig.targeting.iabTaxonomy[rawLower]) {
      return adsConfig.targeting.iabTaxonomy[rawLower];
    }
  }
  return adsConfig.targeting.defaultIabCategory;
}

export default adsConfig;
