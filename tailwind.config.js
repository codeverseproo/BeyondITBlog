/** @type {import('tailwindcss').Config} */
// Cobalt Volt — the sole global palette (decided 2026-12-27).
// Cobalt #2438FF = links, active nav, primary button, focus ring.
// Volt #D8FF3E = ONE emphasis per view only, never body text.
// Porcelain #FAF8F3 / ink #12151A = reading surfaces (light default).
// Dark: paper #0C0F1A, ink #EDEFF5, cobalt lightened to #5B6CFF for text.
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Cobalt Volt tokens — Phase 6: cobalt is a FILL colour only
        // (buttons, panels, markers; white on it is 6.8:1). NEVER use
        // text-cobalt / text-primary for text: static #2438FF is 2.8:1
        // on the dark background. Text links use cobalt-text, which is
        // #2438FF in light mode and #8FA0FF in dark mode (7.9:1).
        // Phase 7: ink / cobalt / cobaltTint are mode-adaptive (CSS
        // variables flip in .dark). Static hex made `text-ink` and
        // `bg-cobalt-tint` invisible in dark mode (1.22:1). `primary`
        // stays static #2438FF on purpose: buttons are cobalt fill
        // with white text (6.8:1) in both modes.
        cobalt: "rgb(var(--cobalt-rgb) / <alpha-value>)",
        "cobalt-text": "rgb(var(--cobalt-text-rgb) / <alpha-value>)",
        "ink-soft": "rgb(var(--ink-soft-rgb) / <alpha-value>)",
        cobaltDark: "#1A2BD1",
        cobaltTint: "rgb(var(--cobalt-tint-rgb) / <alpha-value>)",
        volt: "#D8FF3E",
        voltInk: "#1A2A00",
        paper: "#FAF8F3",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        // Legacy token names, re-pointed at Cobalt Volt so existing
        // components change colour without a class-by-class rewrite.
        dark: "#0C0F1A",
        light: "#FAF8F3",
        surfaceDark: "#131728",
        surfaceLight: "#FFFFFF",
        // Restored from working-adx: master's own contactus page uses
        // bg-lightSecondary / dark:bg-darkSecondary, and the tokens
        // were dropped in the revamp config (the classes silently did
        // nothing). Values are the working-adx ones.
        lightSecondary: "#F3F4F6",
        darkSecondary: "#121821",
        primaryDark: "#1A2BD1",
        accentDark: "#5B6CFF",
        muted: "rgb(var(--muted) / <alpha-value>)",
        mutedDark: "#A6ADC4",
        // shadcn-style tokens actually used across src/ (bg-background,
        // text-foreground, text-muted-foreground, border-border, bg-muted,
        // bg-card, ...). Values come from CSS variables in globals.css so
        // they resolve correctly in both light and dark mode.
        background: "rgb(var(--background) / <alpha-value>)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        "card-foreground": "rgb(var(--card-foreground) / <alpha-value>)",
        border: "rgb(var(--border) / <alpha-value>)",
        input: "rgb(var(--border) / <alpha-value>)",
        ring: "rgb(var(--cobalt-text-rgb) / <alpha-value>)",
        "muted-foreground": "rgb(var(--muted-foreground) / <alpha-value>)",
        primary: { DEFAULT: "#2438FF", foreground: "#FFFFFF" },
        secondary: "rgb(var(--muted) / <alpha-value>)",
        "secondary-foreground": "rgb(var(--foreground) / <alpha-value>)",
        accent: { DEFAULT: "#2438FF", foreground: "#FFFFFF" },
        popover: "rgb(var(--card) / <alpha-value>)",
        "popover-foreground": "rgb(var(--card-foreground) / <alpha-value>)",
      },
      fontFamily: {
        // font-mr = Newsreader (display / H1 / card titles), font-in = Archivo (UI + body).
        mr: ["var(--font-mr)"],
        in: ["var(--font-in)"],
        mono: ["var(--font-mono)"]
      },
      boxShadow: {
        // Cards are separated by a 1px border, not elevation (spec 02).
        // Maximum shadow anywhere on the site.
        card: '0 1px 2px rgba(0,0,0,0.06)',
        // Restored from working-adx: shadow-premium is used by surviving
        // working-adx components (NewsletterForm, AboutSection, LeadMagnet,
        // KeyFeatures). No `roll` animation is restored — the marquee is banned.
        'premium': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      },
      screens: {
        sxl: "1180px",
        xs: "480px"
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
