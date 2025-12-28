import { blogs } from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";
import PremiumHero from "../components/Home/PremiumHero";
import PremiumBlogCard from "../components/Blog/PremiumBlogCard";
import NewsletterForm from "../components/Newsletter/NewsletterForm";
import Link from 'next/link';

export default function Home() {
  const sortedBlogs = sortBlogs(blogs);
  const featuredBlogs = sortedBlogs.slice(0, 6);

  return (
    <main className="min-h-screen">
      {/* Premium Hero Section */}
      <PremiumHero />

      {/* Featured Posts Section */}
      <section className="relative py-24 px-6" style={{ backgroundColor: 'var(--bg-primary)' }}>
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-5xl font-extrabold mb-4">
              <span className="gradient-text">Featured</span>{' '}
              <span style={{ color: 'var(--text-primary)' }}>Articles</span>
            </h2>
            <p className="text-xl max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>
              Dive into our most popular and impactful content
            </p>
          </div>

          {/* Blog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredBlogs.map((blog, index) => (
              <PremiumBlogCard key={blog.slug} blog={blog} index={index} />
            ))}
          </div>

          {/* View All Button - Fixed with Link */}
          <div className="text-center mt-16">
            <Link href="/blogs">
              <button className="px-8 py-4 glass-strong rounded-2xl font-semibold hover-lift inline-flex items-center gap-2" style={{
                color: 'var(--text-primary)'
              }}>
                View All Articles
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Newsletter Section - Using Universal Component */}
      <section className="relative py-24 px-6 overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <div className="absolute inset-0 animated-gradient opacity-10"></div>
        <NewsletterForm variant="hero" source="homepage" />
      </section>
    </main>
  )
}
