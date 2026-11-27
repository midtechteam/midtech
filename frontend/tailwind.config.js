/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4ff',
          100: '#dbe4ff',
          200: '#bac8ff',
          300: '#91a7ff',
          400: '#748ffc',
          500: '#4c6ef5',
          600: '#3b5bdb',
          700: '#1a1f4e',
          800: '#141937',
          900: '#0d1025',
        },
        electric: {
          50: '#e6f0ff',
          100: '#cce0ff',
          200: '#99c2ff',
          300: '#66a3ff',
          400: '#3385ff',
          500: '#1a6dff',
          600: '#0066ff',
          DEFAULT: '#1a6dff',
        },
        'mid-blue': {
          DEFAULT: '#2563eb',
          light: '#3b82f6',
          dark: '#1d4ed8',
        },
        'mid-navy': {
          DEFAULT: '#0f172a',
          light: '#1e293b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontSize: {
        'hero': ['3.5rem', { lineHeight: '1.15', fontWeight: '700' }],
        'hero-mobile': ['2rem', { lineHeight: '1.2', fontWeight: '700' }],
      },
      maxWidth: {
        'hero-text': '520px',
      },
    },
  },
  plugins: [],
};
