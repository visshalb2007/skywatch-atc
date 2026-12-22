import type { Config } from "tailwindcss";

/**
 * SkyWatch ATC colours resolve through CSS custom properties (RGB channels) so
 * the whole chart workspace can switch between the night scope (default) and
 * the paper chart theme at runtime.
 */
const token = (name: string) => `rgb(var(--rgb-${name}) / <alpha-value>)`;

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
          bg: token("bg"),
          surface: token("surface"),
          "surface-2": token("surface-2"),
          "surface-hover": token("surface-hover"),
          strip: token("strip"),
          border: token("border"),
          "border-strong": token("border-strong"),
          text: token("text"),
          muted: token("muted"),
          faint: token("faint"),
          accent: token("accent"),
          "accent-bright": token("accent-bright"),
          info: token("info"),
          danger: token("danger"),
          success: token("success"),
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
