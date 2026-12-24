import Link from 'next/link';

export const metadata = {
  title: 'Tools I Use',
  description: 'The tools, services, and resources I use daily as a developer — and recommend to the BeyondIT community.',
  alternates: {
    canonical: '/tools',
  },
};

const tools = [
  {
    name: 'Cursor',
    category: 'AI Coding',
    desc: 'The IDE built around AI pair programming. My daily driver for writing code faster with context-aware suggestions.',
    url: 'https://cursor.com',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'GitHub Copilot',
    category: 'AI Coding',
    desc: 'AI pair programmer that integrates directly into VS Code, JetBrains, and Neovim. Best for autocomplete-heavy workflows.',
    url: 'https://github.com/features/copilot',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Vercel',
    category: 'Hosting',
    desc: 'Deploy Next.js apps with zero configuration. The DX is unmatched — instantrollbacks, preview deploys, and built-in analytics.',
    url: 'https://vercel.com',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Cloudflare',
    category: 'Infrastructure',
    desc: 'Edge computing, CDN, Workers, and D1 database. I use Cloudflare for DNS, CDN, and serverless functions.',
    url: 'https://cloudflare.com',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Supabase',
    category: 'Backend',
    desc: 'Open-source Firebase alternative. Postgres database, auth, edge functions, and real-time subscriptions.',
    url: 'https://supabase.com',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Railway',
    category: 'Hosting',
    desc: 'Infrastructure platform for deploying apps, databases, and background workers. Simpler than AWS for side projects.',
    url: 'https://railway.app',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Beehiiv',
    category: 'Email',
    desc: 'The platform behind this newsletter. Handles subscriptions, paid tiers, analytics, and referral programs.',
    url: 'https://beehiiv.com',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Turso',
    category: 'Database',
    desc: 'SQLite-based distributed database. Edge-deployed, with a local dev experience that is blazingly fast.',
    url: 'https://turso.tech',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Linear',
    category: 'Project Management',
    desc: 'Issue tracking for software teams. The keyboard shortcuts alone will change how you manage projects.',
    url: 'https://linear.app',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Gumroad',
    category: 'Digital Products',
    desc: 'Sell digital products, templates, and courses. The simplest checkout for selling anything online.',
    url: 'https://gumroad.com',
    ref: '?ref=beyondit.blog',
    tier: 'Recommended',
  },
  {
    name: 'Obsidian',
    category: 'Note-Taking',
    desc: 'Markdown-based knowledge management. I use it for drafting essays, building my second brain, and linking ideas.',
    url: 'https://obsidian.md',
    ref: '',
    tier: 'Free',
  },
  {
    name: 'Figma',
    category: 'Design',
    desc: 'Collaborative design tool for UI/UX. I use it for wireframes, component design, and developer handoff.',
    url: 'https://figma.com',
    ref: '?ref=beyondit.blog',
    tier: 'Free Tier',
  },
];

const categories = [...new Set(tools.map((t) => t.category))];

export default function ToolsPage() {
  return (
    <main id="main-content" className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-12">
        <span className="inline-block px-4 py-1 text-xs font-medium uppercase tracking-wider text-primary bg-primary/10 rounded-full mb-4">
          Resources
        </span>
        <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
          Tools I Use
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          The tools, services, and resources I use daily — and recommend to the BeyondIT community.
          Some links are affiliate links. If you purchase through them, I earn a small commission at no extra cost to you.
        </p>
      </div>

      <div className="text-center mb-12 p-4 rounded-xl border border-border bg-muted/20 text-sm text-muted-foreground">
        <p>
          <strong>Affiliate Disclosure:</strong> Some links on this page are affiliate links.
          If you sign up or purchase through them, I may earn a small commission at no extra cost to you.
          I only recommend tools I actually use and trust.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tools.map((tool) => (
          <a
            key={tool.name}
            href={`${tool.url}${tool.ref}`}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="group flex flex-col p-6 rounded-xl border border-border hover:border-primary/40 transition-colors bg-muted/10"
          >
            <div className="flex items-start justify-between mb-3">
              <div>
                <h2 className="font-semibold group-hover:text-primary transition-colors">{tool.name}</h2>
                <span className="text-xs text-muted-foreground uppercase tracking-wider">{tool.category}</span>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                tool.tier === 'Free' || tool.tier === 'Free Tier'
                  ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                  : 'bg-primary/10 text-primary'
              }`}>
                {tool.tier}
              </span>
            </div>
            <p className="text-sm text-muted-foreground flex-1">{tool.desc}</p>
            <div className="flex items-center gap-1 mt-4 text-xs text-primary group-hover:underline">
              Visit {tool.name}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
              </svg>
            </div>
          </a>
        ))}
      </div>
    </main>
  );
}