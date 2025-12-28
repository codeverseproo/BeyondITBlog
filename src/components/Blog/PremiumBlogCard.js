"use client";
import Image from 'next/image';
import Link from 'next/link';
import { useScrollAnimation } from '../Hooks/useScrollAnimation';

export default function PremiumBlogCard({ blog, index = 0 }) {
    const { ref, isVisible } = useScrollAnimation({ once: true, threshold: 0.1 });

    return (
        <Link href={blog.url || `/blogs/${blog.slug}`}>
            <article
                ref={ref}
                className={`group glass-strong rounded-3xl overflow-hidden hover-lift cursor-pointer transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                    }`}
                style={{ transitionDelay: `${index * 100}ms` }}
            >
                {/* Image Container */}
                <div className="relative h-64 overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
                    {blog.image?.src || blog.image ? (
                        <Image
                            src={blog.image?.src || blog.image}
                            alt={blog.title}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                    ) : (
                        <div className="w-full h-full animated-gradient"></div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                    {/* Category Badge */}
                    {blog.tags && blog.tags[0] && (
                        <div className="absolute top-4 left-4 px-3 py-1 glass rounded-full text-xs font-semibold text-white">
                            {blog.tags[0]}
                        </div>
                    )}

                    {/* Reading Time */}
                    <div className="absolute top-4 right-4 px-3 py-1 glass rounded-full text-xs font-medium text-white flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {blog.readingTime?.text || '5 min read'}
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    {/* Title */}
                    <h3 className="text-2xl font-bold mb-3 line-clamp-2 group-hover:gradient-text transition-all duration-300" style={{
                        color: 'var(--text-primary)'
                    }}>
                        {blog.title}
                    </h3>

                    {/* Description */}
                    <p className="line-clamp-3 mb-4 leading-relaxed" style={{
                        color: 'var(--text-secondary)'
                    }}>
                        {blog.description || blog.excerpt}
                    </p>

                    {/* Meta Info */}
                    <div className="flex items-center justify-between pt-4" style={{
                        borderTop: '1px solid var(--border-secondary)'
                    }}>
                        <div className="flex items-center gap-3">
                            {/* Author Avatar */}
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-semibold" style={{
                                background: 'var(--gradient-primary)'
                            }}>
                                {blog.author?.charAt(0) || 'B'}
                            </div>

                            <div>
                                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                                    {blog.author || 'Beyond IT'}
                                </p>
                                <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                                    {new Date(blog.publishedAt || blog.date).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}
                                </p>
                            </div>
                        </div>

                        {/* Arrow Icon */}
                        <div className="w-10 h-10 rounded-full glass flex items-center justify-center transition-all duration-300" style={{
                            color: 'var(--text-secondary)'
                        }}>
                            <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                        </div>
                    </div>
                </div>
            </article>
        </Link>
    );
}
