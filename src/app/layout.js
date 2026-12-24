import "./globals.css";
import { cx } from "@/src/utils";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import Header from "@/src/components/Header";
import Footer from "../components/Footer";
import siteMetadata from "../utils/siteMetaData";
import Script from "next/script";
import Analytics from "@/src/components/Analytics";
import SessionReadCounter from "@/src/components/Blog/SessionReadCounter";
import GoogleAdProvider from "@/src/components/ads/GoogleAdProvider";
import { adsConfig } from "@/src/config/ads.config";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-in",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mr",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata = {
  metadataBase: new URL(siteMetadata.siteUrl),
  title: {
    template: `%s | ${siteMetadata.title}`,
    default: siteMetadata.title,
  },
  description: siteMetadata.description,
  openGraph: {
    title: siteMetadata.title,
    description: siteMetadata.description,
    url: siteMetadata.siteUrl,
    siteName: siteMetadata.title,
    images: [siteMetadata.socialBanner],
    locale: "en_US",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  twitter: {
    card: "summary_large_image",
    title: siteMetadata.title,
    description: siteMetadata.description,
    images: [siteMetadata.socialBanner],
  },
};

export default function RootLayout({ children }) {
  const schemaGraph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteMetadata.siteUrl}/#website`,
        url: siteMetadata.siteUrl,
        name: siteMetadata.headerTitle,
        description: siteMetadata.description,
        publisher: { "@id": `${siteMetadata.siteUrl}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${siteMetadata.siteUrl}/#organization`,
        name: siteMetadata.title,
        url: siteMetadata.siteUrl,
        logo: {
          "@type": "ImageObject",
          url: `${siteMetadata.siteUrl}${siteMetadata.siteLogo}`,
          width: 400,
          height: 400,
        },
        sameAs: siteMetadata.sameAs,
        foundingDate: siteMetadata.foundingDate,
        knowsAbout: siteMetadata.knowsAbout || [],
        contactPoint: siteMetadata.contactPoint,
      },
      {
        "@type": "Person",
        "@id": `${siteMetadata.siteUrl}/#person`,
        name: siteMetadata.author,
        url: siteMetadata.authorUrl,
        image: {
          "@type": "ImageObject",
          url: `${siteMetadata.siteUrl}/profile-img.png`,
        },
        knowsAbout: siteMetadata.knowsAbout || [],
        jobTitle: "Software Engineer & Content Creator",
        sameAs: siteMetadata.sameAs,
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="alternate" type="application/rss+xml" title="RSS Feed" href="/rss.xml" />
        <link rel="alternate" type="application/atom+xml" title="Atom Feed" href="/atom.xml" />

        {adsConfig.enabled ? (
          <>
            <link rel="preconnect" href="https://securepubads.g.doubleclick.net" crossOrigin="anonymous" />
            <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
            <link rel="dns-prefetch" href="https://tpc.googlesyndication.com" />
          </>
        ) : null}

        <Script id="theme-switcher" strategy="beforeInteractive">
          {`(function(){try{var t=localStorage.getItem('theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}else{document.documentElement.classList.remove('dark')}}catch(e){}})()`}
        </Script>
      </head>
      <body
        className={cx(
          inter.variable,
          spaceGrotesk.variable,
          jetbrainsMono.variable,
          "font-in bg-light dark:bg-dark text-dark dark:text-light selection:bg-primary selection:text-white min-h-screen flex flex-col"
        )}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10001] focus:px-4 focus:py-2 focus:bg-primary focus:text-white focus:rounded-lg focus:text-sm focus:font-medium focus:shadow-lg"
        >
          Skip to content
        </a>

        <Header />
        <GoogleAdProvider />
        <script
          id="schema-org-graph"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaGraph) }}
        />

        <div className="flex-1 w-full">{children}</div>

        <SessionReadCounter />
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
