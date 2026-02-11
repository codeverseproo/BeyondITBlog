"use client";

/**
 * SignalManager.js
 * 
 * Collects high-density first-party signals to boost eCPM.
 * 
 * Signals Collected:
 * 1. Contextual: Content tags, Category, Page Depth
 * 2. Device/Network: Connection Type, Device Memory, Concurrency, DPR
 * 3. Behavioral: Visit Frequency, Session Depth, Interest Clusters
 * 
 * Execution Strategy:
 * - Uses requestIdleCallback to avoid main thread blocking.
 * - Stores long-term data in localStorage.
 * - Injects signals into googletag.pubads().setTargeting().
 */

const STORAGE_KEY = "user_interest_profile";

// Helper to safely get connection type
const getConnectionType = () => {
    if (typeof navigator !== "undefined" && navigator.connection) {
        return navigator.connection.effectiveType || "unknown"; // '4g', '3g', etc.
    }
    return "unknown";
};

// Helper to estimate device tier
const getDeviceTier = () => {
    if (typeof navigator === "undefined") return "mid";
    const cores = navigator.hardwareConcurrency || 4;
    const memory = navigator.deviceMemory || 4;

    if (cores >= 8 && memory >= 8) return "high";
    if (cores <= 4 || memory <= 2) return "low";
    return "mid";
};

// Helper to get visit frequency
const getVisitFrequency = (profile) => {
    const visits = profile.totalVisits || 1;
    if (visits === 1) return "new";
    if (visits < 5) return "regular";
    return "loyal";
};

export const initializeSignals = (pageTags = [], pageCategory = "general") => {
    if (typeof window === "undefined" || !window.googletag) return;

    try {
        // 1. Retrieve or Initialize Component Profile
        const rawProfile = localStorage.getItem(STORAGE_KEY);
        let profile = rawProfile ? JSON.parse(rawProfile) : {
            totalVisits: 0,
            sessionDepth: 0,
            categoryScores: {},
            lastVisit: Date.now()
        };

        // 2. Update Session Metrics
        const now = Date.now();
        if (now - profile.lastVisit > 30 * 60 * 1000) { // New session after 30 mins
            profile.sessionDepth = 1;
            profile.totalVisits += 1;
        } else {
            profile.sessionDepth += 1;
        }
        profile.lastVisit = now;

        // 3. Update Interest Scores (Behavioral)
        if (pageCategory) {
            profile.categoryScores[pageCategory] = (profile.categoryScores[pageCategory] || 0) + 1;
        }
        pageTags.forEach(tag => {
            profile.categoryScores[tag] = (profile.categoryScores[tag] || 0) + 0.5;
        });

        // 4. Calculate Top Interests (Cluster)
        const sortedInterests = Object.entries(profile.categoryScores)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 3)
            .map(([interest]) => interest);

        // Save Profile (Non-blocking)
        window.requestIdleCallback(() => {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
        });

        // 5. Construct Signals for GAM
        const signals = {
            // Contextual
            "page_cat": pageCategory,
            "page_tags": pageTags.slice(0, 5), // Limit to top 5 tags

            // Device / Network
            "conn_type": getConnectionType(),
            "dev_tier": getDeviceTier(),
            "dpr": window.devicePixelRatio > 1.5 ? "retina" : "standard",
            "mode": document.documentElement.classList.contains("dark") ? "dark" : "light",

            // Behavioral
            "visit_freq": getVisitFrequency(profile),
            "sess_depth": profile.sessionDepth.toString(), // e.g., "1", "5"
            "int_cluster": sortedInterests, // e.g., ["finance", "crypto"]
        };

        // 6. Inject into GPT
        window.googletag.cmd.push(() => {
            Object.entries(signals).forEach(([key, value]) => {
                // GAM expects strings or arrays of strings
                if (Array.isArray(value)) {
                    // Filter out empty/null values from arrays
                    const validValues = value.filter(v => v);
                    if (validValues.length > 0) window.googletag.pubads().setTargeting(key, validValues);
                } else if (value) {
                    window.googletag.pubads().setTargeting(key, value);
                }
            });

            // Log for verification
            console.log("Ad Signals Injected:", signals);
        });

    } catch (e) {
        console.warn("Signal collection failed:", e);
    }
};
