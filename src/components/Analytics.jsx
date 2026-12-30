"use client";

import Script from "next/script";

// GA4 loads on page load (no first-interaction / 8s gating) so that
// bounces are counted. Previously this component waited for
// useInteraction() (first scroll/mouse/keyboard +800ms, or an 8s
// fallback) and returned null until then, so bounced visits never
// sent a pageview. The measurement ID below is the site's existing
// GA4 property (G-9BPTLL3W8K) — no new ID invented.
// NOTE: Google Search Console verification is NOT added here. It needs
// the verification value from the user's own Search Console account.
const GA_MEASUREMENT_ID = "G-9BPTLL3W8K";

const Analytics = () => {
    return (
        <>
            <Script
                strategy="afterInteractive"
                src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
            />
            <Script
                id="gtag-init"
                strategy="afterInteractive"
                dangerouslySetInnerHTML={{
                    __html: `
                        window.dataLayer = window.dataLayer || [];
                        function gtag(){window.dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', '${GA_MEASUREMENT_ID}');
                    `,
                }}
            />
        </>
    );
};

export default Analytics;
