import siteMetadata from '@/src/utils/siteMetaData';

export const metadata = {
    title: 'About Us',
    description: 'Learn more about Beyond IT - Your source for cutting-edge tech insights, programming tutorials, and productivity hacks.',
};

export default function AboutPage() {
    return (
        <div className="min-h-screen py-16 px-4 sm:px-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6">
                        <span className="gradient-text">About</span>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>Beyond IT</span>
                    </h1>
                    <p className="text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
                        Empowering developers and tech enthusiasts with knowledge that matters
                    </p>
                </div>

                {/* Mission Section */}
                <section className="glass-strong rounded-3xl p-8 sm:p-12 mb-8">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
                        Our Mission
                    </h2>
                    <p className="text-base sm:text-lg leading-relaxed mb-4" style={{ color: 'var(--text-secondary)' }}>
                        Beyond IT is dedicated to providing high-quality, actionable content for developers, tech professionals,
                        and anyone passionate about technology. We believe in making complex technical concepts accessible and
                        practical for everyone.
                    </p>
                    <p className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                        Our goal is to help you stay ahead in the ever-evolving tech landscape with in-depth tutorials,
                        industry insights, and productivity strategies that actually work.
                    </p>
                </section>

                {/* What We Cover */}
                <section className="glass-strong rounded-3xl p-8 sm:p-12 mb-8">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
                        What We Cover
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[
                            { icon: '💻', title: 'Programming', desc: 'Deep dives into languages, frameworks, and best practices' },
                            { icon: '🚀', title: 'Technology', desc: 'Latest trends, tools, and innovations in tech' },
                            { icon: '⚡', title: 'Productivity', desc: 'Proven strategies to amplify your efficiency' },
                            { icon: '🎯', title: 'Career Growth', desc: 'Guidance for advancing your tech career' }
                        ].map((item, index) => (
                            <div key={index} className="glass rounded-2xl p-6 hover-lift">
                                <div className="text-3xl mb-3">{item.icon}</div>
                                <h3 className="text-lg font-semibold mb-2" style={{ color: 'var(--text-primary)' }}>
                                    {item.title}
                                </h3>
                                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                    {item.desc}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Values */}
                <section className="glass-strong rounded-3xl p-8 sm:p-12 mb-8">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
                        Our Values
                    </h2>
                    <div className="space-y-4">
                        {[
                            { title: 'Quality First', desc: 'Every article is thoroughly researched and tested' },
                            { title: 'Practical Focus', desc: 'Real-world solutions you can implement today' },
                            { title: 'Community Driven', desc: 'Learning together, growing together' },
                            { title: 'Always Learning', desc: 'Staying curious and sharing discoveries' }
                        ].map((value, index) => (
                            <div key={index} className="flex gap-4">
                                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0" style={{
                                    background: 'var(--gradient-primary)'
                                }}>
                                    <span className="text-white font-bold">{index + 1}</span>
                                </div>
                                <div>
                                    <h3 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
                                        {value.title}
                                    </h3>
                                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                        {value.desc}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Contact CTA */}
                <section className="text-center glass-strong rounded-3xl p-8 sm:p-12">
                    <h2 className="text-2xl sm:text-3xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                        Get in Touch
                    </h2>
                    <p className="text-base sm:text-lg mb-6" style={{ color: 'var(--text-secondary)' }}>
                        Have questions or suggestions? We'd love to hear from you.
                    </p>
                    <a href="/contactus">
                        <button className="px-8 py-4 text-white font-semibold rounded-2xl hover-lift" style={{
                            background: 'var(--gradient-primary)'
                        }}>
                            Contact Us
                        </button>
                    </a>
                </section>
            </div>
        </div>
    );
}
