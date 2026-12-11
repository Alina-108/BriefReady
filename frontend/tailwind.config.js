/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Montserrat', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#7C6CE0',
          600: '#6D5BD0',
          700: '#5B48BE',
          800: '#49389D',
          900: '#392B7A',
        },
        surface: {
          DEFAULT: '#F9F9FC',
          card: '#FFFFFF',
          subtle: '#F4F3F8',
        },
        ink: {
          DEFAULT: '#1E2433',
          secondary: '#475569',
          muted: '#64748B',
        },
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(30, 36, 51, 0.04), 0 1px 2px -1px rgba(30, 36, 51, 0.03)',
        card: '0 4px 16px -4px rgba(30, 36, 51, 0.06), 0 1px 3px 0 rgba(30, 36, 51, 0.03)',
      },
    },
  },
  plugins: [],
};
