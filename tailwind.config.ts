import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        glass: {
          card: "rgba(255,255,255,0.08)",
          border: "rgba(255,255,255,0.2)",
        },
        terminal: {
          bg: "#050a06",
          panel: "#0b140d",
          green: "#22c55e", // tailwind emerald-500
          greenSoft: "#86efac",
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        blink: {
          "0%,49%": { opacity: "1" },
          "50%,100%": { opacity: "0" },
        },
        scanline: {
          "0%": { backgroundPosition: "0 -100%" },
          "100%": { backgroundPosition: "0 200%" },
        },
      },
      animation: {
        blink: "blink 1s step-end infinite",
        scanline: "scanline 6s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
