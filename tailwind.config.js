/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'sans-serif'] },
      colors: {
        navy: '#1E1B4B',
        canvas: '#F4F6FB',
        brand: {
          DEFAULT: '#6D28D9',
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#5B21B6',
          800: '#4C1D95',
        },
        indigoBrand: '#4F46E5',
        accent: '#A855F7',
        line: '#EAEEF6',
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(79, 70, 229, 0.05), 0 1px 3px rgba(30, 27, 75, 0.04)',
        glow: '0 8px 24px -4px rgba(109, 40, 217, 0.28)',
      },
    },
  },
  plugins: [],
};
