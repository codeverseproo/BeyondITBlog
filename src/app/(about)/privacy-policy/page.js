import React from "react";

export const metadata = {
  title: "Privacy Policy",
  description: "Understand how beyondit.blog collects, uses, and protects your personal information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="w-full px-4 md:px-12 lg:px-20 py-10 text-dark dark:text-light space-y-8">
      <h1 className="text-3xl md:text-5xl font-bold text-center mb-8">
        Privacy Policy
      </h1>

      <section>
        <p>
          This Privacy Policy outlines how beyondit.blog collects, uses, and safeguards your information when you use our website.
        </p>
        <p>
          By accessing beyondit.blog, you agree to the collection and use of information in accordance with this policy.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Information We Collect</h2>
        <p>We may collect the following types of data:</p>
        <ul className="list-disc ml-6">
          <li>Personal identification information (Name, email address, etc.)</li>
          <li>Usage data (browser type, pages visited, time spent, etc.)</li>
          <li>Cookies and tracking data</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">How We Use Your Information</h2>
        <p>We use the collected data for various purposes:</p>
        <ul className="list-disc ml-6">
          <li>To provide and maintain our service</li>
          <li>To notify you about changes to our service</li>
          <li>To monitor usage of the service</li>
          <li>To detect, prevent, and address technical issues</li>
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Cookies</h2>
        <p>
          We use cookies to enhance your experience on our site. You can choose to disable cookies through your browser settings.
        </p>
        <p>
          Please note that disabling cookies may affect some functionalities of the website.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Third-Party Services</h2>
        <p>
          We may employ third-party companies and individuals to facilitate our service, perform service-related tasks, or assist us in analyzing how our service is used.
        </p>
        <p>
          These third parties have access to your personal data only to perform these tasks on our behalf and are obligated not to disclose or use it for any other purpose.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Data Security</h2>
        <p>
          We take appropriate measures to protect your data. However, no method of transmission over the internet or method of electronic storage is 100% secure.
        </p>
        <p>
          While we strive to use commercially acceptable means to protect your data, we cannot guarantee its absolute security.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Links to Other Websites</h2>
        <p>
          Our service may contain links to other sites not operated by us. We strongly advise you to review the Privacy Policy of every site you visit.
        </p>
        <p>
          We have no control over and assume no responsibility for the content, privacy policies, or practices of any third-party sites or services.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Children’s Privacy</h2>
        <p>
          Our website does not address anyone under the age of 13. We do not knowingly collect personal identifiable information from anyone under the age of 13.
        </p>
        <p>
          If you are a parent or guardian and you are aware that your child has provided us with personal data, please contact us.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Changes to This Privacy Policy</h2>
        <p>
          We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page.
        </p>
        <p>
          Changes are effective when posted on this page.
        </p>
      </section>

      <section>
        <h2 className="text-2xl font-semibold mt-10 mb-4">Contact Us</h2>
        <p>
          If you have any questions about this Privacy Policy, please contact us at: <strong>admin@beyondit.blog</strong>
        </p>
      </section>
    </div>
  );
}

