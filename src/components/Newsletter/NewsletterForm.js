```javascript
"use client";
import { useState } from 'react';

export default function NewsletterForm({
    className = '',
    variant = 'default', // 'default', 'hero', 'footer'
    source = 'website'
}) {
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState('idle'); // 'idle', 'loading', 'success', 'error', 'already-subscribed'
    const [message, setMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setStatus('loading');
        setMessage('');

        try {
            const response = await fetch('/api/newsletter/subscribe', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, source }),
            });

            const data = await response.json();

            if (response.ok) {
                if (data.alreadySubscribed) {
                    setStatus('already-subscribed');
                } else {
                    setStatus('success');
                }
                setMessage(data.message);
                setEmail('');

                // Reset after 5 seconds
                setTimeout(() => {
                    setStatus('idle');
                    setMessage('');
                }, 5000);
            } else {
                setStatus('error');
                setMessage(data.error || 'Something went wrong');
            }
        } catch (error) {
            setStatus('error');
            setMessage('Failed to subscribe. Please try again.');
        }
    };

    // Hero variant (large, centered)
    if (variant === 'hero') {
        return (
            <div className={`max - w - 4xl mx - auto ${ className } `}>
                <div className="glass-strong rounded-3xl p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-6 rounded-2xl flex items-center justify-center" style={{
                        background: 'var(--gradient-primary)'
                    }}>
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>

                    <h3 className="text-4xl font-bold mb-4">
                        <span className="gradient-text">Stay Updated</span>
                    </h3>
                    <p className="text-xl mb-8 max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
                        Get the latest tech insights and tutorials delivered straight to your inbox
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            disabled={status === 'loading'}
                            className="flex-1 px-6 py-4 glass-strong rounded-2xl focus:outline-none transition-all"
                            style={{
                                color: 'var(--text-primary)',
                                border: '1px solid var(--border-secondary)'
                            }}
                        />
                        <button
                            type="submit"
                            disabled={status === 'loading'}
                            className="px-8 py-4 text-white font-semibold rounded-2xl hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
                            style={{ background: 'var(--gradient-primary)' }}
                        >
                            {status === 'loading' ? 'Subscribing...' : 'Subscribe'}
                        </button>
                    </form>

                    {message && (
                        <p className={`text - sm mt - 4 ${ status === 'success' ? 'text-green-500' : 'text-red-500' } `}>
                            {message}
                        </p>
                    )}

                    {!message && (
                        <p className="text-sm mt-4" style={{ color: 'var(--text-tertiary)' }}>
                            No spam, unsubscribe anytime. We respect your privacy.
                        </p>
                    )}
                </div>
            </div>
        );
    }

    // Footer variant (compact, inline)
    if (variant === 'footer') {
        return (
            <div className={className}>
                <h4 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-primary)' }}>
                    Newsletter
                </h4>
                <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                    Get weekly tech insights
                </p>
                <form onSubmit={handleSubmit} className="flex gap-2">
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email"
                        required
                        disabled={status === 'loading'}
                        className="flex-1 px-4 py-2 glass rounded-lg text-sm focus:outline-none"
                        style={{
                            color: 'var(--text-primary)',
                            border: '1px solid var(--border-secondary)'
                        }}
                    />
                    <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="px-4 py-2 text-white text-sm font-medium rounded-lg hover-scale disabled:opacity-50"
                        style={{ background: 'var(--gradient-primary)' }}
                    >
                        {status === 'loading' ? '...' : 'Join'}
                    </button>
                </form>
                {message && (
                    <p className={`text - xs mt - 2 ${ status === 'success' ? 'text-green-500' : 'text-red-500' } `}>
                        {message}
                    </p>
                )}
            </div>
        );
    }

    // Default variant (medium, flexible)
    return (
        <div className={`glass - strong rounded - 2xl p - 6 ${ className } `}>
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{
                    background: 'var(--gradient-primary)'
                }}>
                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                </div>
                <div>
                    <h4 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Subscribe to Newsletter
                    </h4>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        Weekly tech insights
                    </p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="flex gap-2">
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    required
                    disabled={status === 'loading'}
                    className="flex-1 px-4 py-3 glass rounded-xl text-sm focus:outline-none"
                    style={{
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border-secondary)'
                    }}
                />
                <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="px-6 py-3 text-white text-sm font-semibold rounded-xl hover-lift disabled:opacity-50"
                    style={{ background: 'var(--gradient-primary)' }}
                >
                    {status === 'loading' ? 'Joining...' : 'Subscribe'}
                </button>
            </form>

            {message && (
                <p className={`text - xs mt - 3 ${ status === 'success' ? 'text-green-500' : 'text-red-500' } `}>
                    {message}
                </p>
            )}
        </div>
    );
}
