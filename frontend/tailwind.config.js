/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0d0d0b",
          deep: "#080807",
        },
        surface: {
          0: "#131311",
          1: "#191917",
          2: "#22211d",
          3: "#2c2a24",
        },
        line: {
          DEFAULT: "rgba(236,235,228,0.09)",
          strong: "rgba(236,235,228,0.16)",
        },
        content: {
          DEFAULT: "#ecebe4",
          muted: "#a5a399",
          faint: "#8b897f",
        },
        accent: {
          DEFAULT: "#f0a500",
          soft: "rgba(240,165,0,0.12)",
          hover: "#ffb31f",
          ink: "#141310",
        },
        ok: "#4cc38a",
        warn: "#e3b341",
        danger: "#e5484d",
      },
      fontFamily: {
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
          "Apple Color Emoji",
          "Segoe UI Emoji",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "SF Mono",
          "Menlo",
          "Consolas",
          "Liberation Mono",
          "monospace",
        ],
      },
      fontSize: {
        meta: ["12px", { lineHeight: "16px" }],
        title: ["28px", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
      },
      spacing: {
        62: "248px",
      },
      borderRadius: {
        sm: "6px",
        DEFAULT: "8px",
        md: "10px",
        lg: "14px",
        xl: "18px",
        "2xl": "22px",
      },
      transitionTimingFunction: {
        base: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      transitionDuration: {
        fast: "140ms",
        base: "200ms",
        slow: "320ms",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        rise: {
          "0%": { transform: "translateY(8px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        pulse: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.35" },
        },
      },
      animation: {
        fadeIn: "fadeIn 200ms cubic-bezier(0.22, 1, 0.36, 1)",
        rise: "rise 320ms cubic-bezier(0.22, 1, 0.36, 1)",
        pulse: "pulse 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}
