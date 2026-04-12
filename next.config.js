/** @type {import('next').NextConfig} */
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const withPWA = require("@ducanh2912/next-pwa").default({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: true,
  skipWaiting: true,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: false,
  swcMinify: true,
  workboxOptions: {
    disableDevLogs: true,
  },
});

const nextConfig = {
  async redirects() {
    return [
      {
        source: '/blogs/Unlock-Your-ADHD-Brain-s-Secret-Productivity-Superpower',       // Old article URL
        destination: '/',          // New URL or relevant page
        permanent: true,                       // This sets a 308 (permanent) redirect, SEO-safe
      }
      // Add more redirects as needed
    ]
  },
  // othor next config here...
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production' ? true : false,
  },
  experimental: {
    optimizePackageImports: ['date-fns', 'lucide-react', 'framer-motion', 'github-slugger'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '3jnky0vh98.ucarecd.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ucarecd.net',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'ucarecdn.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png|webp|avif)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          }
        ],
      },
      {
        source: '/:all*(woff2|ttf)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          }
        ]
      },
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on'
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload'
          },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://securepubads.g.doubleclick.net https://pagead2.googlesyndication.com https://www.googletagservices.com https://www.googletagmanager.com https://fundingchoicesmessages.google.com https://ep2.adtrafficquality.google https://static.cloudflareinsights.com https://cdn.ampproject.org https://cdn.jsdelivr.net https://tags.crwdcntrl.net https://cdn.id5-sync.com https://invstatic101.creativecdn.com https://static.criteo.net https://oa.openxcdn.net https://*.doubleclick.net https://*.googlesyndication.com https://*.google.com https://*.gstatic.com https://va.vercel-scripts.com; style-src 'self' 'unsafe-inline' https:; connect-src *; img-src * data: blob:; frame-src *; worker-src 'self' blob:;"
          }
        ],
      },
      {
        source: '/~partytown/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
  // Add empty turbopack config to silence Next.js 16 warning
  // Webpack config is still needed for Velite plugin
  turbopack: {},
  webpack: config => {
    config.plugins.push(new VeliteWebpackPlugin())
    return config
  }
}

class VeliteWebpackPlugin {
  static started = false
  apply(/** @type {import('webpack').Compiler} */ compiler) {
    // executed three times in nextjs
    // twice for the server (nodejs / edge runtime) and once for the client
    compiler.hooks.beforeCompile.tapPromise('VeliteWebpackPlugin', async () => {
      if (VeliteWebpackPlugin.started) return
      VeliteWebpackPlugin.started = true
      const dev = compiler.options.mode === 'development'
      const { build } = await import('velite')
      await build({ watch: dev, clean: !dev })
    })
  }
}

module.exports = withBundleAnalyzer(withPWA(nextConfig));
