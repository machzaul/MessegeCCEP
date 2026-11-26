/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'Outfit', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Lilita One', 'Outfit', 'sans-serif'],
        label: ['Barlow Condensed', 'Outfit', 'sans-serif'],
        plaque: ['Anton', 'Outfit', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'monospace'],
      },
      colors: {
        coke: {
          red: '#E4000F',
          brightred: '#FF1A24',
          darkred: '#A8000B',
          crimson: '#C6000D',
          black: '#050001',
          charcoal: '#171717',
          warmwhite: '#EFECEB',
          gray: '#A59B9C',
          lightgray: '#D8CFCF',
        },
        obsidian: {
          950: '#090909',
          900: '#111111',
          850: '#171717',
          800: '#1F1F1F',
          700: '#2A2A2A',
        },
        platinum: {
          50: '#F7F4EE',
          100: '#EDE9E1',
          200: '#D6D2CA',
          400: '#8C8C8C',
          500: '#666666',
        }
      },
      boxShadow: {
        'coke-glow': '0 0 30px rgba(244, 0, 9, 0.45)',
        'coke-glow-sm': '0 0 15px rgba(244, 0, 9, 0.3)',
        'tactile-coke': '0 8px 24px rgba(244, 0, 9, 0.35), 0 2px 4px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.4), inset 0 -2px 0 rgba(0,0,0,0.3)',
        'tactile-key': '0 4px 8px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15), inset 0 -1px 0 rgba(0,0,0,0.8)',
        'recessed-well': 'inset 0 3px 8px rgba(0,0,0,0.9), inset 0 1px 2px rgba(0,0,0,0.7), 0 1px 0 rgba(255,255,255,0.05)',
      },
      letterSpacing: {
        'monumental': '0.22em',
        'editorial': '0.08em',
      }
    },
  },
  plugins: [],
}
