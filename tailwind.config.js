// ============================================================================
// Tailwind CSS configuration
// ----------------------------------------------------------------------------
// Tailwind scans these files for class names so it only includes the CSS we
// actually use. The "content" array tells it where to look.
// ============================================================================

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
