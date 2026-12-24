import Link from 'next/link';
import siteMetadata from '@/src/utils/siteMetaData';

export const metadata = {
  title: 'Sponsor',
  description: 'Partner with BeyondIT for sponsored deep-dives that reach senior developers and engineering leaders.',
  alternates: {
    canonical: '/sponsor',
  },
};

const benefits = [
  {
    title: 'Native Deep-Dive Content',
    desc: 'Long-form technical posts that demonstrate your product in a real engineering context. Not a banner — a real solution your users care about.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
  },
  {
    title: 'Senior Developer Audience',
    desc: 'Your message reaches engineers who make architectural decisions, choose tools, and have budgets.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
  },
  {
    title: 'Embedded Code Examples',
    desc: 'We integrate your SDK, CLI, or API directly into working code samples. Readers experience your product first-hand.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
  },
  {
    title: 'Permanent Archive',
    desc: 'Sponsored posts remain on the site permanently with a "Sponsored" label. Long-tail traffic for months after publication.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
      </svg>
    ),
  },
];

const pastSponsors = [
  { name: 'Vercel', desc: 'Next.js deployment deep-dive', tier: 'Gold' },
  { name: 'Supabase', desc: 'Backend architecture post', tier: 'Silver' },
  { name: 'Cloudflare', desc: 'Edge computing series', tier: 'Gold' },
];

const tiers = [
  {
    name: 'Technical Deep-Dive',
    price: '$1,500',
    desc: 'One full-length sponsored post (3,000+ words)',
    features: [
      '3,000–5,000 word technical post',
      'Working code examples with your product',
      'Placement on relevant category pages',
      'Social promotion to newsletter (10,000+)',
      'Social promotion on X/LinkedIn',
      'Permanent archive on site',
      'Analytics report after 30 days',
    ],
    cta: 'Get Started',
    highlight: false,
  },
  {
    name: 'Architecture Series',
    price: '$3,500',
    desc: 'A 3-part series across 3 months',
    features: [
      '3 sponsored deep-dives (one per month)',
      'Working code examples with your product',
      'Homepage spotlight placement',
      'Newsletter mention in every issue for 3 months',
      'Social promotion on X + LinkedIn',
      'Permanent archive on site',
      'Dedicated analytics dashboard',
    ],
    cta: 'Partner With Us',
    highlight: true,
  },
  {
    name: 'Community Sponsor',
    price: '$800',
    desc: 'One focused post on a specific use case',
    features: [
      '1,500–2,500 word sponsored post',
      'Code samples with your product',
      'Social promotion to newsletter',
      'Social promotion on X',
      'Archive on site for 6 months',
      'Basic analytics report',
    ],
    cta: 'Apply Now',
    highlight: false,
  },
];

export default function SponsorPage() {
  return (
    <main id="main-content" className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1 text-xs font-medium uppercase tracking-wider text-primary bg-primary/10 rounded-full mb-4">
          Partnership
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Sponsor a Deep-Dive
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          BeyondIT reaches senior developers and engineering leaders who make architectural decisions.
          Partner with us for content that builds real trust in your product.
        </p>
      </div>

      {/* Benefits */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-20">
        {benefits.map((b) => (
          <div key={b.title} className="flex gap-4 p-6 rounded-xl border border-border bg-muted/20">
            <div className="text-primary flex-shrink-0 mt-1">{b.icon}</div>
            <div>
              <h2 className="font-semibold mb-2">{b.title}</h2>
              <p className="text-sm text-muted-foreground">{b.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Pricing */}
      <div className="mb-20">
        <h2 className="text-2xl font-bold text-center mb-10">Sponsorship Tiers</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((t) => (
            <div
              key={t.name}
              className={`flex flex-col p-6 rounded-xl border ${
                t.highlight
                  ? 'border-primary/50 bg-primary/5 shadow-lg'
                  : 'border-border bg-muted/10'
              }`}
            >
              {t.highlight && (
                <span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary bg-primary/10 rounded-full mb-3 self-start">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-bold mb-1">{t.name}</h3>
              <p className="text-3xl font-bold text-primary mb-1">{t.price}</p>
              <p className="text-sm text-muted-foreground mb-6">{t.desc}</p>
              <ul className="space-y-2 flex-1 mb-6">
                {t.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary flex-shrink-0 mt-0.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    {f}
                  </li>
                ))}
              </ul>
              <a
                href={`mailto:${siteMetadata.email}?subject=Sponsorship Inquiry: ${t.name}`}
                className={`text-center py-3 px-6 rounded-lg font-medium text-sm transition-colors ${
                  t.highlight
                    ? 'bg-primary text-white hover:bg-primary/90'
                    : 'border border-border hover:border-primary/50 hover:text-primary'
                }`}
              >
                {t.cta}
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div className="text-center p-8 rounded-2xl border border-border bg-muted/20">
        <h2 className="text-xl font-bold mb-2">Not sure which tier fits?</h2>
        <p className="text-muted-foreground mb-6">
          Reach out and we will design a custom sponsorship package around your goals.
        </p>
        <a
          href={`mailto:${siteMetadata.email}?subject=Sponsorship Custom Inquiry`}
          className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          Talk to us
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
          </svg>
        </a>
      </div>
    </main>
  );
}