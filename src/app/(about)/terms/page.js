import React from "react";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";

export const metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions governing use of beyondit.blog.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
  return (
    <main id="main-content" className="w-full max-w-4xl mx-auto px-4 md:px-12 py-12 text-dark dark:text-light space-y-8">
      <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-8 font-mr">
        Terms &amp; Conditions
      </h1>

      <section>
        <h2 className="text-2xl font-semibold mb-2">Last Updated</h2>
        <p className="text-base text-muted-foreground">December 24, 2026</p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">1. Introduction</h2>
        <p className="leading-relaxed">
          Welcome to BeyondIT (&ldquo;Company&rdquo;, &ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;). These Terms &amp; Conditions govern your access to and use of{" "}
          <Link href="/" className="text-cobalt-text dark:text-cobalt-text hover:underline">
            beyondit.blog
          </Link>{" "}
          (&ldquo;Service&rdquo;). By accessing the Service, you agree to these Terms and our{" "}
          <Link href="/privacy-policy" className="text-cobalt-text dark:text-cobalt-text hover:underline">
            Privacy Policy
          </Link>.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">2. Content Ownership &amp; Acceptable Use</h2>
        <p className="leading-relaxed">
          All editorial content, code examples, and branding on BeyondIT are owned by BeyondIT or licensed appropriately. You may not scrape, republish articles verbatim, attempt unauthorized access, or disrupt our infrastructure.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">3. Advertising &amp; Analytics</h2>
        <p className="leading-relaxed">
          We display advertisements through Google Ad Manager / Google Ad Exchange (AdX) and measure aggregate performance using Google Analytics (GA4). For cookie preferences and opt-out links, see our{" "}
          <Link href="/privacy-policy" className="text-cobalt-text dark:text-cobalt-text hover:underline">
            Privacy Policy
          </Link>{" "}
          or{" "}
          <a
            href="https://adssettings.google.com"
            className="text-cobalt-text dark:text-cobalt-text hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Google Ad Settings
          </a>.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">4. External Links &amp; Disclaimer</h2>
        <p className="leading-relaxed">
          The Service may link to third-party sites and affiliate tools. We are not responsible for external content or policies. THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT WARRANTIES OF ANY KIND TO THE MAXIMUM EXTENT PERMITTED BY LAW.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">5. Governing Law</h2>
        <p className="leading-relaxed">
          These Terms are governed by the laws of India, without regard to conflict-of-law principles.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">6. Contact &amp; Support</h2>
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
        </ul>
      </section>
    </main>
  );
}
