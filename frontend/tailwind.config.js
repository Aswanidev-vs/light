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
          DEFAULT: "#101010",
          deep: "#080808",
        },
        surface: {
          0: "#111111",
          1: "#181818",
          2: "#222222",
          3: "#2c2c2c",
        },
        line: {
          DEFAULT: "rgba(255,255,255,0.10)",
          strong: "rgba(255,255,255,0.20)",
        },
        content: {
          DEFAULT: "#f2f2f2",
          muted: "#b6b6b6",
          faint: "#8d8d8d",
        },
        accent: {
          DEFAULT: "#f2f2f2",
          soft: "rgba(255,255,255,0.10)",
          hover: "#ffffff",
          ink: "#0b0b0b",
        },
        ok: "#d8d8d8",
        warn: "#b8b8b8",
        danger: "#ffffff",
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
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        rise: { "0%": { transform: "translateY(8px)", opacity: "0" }, "100%": { transform: "translateY(0)", opacity: "1" } },
        pulse: { "0%, 100%": { opacity: "1" }, "50%": { opacity: "0.35" } },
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
