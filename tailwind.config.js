/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Phones held sideways
      screens: { short: { raw: '(orientation: landscape) and (max-height: 500px)' } },
      colors: {
        primary:   '#000000',
        secondary: '#fffaf9',
        accent:    '#c0435a',
        shade1:    '#6e6966',
        shade2:    '#2f2e2d',
        // Contrast-safe variants for small text on black (WCAG AA 4.5:1+)
        accentText: '#d15b70',
        muted:      '#96908c',
        burgundy:   '#3d101a',
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        serif:   ['Cormorant Garamond', 'serif'],
        sans:    ['Raleway', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
