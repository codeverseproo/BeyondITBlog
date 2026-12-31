// please update required information
const siteMetadata = {
  title: 'BeyondIT | Fuel Your Focus, Find Purpose & Go Beyond',
  author: 'HiteshSingh Solanki', // Person name, site-wide; JSON-LD + OG author
  headerTitle: 'BeyondIT Blog',
  description: 'Essays on AI agents, systems architecture, and web performance. Written for engineers who ship production code.',
  language: 'en-us',
  theme: 'system', // system, dark or light
  siteUrl: 'https://beyondit.blog', // your website URL
  siteLogo: '/logo1.png', // public/logo.png does not exist; logo1.png is the real file
  socialBanner: '/social-banner.png', // add social banner in the public folder
  email: 'codeversepro@gmail.com',
  address: 'Palanpur, Gujarat, India 385510',
  github: 'https://github.com/codeverseproo',
  twitter: 'https://x.com/Beyyond_IT',
  facebook: '#',
  youtube: '#',
  linkedin: 'https://www.linkedin.com/in/codeversepro/',
  Medium: 'https://medium.com/@codeversepro',
  locale: 'en-US',
  // Social Signals for Knowledge Graph
  sameAs: [
    'https://www.linkedin.com/in/codeversepro/',
    'https://github.com/codeverseproo',
    'https://twitter.com/Beyyond_IT',
    'https://medium.com/@codeversepro'
  ],
  foundingDate: '2023-01-01',
  knowsAbout: ['Agentic Engine Optimization', 'Large Language Models', 'Next.js', 'Web Performance'],
  // No /author/* route exists, so point at the existing About page
  // instead of a URL that 404s.
  authorUrl: 'https://beyondit.blog/about',
  contactPoint: {
    '@type': 'ContactPoint',
    email: 'codeversepro@gmail.com',
    contactType: 'customer support'
  }
}

module.exports = siteMetadata
