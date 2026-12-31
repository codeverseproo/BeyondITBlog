/** @type {import('tailwindcss').Config} */
// Ink & Signal — the sole global palette (Phase 10, replaces Cobalt Volt).
// Warm paper, near-black ink, ONE vermilion accent, rationed by role:
// accent appears ONLY on links, the subscribe button, active states and
// the framework diagram's single highlight — never as decoration, never
// as body text colour, never paired with a second loud colour.
// Measured ratios (WCAG AA: 4.5:1 body, 3:1 large) — full table in
// workspace/beyondit/DESIGN_INK_AND_SIGNAL.md:
// - ink #1B1A17 on paper #FAF7F1 16.27:1; ink-soft #4A463F 8.77:1
// - muted #6B655A on paper 5.40:1, on white 5.78:1
// - accent #C7350B on paper 4.98:1, on white 5.33:1; white on accent 5.33:1
// - dark: text #F2EFE9 on bg #121110 16.44:1; muted #A89F8D 7.19:1;
//   accent #FF6B3D on bg 6.67:1 (text links). White on #FF6B3D is only
//   2.83:1, so dark-mode buttons use ON-ACCENT ink text (#121110 on
//   #FF6B3D = 6.67:1) — never `text-white` on a solid accent fill.
// - accent-dark (hover): light #A82A07 (white on it 7.0:1), dark #FF7A4D.
// - accent-tint (In short / callout panels): light #FBF3EC, dark #2A1A14.
//   #FBF3EC was chosen over #F7E8E0 because accent text on #F7E8E0
//   measured 4.46:1 (just under AA); on #FBF3EC it is 4.85:1.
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
        // Vermilion accent — mode-adaptive via CSS variables (light
        // #C7350B, dark #FF6B3D). `accent-dark` is the hover fill.
        // `onAccent` is the text colour for solid accent fills.
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          dark: "rgb(var(--accent-dark-rgb) / <alpha-value>)",
          tint: "rgb(var(--accent-tint-rgb) / <alpha-value>)",
        },
        // Dark-mode accent (lightened vermilion) for `dark:` variants
        // that need the accent as a tint/border, e.g.
        // dark:bg-accentDark/10, dark:focus:border-accentDark.
        accentDark: "#FF6B3D",
        onAccent: "rgb(var(--on-accent-rgb) / <alpha-value>)",
        // Legacy `primary` token (shadcn-style) re-pointed at the
        // accent so any surviving `primary/5`-style opacity usage
        // resolves to vermilion. New code uses `accent` directly, and
        // solid fills always pair with `text-on-accent`.
        primary: { DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)", foreground: "rgb(var(--on-accent-rgb) / <alpha-value>)" },
        // Reading surfaces — mode-adaptive via CSS variables.
        paper: "#FAF7F1",
        ink: "rgb(var(--ink-rgb) / <alpha-value>)",
        "ink-soft": "rgb(var(--ink-soft-rgb) / <alpha-value>)",
        dark: "#121110",
        light: "#FAF7F1",
        surfaceDark: "#1B1A17",
        surfaceLight: "#FFFFFF",
        // Restored from working-adx: master's own contactus page uses
        // bg-lightSecondary / dark:bg-darkSecondary. Values are the
        // working-adx ones.
        lightSecondary: "#F3F4F6",
        darkSecondary: "#121821",
        muted: "rgb(var(--muted) / <alpha-value>)",
        mutedDark: "#A89F8D",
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
        ring: "rgb(var(--accent-rgb) / <alpha-value>)",
        "muted-foreground": "rgb(var(--muted-foreground) / <alpha-value>)",
        secondary: "rgb(var(--muted) / <alpha-value>)",
        "secondary-foreground": "rgb(var(--foreground) / <alpha-value>)",
        popover: "rgb(var(--card) / <alpha-value>)",
        "popover-foreground": "rgb(var(--card-foreground) / <alpha-value>)",
      },
      fontFamily: {
        // font-mr = Newsreader (display / H1 / card titles), font-in = Archivo (UI + body).
        // Phase 10 keeps Archivo for body/UI: the brief allows the
        // existing grotesque instead of Inter, and swapping the body
        // face would change every measure on the site.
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
