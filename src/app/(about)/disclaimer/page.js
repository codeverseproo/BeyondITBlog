import React from "react";
import Link from "next/link";
import siteMetadata from "@/src/utils/siteMetaData";

export const metadata = {
  title: "Disclaimer",
  description: "Legal disclaimer for using beyondit.blog.",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  return (
    <main id="main-content" className="w-full max-w-4xl mx-auto px-4 md:px-12 py-12 text-dark dark:text-light space-y-8">
      <h1 className="text-4xl md:text-5xl font-extrabold text-center mb-8 font-mr">
        Disclaimer
      </h1>

      <section>
        <h2 className="text-2xl font-semibold mb-2">Last Updated</h2>
        <p className="text-base text-muted-foreground">December 24, 2026</p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">1. No Professional Advice</h2>
        <p className="leading-relaxed">
          The content on beyondit.blog (&ldquo;Service&rdquo;) is for informational and educational purposes only. It does not constitute legal, financial, tax, or professional engineering advice.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">2. No Warranty &amp; Limitation of Liability</h2>
        <p className="leading-relaxed">
          The Service is provided &ldquo;AS IS&rdquo; and &ldquo;AS AVAILABLE.&rdquo; BeyondIT makes no representations or warranties regarding accuracy, completeness, or availability, and shall not be liable for any direct, indirect, incidental, or consequential damages arising from use of the Service.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">3. Affiliate &amp; Sponsorship Disclosure</h2>
        <p className="leading-relaxed">
          Some pages (such as our Tools page) may contain affiliate links. If you purchase through them, BeyondIT may earn a commission at no additional cost to you. Sponsored content is clearly labeled.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">4. Contact</h2>
        <p className="leading-relaxed">
          Questions? Review our{" "}
          <Link href="/terms" className="text-primary dark:text-accentDark hover:underline">
            Terms &amp; Conditions
          </Link>{" "}
          or email{" "}
          <a href={`mailto:${siteMetadata.email}`} className="text-primary dark:text-accentDark hover:underline">
            {siteMetadata.email}
          </a>.
        </p>
      </section>
    </main>
  );
}
