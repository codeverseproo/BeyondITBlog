import { blogs } from "@/.velite/generated";
import { sortBlogs } from "@/src/utils";
import PremiumHero from "../components/Home/PremiumHero";
import PremiumBlogCard from "../components/Blog/PremiumBlogCard";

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

          {/* View All Button */}
          <div className="text-center mt-16">
            <button className="px-8 py-4 glass-strong rounded-2xl font-semibold hover-lift inline-flex items-center gap-2" style={{
              color: 'var(--text-primary)'
            }}>
              View All Articles
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="relative py-24 px-6 overflow-hidden" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        {/* Background Elements */}
        <div className="absolute inset-0 animated-gradient opacity-10"></div>

        <div className="relative max-w-4xl mx-auto">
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

            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 glass-strong rounded-2xl focus:outline-none transition-all"
                style={{
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-secondary)'
                }}
              />
              <button
                type="submit"
                className="px-8 py-4 text-white font-semibold rounded-2xl hover-lift"
                style={{ background: 'var(--gradient-primary)' }}
              >
                Subscribe
              </button>
            </form>

            <p className="text-sm mt-4" style={{ color: 'var(--text-tertiary)' }}>
              No spam, unsubscribe anytime. We respect your privacy.
            </p>
          </div>
        </div>
      </section>
    </main>
  )
}
