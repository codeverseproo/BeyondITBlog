"use client";
import { useState } from 'react';
import siteMetadata from '@/src/utils/siteMetaData';

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: ''
    });
    const [status, setStatus] = useState('idle'); // 'idle', 'loading', 'success', 'error'

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');

        // Simulate form submission (replace with actual API call)
        setTimeout(() => {
            setStatus('success');
            setFormData({ name: '', email: '', subject: '', message: '' });

            setTimeout(() => setStatus('idle'), 5000);
        }, 1000);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="min-h-screen py-16 px-4 sm:px-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="text-center mb-16">
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6">
                        <span className="gradient-text">Get in</span>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>Touch</span>
                    </h1>
                    <p className="text-lg sm:text-xl max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
                        Have a question or feedback? We'd love to hear from you.
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Contact Form */}
                    <div className="glass-strong rounded-3xl p-8 sm:p-10">
                        <h2 className="text-2xl font-bold mb-6" style={{ color: 'var(--text-primary)' }}>
                            Send us a Message
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                                    Name *
                                </label>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 glass rounded-xl focus:outline-none transition-all"
                                    style={{
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border-secondary)'
                                    }}
                                    placeholder="Your name"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                                    Email *
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 glass rounded-xl focus:outline-none transition-all"
                                    style={{
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border-secondary)'
                                    }}
                                    placeholder="your@email.com"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                                    Subject *
                                </label>
                                <input
                                    type="text"
                                    name="subject"
                                    value={formData.subject}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 glass rounded-xl focus:outline-none transition-all"
                                    style={{
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border-secondary)'
                                    }}
                                    placeholder="What's this about?"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-secondary)' }}>
                                    Message *
                                </label>
                                <textarea
                                    name="message"
                                    value={formData.message}
                                    onChange={handleChange}
                                    required
                                    rows={6}
                                    className="w-full px-4 py-3 glass rounded-xl focus:outline-none transition-all resize-none"
                                    style={{
                                        color: 'var(--text-primary)',
                                        border: '1px solid var(--border-secondary)'
                                    }}
                                    placeholder="Your message..."
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="w-full px-6 py-4 text-white font-semibold rounded-2xl hover-lift disabled:opacity-50"
                                style={{ background: 'var(--gradient-primary)' }}
                            >
                                {status === 'loading' ? 'Sending...' : 'Send Message'}
                            </button>

                            {status === 'success' && (
                                <p className="text-green-500 text-sm text-center">
                                    ✅ Message sent successfully! We'll get back to you soon.
                                </p>
                            )}
                        </form>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-6">
                        <div className="glass-strong rounded-3xl p-8">
                            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                                Contact Information
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{
                                        background: 'var(--gradient-primary)'
                                    }}>
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Email</h4>
                                        <a href={`mailto:${siteMetadata.email}`} className="text-sm hover:underline" style={{ color: 'var(--text-secondary)' }}>
                                            {siteMetadata.email}
                                        </a>
                                    </div>
                                </div>

                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0" style={{
                                        background: 'var(--gradient-tech)'
                                    }}>
                                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                        </svg>
                                    </div>
                                    <div>
                                        <h4 className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>Website</h4>
                                        <a href={siteMetadata.siteUrl} className="text-sm hover:underline" style={{ color: 'var(--text-secondary)' }}>
                                            {siteMetadata.siteUrl}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="glass-strong rounded-3xl p-8">
                            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                                Follow Us
                            </h3>
                            <div className="flex gap-4">
                                {[
                                    { name: 'Twitter', url: siteMetadata.twitter },
                                    { name: 'LinkedIn', url: siteMetadata.linkedin },
                                    { name: 'GitHub', url: siteMetadata.github }
                                ].map((social) => (
                                    <a
                                        key={social.name}
                                        href={social.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="px-4 py-2 glass rounded-lg hover-scale text-sm font-medium"
                                        style={{ color: 'var(--text-primary)' }}
                                    >
                                        {social.name}
                                    </a>
                                ))}
                            </div>
                        </div>

                        <div className="glass-strong rounded-3xl p-8">
                            <h3 className="text-xl font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
                                Response Time
                            </h3>
                            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                                We typically respond within 24-48 hours during business days. For urgent matters,
                                please reach out via email directly.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
