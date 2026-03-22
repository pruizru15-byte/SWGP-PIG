/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        indigo: {
          50: '#f5f7ff',
          100: '#ebf0ff',
          200: '#d9e0ff',
          300: '#b8c4ff',
          400: '#8f9eff',
          500: '#6674ff',
          600: '#4d51f5',
          700: '#3e3edb',
          800: '#3435b1',
          900: '#2d2e8d',
          950: '#1d1d52',
        },
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 10px -1px rgba(0, 0, 0, 0.03)',
        'premium': '0 10px 40px -6px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
