import React from "react";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";

export const metadata = {
  title: "Privacy Policy",
  description: "Review how beyondit.blog collects, uses, and protects your data, including advertising and consent choices.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

export default function PrivacyPolicyPage() {
  return (
    <main id="main-content" className="w-full max-w-4xl mx-auto px-4 md:px-12 py-12 text-dark dark:text-light space-y-8">
      <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-8 font-mr">
        Privacy Policy
      </h1>

      <section>
        <h2 className="text-2xl font-semibold mb-2">Last Updated</h2>
        <p className="text-base text-muted-foreground">December 24, 2026</p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">1. Introduction</h2>
        <p className="leading-relaxed">
          This Privacy Policy describes how BeyondIT (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;)
          collects, uses, and safeguards your personal information when you visit or use{" "}
          <Link href="/" className="text-cobalt-text dark:text-cobalt-text hover:underline">
            beyondit.blog
          </Link>{" "}
          (&ldquo;Service&rdquo;). By accessing or using our Service, you acknowledge the practices described herein.
          For full terms, please review our{" "}
          <Link href="/terms" className="text-cobalt-text dark:text-cobalt-text hover:underline">
            Terms &amp; Conditions
          </Link>.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">2. Information We Collect</h2>
        <ul className="list-disc ml-6 space-y-1.5">
          <li>
            <strong>Information You Provide:</strong> Name and email address when subscribing to our newsletter (powered by Beehiiv) or submitting our contact form.
          </li>
          <li>
            <strong>Usage Data:</strong> Browser type, device category, pages visited, referral URLs, and aggregate engagement metrics.
          </li>
          <li>
            <strong>Cookies &amp; Advertising Identifiers:</strong> First-party storage (theme preference, session reading progress, bookmarks) and third-party cookies used for analytics and advertising.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">3. How We Use Your Information</h2>
        <ul className="list-disc ml-6 space-y-1.5">
          <li>Provide, maintain, and improve editorial content and site performance.</li>
          <li>Deliver weekly newsletter emails you explicitly subscribe to.</li>
          <li>Measure traffic via Google Analytics (GA4) and serve advertisements via Google Ad Manager / Google Ad Exchange (AdX).</li>
          <li>Detect, prevent, and address invalid traffic, abuse, and security issues.</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">4. Google Advertising, Cookies &amp; Consent (GDPR / CCPA)</h2>
        <p className="leading-relaxed mb-3">
          We partner with Google Ad Manager / AdX and authorized ad demand partners to display advertisements. Third-party vendors, including Google, use cookies or device identifiers to serve ads based on prior visits and contextual signals.
        </p>
        <ul className="list-disc ml-6 space-y-1.5">
          <li>
            <strong>EEA / UK / Swiss Visitors (GDPR &amp; TCF v2.2):</strong> Personalized ads and non-essential storage are conditioned on your consent signals provided through our Consent Management Platform. You may update or withdraw consent at any time.
          </li>
          <li>
            <strong>US State Privacy Rights (CCPA / CPRA):</strong> Eligible residents may opt out of personalized advertising via{" "}
            <a
              href="https://adssettings.google.com"
              className="text-cobalt-text dark:text-cobalt-text hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Ad Settings
            </a>{" "}
            or{" "}
            <a
              href="https://optout.aboutads.info/"
              className="text-cobalt-text dark:text-cobalt-text hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              YourAdChoices
            </a>.
          </li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">5. Third-Party Services</h2>
        <p className="leading-relaxed">
          We rely on vetted third-party processors including Google Analytics, Google Ad Manager (AdX), Beehiiv (newsletter delivery), and Vercel (hosting and edge delivery). Each processor handles data under its respective privacy terms.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">6. Data Security &amp; Children&apos;s Privacy</h2>
        <p className="leading-relaxed">
          We enforce HTTPS transport encryption and strict security headers across all routes. Our Service is not directed to individuals under 13 (or 16 in applicable jurisdictions), and we do not knowingly collect data from minors.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">7. Contact Us</h2>
        <ul className="list-disc ml-6 space-y-1.5">
          <li>
            Email:{" "}
            <a href={`mailto:${siteMetadata.email}`} className="text-cobalt-text dark:text-cobalt-text hover:underline">
              {siteMetadata.email}
            </a>
          </li>
          <li>
            Contact Form:{" "}
            <Link href="/contactus" className="text-cobalt-text dark:text-cobalt-text hover:underline">
              beyondit.blog/contactus
            </Link>
          </li>
          <li>
            Mail:{" "}
            <address className="not-italic ml-4 mt-1">
              Hiteshsingh Solanki<br />
              Galwadiya WAS, Chandisar<br />
              Palanpur, Gujarat, India 385510
            </address>
          </li>
        </ul>
      </section>
    </main>
  );
}
