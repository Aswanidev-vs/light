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
          DEFAULT: "#17120e",
          deep: "#100c09",
        },
        surface: {
          0: "#1b1511",
          1: "#241c16",
          2: "#30251d",
          3: "#3d3025",
        },
        line: {
          DEFAULT: "rgba(255,232,205,0.09)",
          strong: "rgba(255,232,205,0.18)",
        },
        content: {
          DEFAULT: "#f5ece1",
          muted: "#c2b0a0",
          faint: "#9a8877",
        },
        accent: {
          DEFAULT: "#f2a03d",
          soft: "rgba(242,160,61,0.14)",
          hover: "#ffb252",
          ink: "#1b1208",
        },
        ok: "#6cc98b",
        warn: "#f0b44c",
        danger: "#e86a5c",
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
