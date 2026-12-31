export default function manifest() {
  return {
    name: 'BeyondIT | Fuel Your Focus, Find Purpose & Go Beyond',
    short_name: 'BeyondIT Blog',
    description: 'Essays on AI agents, systems architecture, and web performance. Written for engineers who ship production code.',
    start_url: '/',
    display: 'standalone',
    // Ink & Signal theme colour (revamp palette); dark ink splash background.
    background_color: '#121110',
    theme_color: '#C7350B',
    icons: [
      {
        src: '/favicon-16x16.png',
        sizes: '16x16',
        type: 'image/png',
      },
      {
        src: '/favicon-32x32.png',
        sizes: '32x32',
        type: 'image/png',
      },
      {
        src: '/android-chrome-192x192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/android-chrome-512x512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
