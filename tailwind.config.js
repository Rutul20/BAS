/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Colors come from the picked card, as CSS variables (see src/index.css)
  theme: { extend: { fontFamily: { sans: ['Figtree', 'system-ui', 'sans-serif'] } } },
  plugins: []
}
