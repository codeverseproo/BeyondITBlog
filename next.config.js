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
  // NOTE (Phase 1): the only redirect here previously sent
  // /blogs/Unlock-Your-ADHD-Brain-s-Secret-Productivity-Superpower to "/".
  // That post does not exist and no successor article exists, so the
  // redirect was removed rather than 301ing an article to the homepage
  // (a soft-404). Add a redirect here only when the target article exists.
  async redirects() {
    return [];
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
    // Phase 4: cap generated widths at 1920 — the default deviceSizes
    // go to 3840, so every banner shipped 2048w/3840w variants and the
    // <img src> fallback was a 3840w file. No slot on this site is
    // wider than 1200px; 1920 is already 1.6x headroom.
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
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
          // NOTE (Phase 1, updated Phase 2): HSTS / X-Frame-Options /
          // X-Content-Type-Options and the Content-Security-Policy are set
          // ONLY in src/proxy.js (renamed from src/middleware.js in Phase 2)
          // (via src/lib/security.js cspConfig). The permissive CSP that
          // used to live here ("default-src * 'unsafe-inline' 'unsafe-eval'")
          // conflicted with the middleware CSP — browsers enforce BOTH, so
          // the strict one silently blocked GTM/ads. Do not re-add a CSP here.
        ],
      },
    ];
    // NOTE (Phase 2): the /~partytown cache header was removed with
    // Partytown itself — no script used text/partytown.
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
