import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Netflix-style base surfaces (kept under legacy names used by the app)
        bg: "#141414",
        bg2: "#181818",
        ink: "#ffffff",
        muted: "#b3b3b3",
        // ManyFlix / Netflix accent palette
        nf: {
          black: "#141414",
          surface: "#181818",
          raised: "#2f2f2f",
          red: "#E50914",
          redhi: "#F6121E",
          reddim: "#C11119",
          gray: "#b3b3b3",
          dim: "#777777",
          border: "#404040",
        },
      },
      fontFamily: {
        display: ['"Bebas Neue"', '"Arial Narrow"', "sans-serif"],
        body: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "monospace"],
      },
      transitionTimingFunction: {
        cinema: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
} satisfies Config;
