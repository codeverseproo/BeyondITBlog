"use client";
import { useScrollAnimation } from '../Hooks/useScrollAnimation';

export default function PremiumHero() {
    const { ref, isVisible } = useScrollAnimation({ once: true, threshold: 0.1 });

    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden" style={{
            backgroundColor: 'var(--bg-primary)'
        }}>
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 animated-gradient opacity-10"></div>

            {/* Glassmorphism Overlay */}
            <div className="absolute inset-0 glass"></div>

            {/* Floating Orbs */}
            <div className="absolute top-20 left-10 w-72 h-72 rounded-full blur-3xl animate-pulse" style={{
                background: 'var(--gradient-primary)',
                opacity: 0.2
            }}></div>
            <div className="absolute bottom-20 right-10 w-96 h-96 rounded-full blur-3xl" style={{
                background: 'var(--gradient-tech)',
                opacity: 0.15,
                animation: 'pulse 3s ease-in-out infinite 1s'
            }}></div>

            {/* Content */}
            <div
                ref={ref}
                className={`relative z-10 max-w-6xl mx-auto px-6 text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                    }`}
            >
                {/* Badge */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full mb-8 hover-lift glass-strong">
                    <span className="w-2 h-2 rounded-full animate-pulse" style={{
                        backgroundColor: 'var(--status-success)'
                    }}></span>
                    <span className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Welcome to Beyond IT
                    </span>
                </div>

                {/* Main Heading */}
                <h1 className="text-6xl md:text-7xl lg:text-8xl font-extrabold mb-6 leading-tight">
                    <span className="gradient-text">
                        Tech Insights
                    </span>
                    <br />
                    <span style={{ color: 'var(--text-primary)' }}>
                        Beyond Limits
                    </span>
                </h1>

                {/* Subheading */}
                <p className="text-xl md:text-2xl max-w-3xl mx-auto mb-12 leading-relaxed" style={{
                    color: 'var(--text-secondary)'
                }}>
                    Explore cutting-edge technology, programming tutorials, and productivity hacks
                    that push boundaries and inspire innovation.
                </p>

                {/* CTA Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                    <button className="group relative px-8 py-4 text-white font-semibold rounded-2xl overflow-hidden hover-lift" style={{
                        background: 'var(--gradient-primary)'
                    }}>
                        <span className="relative z-10">Explore Articles</span>
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{
                            background: 'var(--gradient-tech)'
                        }}></div>
                    </button>

                    <button className="px-8 py-4 rounded-2xl font-semibold hover-scale glass-strong" style={{
                        color: 'var(--text-primary)'
                    }}>
                        Subscribe Now
                    </button>
                </div>

                {/* Stats */}
                <div className="mt-20 grid grid-cols-3 gap-8 max-w-2xl mx-auto">
                    {[
                        { label: 'Articles', value: '100+' },
                        { label: 'Readers', value: '50K+' },
                        { label: 'Topics', value: '20+' }
                    ].map((stat, index) => (
                        <div
                            key={index}
                            className="glass rounded-2xl p-6 hover-lift"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="text-3xl font-bold gradient-text mb-2">{stat.value}</div>
                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-10 left-1/2 transform -translate-x-1/2 animate-bounce">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{
                    color: 'var(--text-secondary)'
                }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                </svg>
            </div>
        </section>
    );
}
