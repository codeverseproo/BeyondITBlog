// src/pages/disclaimer.js
import React from "react";

export const metadata = {
  title: "Disclaimer",
  description: "Legal disclaimer for content and liability on beyondit.blog.",
};

export default function DisclaimerPage() {
  return (
    <div className="w-full px-4 md:px-12 lg:px-20 py-10 text-dark dark:text-light space-y-8">
      <h1 className="text-3xl md:text-5xl font-bold text-center mb-8">
        Disclaimer
      </h1>

      <section>
        <p>
          The information provided on beyondit.blog (“the Site”) is for general informational and educational purposes only. All content—including text, graphics, images, and code examples—is provided “as is” without warranty of any kind, express or implied.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">No Professional Advice</h2>
        <p>
          The Site does not offer professional advice in areas such as legal, financial, medical, or other specialized fields. Always seek the advice of a qualified professional with any questions you may have regarding those subjects.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Accuracy of Information</h2>
        <p>
          We strive to keep the content accurate and up to date, but we make no guarantees about the completeness, reliability, or timeliness of the information. You acknowledge that any reliance on the material is at your own risk.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">External Links</h2>
        <p>
          The Site may contain links to external websites that are not controlled by beyondit.blog. We are not responsible for the content or practices of those third-party sites and provide links for your convenience only.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Affiliate Disclosure</h2>
        <p>
          Some posts on the Site may contain affiliate links. This means we may earn a commission if you click through and make a purchase, at no additional cost to you. We only recommend products and services we believe will add value to our readers.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by law, beyondit.blog and its authors shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or revenues, whether incurred directly or indirectly, arising from your use of the Site.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Changes to This Disclaimer</h2>
        <p>
          We may update this Disclaimer from time to time. The revised version will be effective upon posting on this page.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Contact Us</h2>
        <p>
          If you have any questions about this Disclaimer, please contact us at: <strong>admin@beyondit.blog</strong>
        </p>
      </section>
    </div>
  );
}
