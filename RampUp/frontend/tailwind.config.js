/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f8f7ff',
          100: '#e6e4ff',
          200: '#d4d1ff',
          300: '#b8b3ff',
          400: '#9a93ff',
          500: '#7c73ff',
          600: '#5d52ff',
          700: '#4a3dff',
          800: '#3d2fff',
          900: '#2e1fff',
        },
      },
    },
  },
  plugins: [],
}
