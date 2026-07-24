import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#4F46E5", // Indigo 600
          50: "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          800: "#3730A3",
          900: "#312E81",
          light: "#6366F1",
          dark: "#3730A3",
        },
        background: "#F8FAFC",
        surface: "#FFFFFF",
        accent: {
          DEFAULT: "#0EA5E9", // Sky 500
          light: "#38BDF8",
          dark: "#0284C7",
        },
        emerald: {
          50: "#ECFDF5",
          500: "#10B981",
          600: "#059669",
        },
        amber: {
          50: "#FFFBEB",
          500: "#F59E0B",
          600: "#D97706",
        },
      },
      fontFamily: {
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        subtle: "0 1px 3px rgba(0,0,0,0.05), 0 1px 2px rgba(0,0,0,0.03)",
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.07)",
        card: "0 4px 20px -2px rgba(0, 0, 0, 0.05)",
        glow: "0 0 20px -5px rgba(79, 70, 229, 0.3)",
      },
    },
  },
  plugins: [],
};

export default config;

