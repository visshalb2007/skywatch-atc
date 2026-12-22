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
        atc: {
          bg: "#ede9de",
          surface: "#f8f5ee",
          "surface-hover": "#e7e2d6",
          border: "#c9c3b4",
          text: "#0b2545",
          muted: "#55657a",
          accent: "#a8660f",
          danger: "#c53030",
        },
      },
      fontFamily: {
        sans: ["Overpass", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        mono: [
          "Overpass Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
    },
  },
  plugins: [],
};

export default config;
