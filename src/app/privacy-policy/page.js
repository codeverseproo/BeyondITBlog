export const metadata = {
    title: 'Privacy Policy',
    description: 'Privacy Policy for Beyond IT Blog - How we collect, use, and protect your information.',
};

export default function PrivacyPolicyPage() {
    const lastUpdated = 'December 28, 2025';

    return (
        <div className="min-h-screen py-16 px-4 sm:px-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
                        <span className="gradient-text">Privacy</span>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>Policy</span>
                    </h1>
                    <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                        Last Updated: {lastUpdated}
                    </p>
                </div>

                {/* Content */}
                <div className="glass-strong rounded-3xl p-8 sm:p-12 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            1. Information We Collect
                        </h2>
                        <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                            We collect information that you provide directly to us, including:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: 'var(--text-secondary)' }}>
                            <li>Email address when you subscribe to our newsletter</li>
                            <li>Name and contact information when you fill out our contact form</li>
                            <li>Comments and feedback you provide</li>
                            <li>Usage data and analytics through cookies and similar technologies</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            2. How We Use Your Information
                        </h2>
                        <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                            We use the information we collect to:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: 'var(--text-secondary)' }}>
                            <li>Send you newsletters and updates about our content</li>
                            <li>Respond to your inquiries and provide customer support</li>
                            <li>Improve our website and user experience</li>
                            <li>Analyze usage patterns and trends</li>
                            <li>Comply with legal obligations</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            3. Cookies and Tracking
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            We use cookies and similar tracking technologies to track activity on our website and hold certain information.
                            You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent. However,
                            if you do not accept cookies, you may not be able to use some portions of our website.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            4. Third-Party Services
                        </h2>
                        <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                            We may use third-party services that collect, monitor, and analyze data, including:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: 'var(--text-secondary)' }}>
                            <li>Google Analytics for website analytics</li>
                            <li>Google AdSense for advertising</li>
                            <li>Supabase for data storage</li>
                            <li>Vercel for hosting and analytics</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            5. Data Security
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            We implement appropriate technical and organizational security measures to protect your personal information.
                            However, no method of transmission over the Internet or electronic storage is 100% secure, and we cannot
                            guarantee absolute security.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            6. Your Rights
                        </h2>
                        <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                            You have the right to:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: 'var(--text-secondary)' }}>
                            <li>Access and receive a copy of your personal data</li>
                            <li>Rectify inaccurate personal data</li>
                            <li>Request deletion of your personal data</li>
                            <li>Object to processing of your personal data</li>
                            <li>Unsubscribe from our newsletter at any time</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            7. Children's Privacy
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            Our website is not intended for children under 13 years of age. We do not knowingly collect personal
                            information from children under 13.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            8. Changes to This Policy
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new
                            Privacy Policy on this page and updating the "Last Updated" date.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            9. Contact Us
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            If you have any questions about this Privacy Policy, please contact us at{' '}
                            <a href="/contactus" className="text-blue-500 hover:underline">our contact page</a>.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
