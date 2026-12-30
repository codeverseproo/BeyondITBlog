import React from "react";

export const metadata = {
  title: "Disclaimer",
  description: "Legal disclaimer for using beyondit.blog.",
  alternates: {
    canonical: "/disclaimer",
  },
};

export default function DisclaimerPage() {
  return (
    <div className="w-full px-4 md:px-12 lg:px-20 py-10 text-dark dark:text-light space-y-8">
      <h1 className="text-4xl md:text-6xl font-extrabold text-center mb-10">
        Disclaimer
      </h1>

      <section>
        <h2 className="text-2xl font-semibold mb-2">Last Updated</h2>
        <p className="text-lg">August 12, 2025</p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">1. No Professional Advice</h2>
        <p className="leading-relaxed">
          The content on beyondit.blog (“Service”) is for informational
          purposes only. It does not constitute professional advice. You should
          not rely on the information as a substitute for professional advice
          from a qualified person.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">2. No Warranty</h2>
        <p className="leading-relaxed">
          The Service is provided “AS IS” and “AS AVAILABLE.” Beyondit makes no
          representations or warranties of any kind, express or implied,
          regarding the accuracy, completeness, reliability, or availability
          of the Service.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">3. Limitation of Liability</h2>
        <p className="leading-relaxed">
          To the maximum extent permitted by law, Beyondit and its affiliates,
          partners, and contributors will not be liable for any damages
          arising out of or in connection with your use of the Service,
          including direct, indirect, incidental, punitive, and consequential
          damages.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">4. External Links</h2>
        <p className="leading-relaxed">
          The Service may contain links to third-party websites. Beyondit is
          not responsible for the content, policies, or practices of those
          websites. Links do not imply endorsement. Review the terms and
          privacy policies of any third-party sites you visit.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">5. Affiliate Disclosure</h2>
        <p className="leading-relaxed">
          Some content may contain affiliate links. If you click an affiliate
          link and make a purchase, Beyondit may earn a commission at no
          additional cost to you. We only recommend products or services we
          believe will add value to our readers.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">6. Earnings Disclaimer</h2>
        <p className="leading-relaxed">
          Any earnings or income statements are estimates only and do not
          represent guarantees. Your results may vary based on effort,
          experience, education, and other factors.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-8 mb-2">7. Contact & Further Information</h2>
        <p className="leading-relaxed">
          For questions regarding this disclaimer, please review our{" "}
          <a
            href="https://beyondit.blog/terms"
            className="text-blue-600 hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms & Conditions
          </a>{" "}
          or contact us at{" "}
          <a
            href="mailto:admin@beyondit.blog"
            className="text-blue-600 hover:underline"
          >
            admin@beyondit.blog
          </a>
          .
        </p>
      </section>
    </div>
  );
}
