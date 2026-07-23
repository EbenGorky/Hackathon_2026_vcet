import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2E2A6B",
        "primary-light": "#3D3791",
        "primary-dark": "#1E1B4B",
        background: "#FAF9F6",
        accent: "#E8A33D",
        "accent-light": "#F0B95A",
        "accent-dark": "#D4922E",
      },
      fontFamily: {
        display: ["Inter", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
