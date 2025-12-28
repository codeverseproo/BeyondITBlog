export const metadata = {
    title: 'Terms & Conditions',
    description: 'Terms and Conditions for Beyond IT Blog - Rules and regulations for using our website.',
};

export default function TermsPage() {
    const lastUpdated = 'December 28, 2025';

    return (
        <div className="min-h-screen py-16 px-4 sm:px-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
                        <span className="gradient-text">Terms &</span>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>Conditions</span>
                    </h1>
                    <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                        Last Updated: {lastUpdated}
                    </p>
                </div>

                {/* Content */}
                <div className="glass-strong rounded-3xl p-8 sm:p-12 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            1. Acceptance of Terms
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            By accessing and using Beyond IT, you accept and agree to be bound by the terms and provision of this
                            agreement. If you do not agree to abide by the above, please do not use this service.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            2. Use License
                        </h2>
                        <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                            Permission is granted to temporarily download one copy of the materials (information or software) on
                            Beyond IT for personal, non-commercial transitory viewing only. This is the grant of a license, not a
                            transfer of title, and under this license you may not:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: 'var(--text-secondary)' }}>
                            <li>Modify or copy the materials</li>
                            <li>Use the materials for any commercial purpose or public display</li>
                            <li>Attempt to decompile or reverse engineer any software contained on the website</li>
                            <li>Remove any copyright or other proprietary notations from the materials</li>
                            <li>Transfer the materials to another person or "mirror" the materials on any other server</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            3. User Content
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            Users may post comments, feedback, and other content. You retain all rights to your content, but you
                            grant Beyond IT a non-exclusive, royalty-free, perpetual, and worldwide license to use, modify, and
                            display such content. You are responsible for the content you post and must ensure it does not violate
                            any laws or third-party rights.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            4. Prohibited Uses
                        </h2>
                        <p className="text-base leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                            You may not use this website:
                        </p>
                        <ul className="list-disc list-inside space-y-2 ml-4" style={{ color: 'var(--text-secondary)' }}>
                            <li>In any way that violates any applicable law or regulation</li>
                            <li>To transmit any harmful code, viruses, or malware</li>
                            <li>To harass, abuse, or harm another person</li>
                            <li>To impersonate or attempt to impersonate Beyond IT or another user</li>
                            <li>To engage in any automated use of the system</li>
                            <li>To interfere with or circumvent the security features of the website</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            5. Intellectual Property
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            The content, organization, graphics, design, and other matters related to Beyond IT are protected under
                            applicable copyrights and other proprietary laws. Copying, redistribution, use, or publication of any
                            such matters or any part of the website is prohibited without our express written permission.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            6. Disclaimer
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            The materials on Beyond IT are provided on an 'as is' basis. Beyond IT makes no warranties, expressed
                            or implied, and hereby disclaims and negates all other warranties including, without limitation, implied
                            warranties or conditions of merchantability, fitness for a particular purpose, or non-infringement of
                            intellectual property or other violation of rights.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            7. Limitations
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            In no event shall Beyond IT or its suppliers be liable for any damages (including, without limitation,
                            damages for loss of data or profit, or due to business interruption) arising out of the use or inability
                            to use the materials on Beyond IT, even if Beyond IT or an authorized representative has been notified
                            orally or in writing of the possibility of such damage.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            8. Revisions and Errata
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            The materials appearing on Beyond IT could include technical, typographical, or photographic errors.
                            Beyond IT does not warrant that any of the materials on its website are accurate, complete, or current.
                            Beyond IT may make changes to the materials contained on its website at any time without notice.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            9. Governing Law
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            These terms and conditions are governed by and construed in accordance with applicable laws, and you
                            irrevocably submit to the exclusive jurisdiction of the courts in that location.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            10. Changes to Terms
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            We reserve the right to modify these terms at any time. We will notify users of any material changes by
                            posting the new Terms & Conditions on this page and updating the "Last Updated" date. Your continued use
                            of the website after any changes constitutes acceptance of the new terms.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            11. Contact Information
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            If you have any questions about these Terms & Conditions, please contact us at{' '}
                            <a href="/contactus" className="text-blue-500 hover:underline">our contact page</a>.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
