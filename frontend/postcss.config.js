// Tailwind v4's PostCSS plugin handles @import and vendor prefixing itself,
// so autoprefixer is no longer part of the pipeline.
export default {
  plugins: {
    '@tailwindcss/postcss': {},
  },
}
