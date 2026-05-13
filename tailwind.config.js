/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        sans: ['Noto Sans SC', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#e6f0ff',
          100: '#cce0ff',
          200: '#99c2ff',
          300: '#66a3ff',
          400: '#3385ff',
          500: '#1e3a5f',
          600: '#1a3354',
          700: '#162c49',
          800: '#12253e',
          900: '#0e1e33',
        },
        accent: {
          red: '#e63946',
          gold: '#f4a261',
          purple: '#a855f7',
          pink: '#ec4899',
        },
        dark: {
          bg: '#0a0a1a',
          card: '#16213e',
          border: '#0f3460',
        }
      },
      animation: {
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
    },
  },
  plugins: [],
};
