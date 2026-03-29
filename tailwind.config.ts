import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          0: "#0a0b0f",
          1: "#101117",
          2: "#16171f",
          3: "#1e1f2a",
          4: "#262735",
        },
        edge: {
          DEFAULT: "#2a2b3a",
          light: "#35364a",
        },
        ink: {
          DEFAULT: "#e8e6e3",
          secondary: "#9896a3",
          muted: "#5c5a66",
          faint: "#3d3c47",
        },
        accent: {
          DEFAULT: "#10b981",
          muted: "#10b98133",
        },
        gold: {
          DEFAULT: "#f59e0b",
          muted: "#f59e0b22",
        },
        danger: {
          DEFAULT: "#ef4444",
          muted: "#ef444422",
        },
      },
      fontFamily: {
        display: ["Outfit", "system-ui", "sans-serif"],
        body: ["DM Sans", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "12px",
        "2xl": "16px",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "slide-down": "slideDown 0.25s ease-out",
        glow: "glow 2s ease-in-out infinite alternate",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        slideDown: {
          "0%": { opacity: "0", transform: "translateY(-8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        glow: {
          "0%": { boxShadow: "0 0 20px rgba(16, 185, 129, 0.05)" },
          "100%": { boxShadow: "0 0 30px rgba(16, 185, 129, 0.12)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
