export const metadata = {
    title: 'Disclaimer',
    description: 'Disclaimer for Beyond IT Blog - Important information about our content and services.',
};

export default function DisclaimerPage() {
    const lastUpdated = 'December 28, 2025';

    return (
        <div className="min-h-screen py-16 px-4 sm:px-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1 className="text-4xl sm:text-5xl font-extrabold mb-4">
                        <span className="gradient-text">Disclaimer</span>
                    </h1>
                    <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
                        Last Updated: {lastUpdated}
                    </p>
                </div>

                {/* Content */}
                <div className="glass-strong rounded-3xl p-8 sm:p-12 space-y-8">
                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            1. General Information
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            The information provided on Beyond IT is for general informational and educational purposes only.
                            All content is provided in good faith, however, we make no representation or warranty of any kind,
                            express or implied, regarding the accuracy, adequacy, validity, reliability, availability, or
                            completeness of any information on the website.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            2. Professional Advice
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            The content on this blog is not intended to be a substitute for professional advice. Always seek
                            the advice of qualified professionals with any questions you may have regarding technical implementations,
                            business decisions, or any other professional matters. Never disregard professional advice or delay in
                            seeking it because of something you have read on this blog.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            3. No Warranties
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            Under no circumstance shall we have any liability to you for any loss or damage of any kind incurred
                            as a result of the use of the site or reliance on any information provided on the site. Your use of
                            the site and your reliance on any information on the site is solely at your own risk.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            4. External Links
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            This website may contain links to external websites that are not provided or maintained by or in any
                            way affiliated with Beyond IT. We do not guarantee the accuracy, relevance, timeliness, or completeness
                            of any information on these external websites. The inclusion of any links does not necessarily imply a
                            recommendation or endorse the views expressed within them.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            5. Affiliate Links
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            Beyond IT may contain affiliate links. This means that we may earn a commission if you click on a link
                            and make a purchase. However, this does not influence our editorial content or recommendations. We only
                            recommend products and services that we genuinely believe will add value to our readers.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            6. Technical Information
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            All code snippets, tutorials, and technical guides are provided "as is" without warranty of any kind.
                            We are not responsible for any damage or data loss that may occur from implementing code or following
                            tutorials from this site. Always test code in a safe environment before deploying to production.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            7. Errors and Omissions
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            While we strive to provide accurate and up-to-date information, we make no claims, promises, or
                            guarantees about the accuracy, completeness, or adequacy of the contents of this website. We expressly
                            disclaim liability for errors and omissions in the contents of this website.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            8. Changes to Content
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            We reserve the right to modify, update, or remove any content on this website at any time without prior
                            notice. Technology evolves rapidly, and information that was accurate at the time of publication may
                            become outdated.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-2xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                            9. Contact Us
                        </h2>
                        <p className="text-base leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                            If you have any questions about this Disclaimer, please contact us at{' '}
                            <a href="/contactus" className="text-blue-500 hover:underline">our contact page</a>.
                        </p>
                    </section>
                </div>
            </div>
        </div>
    );
}
