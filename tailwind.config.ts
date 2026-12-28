import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#050508",
        bg2: "#0b0b16",
        ink: "#f4f2ff",
        muted: "#9490ad",
        aur: {
          violet: "#8b5cf6",
          cyan: "#22d3ee",
          pink: "#f472b6",
          gold: "#fbbf24",
        },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', '"Space Grotesk"', "sans-serif"],
        body: ['"Space Grotesk"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        xlg: "1.15rem",
      },
      transitionTimingFunction: {
        cinema: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
} satisfies Config;
