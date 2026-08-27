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
    minimumCacheTTL: 86400, // CWV: Cache optimized images for 24 hours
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
            // SECURITY TRADE-OFF: Permissive CSP for third-party script compatibility
            // The 'unsafe-inline' and 'unsafe-eval' directives are required for:
            // - GPT/AdSense scripts that inject inline styles and scripts
            // - Third-party analytics that use eval() for template compilation
            // - Legacy integrations without nonce or hash-based CSP support
            //
            // RISK: XSS protection is significantly weakened. Malicious scripts can:
            // - Execute arbitrary code inline
            // - Use eval() to bypass other CSP restrictions
            // - Load resources from any origin (wildcard 'src *')
            //
            // NON-GOAL (per design doc): The enterprise refactor accepts this trade-off
            // to preserve ad revenue and third-party integrations. See:
            // docs/superpowers/specs/2026-08-26-enterprise-refactor-design.md §4.5
            //
            // FUTURE MITIGATION (not in current scope):
            // 1. Generate nonces for first-party scripts, move inline scripts to files
            // 2. Deploy CSP-Report-Only header alongside to monitor violations
            // 3. Work with ad providers on nonce/hash-based integrations
            // 4. Separate CSP policies: strict for first-party routes, permissive for ad-bearing pages
            key: 'Content-Security-Policy',
            value: "default-src * 'unsafe-inline' 'unsafe-eval' data: blob:; script-src * 'unsafe-inline' 'unsafe-eval' data: blob:; style-src * 'unsafe-inline'; img-src * data: blob:; font-src * data:; connect-src *; frame-src *; worker-src * blob: data:;"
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
