import Link from 'next/link';

export const metadata = {
  title: 'Pricing',
  description: 'Join The Signal — a premium newsletter for senior developers and engineering leaders.',
  alternates: {
    canonical: '/pricing',
  },
};

const tiers = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Access to all public posts and a curated newsletter twice a month.',
    features: [
      'All public blog posts',
      'Newsletter every 2 weeks',
      'RSS feed access',
      'Join 10,000+ developers',
    ],
    cta: 'Start Free',
    ctaHref: '/newsletter',
    highlight: false,
  },
  {
    name: 'Pro',
    price: '$15',
    period: 'per month',
    desc: 'Full access to The Signal — weekly deep-dives, code repos, and behind-the-builds.',
    features: [
      'Everything in Free',
      'Weekly deep-dive newsletter',
      'Code repositories for every post',
      '"Behind the Build" research notes',
      'Monthly architecture teardown',
      'Early access to all posts',
      'Monthly office hours',
    ],
    cta: 'Join Pro',
    ctaHref: '/newsletter#pro',
    highlight: true,
  },
  {
    name: 'Team',
    price: '$49',
    period: 'per month',
    desc: '5 seats for engineering teams. Share deep-dives across your engineering org.',
    features: [
      'Everything in Pro (5 seats)',
      'Team Slack access',
      'Private Q&A threads',
      'Custom topic requests',
      'Priority support',
      'Team analytics dashboard',
    ],
    cta: 'Start Team',
    ctaHref: '/newsletter#team',
    highlight: false,
  },
];

export default function PricingPage() {
  return (
    <main id="main-content" className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-16">
        <span className="inline-block px-4 py-1 text-xs font-medium uppercase tracking-wider text-primary bg-primary/10 rounded-full mb-4">
          Pricing
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Join The Signal
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Deep technical content for engineers who care about building things right.
          No fluff. No hype. Just signal.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
        {tiers.map((t) => (
          <div
            key={t.name}
            className={`flex flex-col p-8 rounded-2xl border ${
              t.highlight
                ? 'border-primary/50 bg-primary/5 shadow-lg'
                : 'border-border bg-muted/10'
            }`}
          >
            {t.highlight && (
              <span className="inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider text-primary bg-primary/10 rounded-full mb-4 self-start">
                Recommended
              </span>
            )}
            <h2 className="text-xl font-bold mb-1">{t.name}</h2>
            <div className="flex items-end gap-1 mb-1">
              <span className="text-4xl font-bold">{t.price}</span>
              <span className="text-sm text-muted-foreground mb-1">/ {t.period}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-8">{t.desc}</p>
            <ul className="space-y-3 flex-1 mb-8">
              {t.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-sm">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary flex-shrink-0 mt-0.5">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              href={t.ctaHref}
              className={`text-center py-3 px-6 rounded-lg font-medium text-sm transition-colors ${
                t.highlight
                  ? 'bg-primary text-white hover:bg-primary/90'
                  : 'border border-border hover:border-primary/50 hover:text-primary'
              }`}
            >
              {t.cta}
            </Link>
          </div>
        ))}
      </div>

      <div className="text-center p-8 rounded-2xl border border-border bg-muted/20">
        <h2 className="text-xl font-bold mb-2">Need a custom plan?</h2>
        <p className="text-muted-foreground mb-6">
          We offer custom sponsorships, team workshops, and consulting. Reach out and let us build something for you.
        </p>
        <Link
          href="/sponsor"
          className="inline-flex items-center gap-2 border border-border hover:border-primary/50 hover:text-primary px-6 py-3 rounded-lg font-medium transition-colors"
        >
          View Sponsorship Options
        </Link>
      </div>
    </main>
  );
}