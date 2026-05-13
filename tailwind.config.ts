import type { Config } from 'tailwindcss'

export default {
  content: [
    './components/**/*.{js,vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary:   '#0D1E3A',
          secondary: '#1A3060',
          accent:    '#C8D0E0',
          light:     '#F5F7FA',
          dark:      '#0A1628',
          white:     '#FFFFFF',
          pale:      '#EEF1F6',
        },
      },
      fontFamily: {
        display: ['"Cinzel"', 'serif'],
        body:    ['"Raleway"', 'sans-serif'],
        accent:  ['"Cormorant Garamond"', 'serif'],
      },
    },
  },
  plugins: [],
} satisfies Config
