/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#0f6e45',
          dark:    '#14532d',
          light:   '#d1fae5',
        },
        risk: {
          low:      '#16a34a',
          moderate: '#d97706',
          high:     '#dc2626',
        },
      },
      keyframes: {
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(8px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        typingBounce: {
          '0%, 80%, 100%': { transform: 'translateY(0)' },
          '40%':           { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        'fade-up':  'fadeUp 0.25s ease',
        'bounce-1': 'typingBounce 0.9s infinite',
        'bounce-2': 'typingBounce 0.9s infinite 0.15s',
        'bounce-3': 'typingBounce 0.9s infinite 0.3s',
      },
    },
  },
  plugins: [],
}
