/** @type {import('tailwindcss').Config} */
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
        dark: "#0B0F14", 
        light: "#FFFFFF", 
        surfaceDark: "#121821",
        surfaceLight: "#F3F4F6",
        primary: "#4F46E5", 
        primaryDark: "#6366F1", 
        accent: "#06B6D4", 
        accentDark: "#22D3EE", 
        muted: "#6B7280", 
        mutedDark: "#9CA3AF", 
      },
      fontFamily: {
        mr: ["var(--font-mr)"],
        in: ["var(--font-in)"],
        mono: ["var(--font-mono)"]
      },
      boxShadow: {
        'premium': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06), 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', // Deep, diffuse shadow
      },
      animation: {
        roll: "roll 24s linear infinite",
        slideInUp: "slideInUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards", // Smooth Apple-ease
        fadeIn: "fadeIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards",
      },
      keyframes: {
        roll: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(-100%)" }
        },
        fadeIn: {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        slideInUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      screens: {
        sxl: "1180px",
        // @media (min-width: 1180px){...}
        xs: "480px"
        // @media (min-width: 480px){...}
      }
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
