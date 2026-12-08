import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/data/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#050B14",
        midnight: "#0B192C",
        ice: {
          DEFAULT: "#38BDF8",
          bright: "#22D3EE",
          glow: "#67E8F9",
          deep: "#0284C7",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-space)", "var(--font-inter)", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "nordic-radial":
          "radial-gradient(circle at 50% 0%, rgba(56, 189, 248, 0.14) 0%, rgba(11, 25, 44, 0.35) 45%, rgba(5, 11, 20, 1) 80%)",
        "metallic-text":
          "linear-gradient(135deg, #FFFFFF 0%, #E2E8F0 50%, #94A3B8 100%)",
      },
      boxShadow: {
        "ice-sm": "0 0 18px -4px rgba(56, 189, 248, 0.35)",
        "ice-md": "0 0 32px -6px rgba(34, 211, 238, 0.45)",
        "ice-lg": "0 0 56px -10px rgba(34, 211, 238, 0.55)",
      },
      animation: {
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "shimmer": "shimmer 2.8s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
