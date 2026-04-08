/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#EBF2FA', 100: '#C8DCEF', 200: '#91B9DF', 300: '#5A96CF',
          400: '#2E75B6', 500: '#1F4E79', 600: '#183D5E', 700: '#112C44',
          800: '#0B1C2B', 900: '#050E16',
        },
        accent: { DEFAULT: '#2E75B6', light: '#5A96CF', dark: '#1F4E79' },
        success: '#27AE60', warning: '#F39C12', danger: '#E74C3C',
        surface: { DEFAULT: '#FFFFFF', 50: '#F8FAFC', 100: '#F1F5F9' },
      },
      fontFamily: {
        display: ['"Be Vietnam Pro"', 'sans-serif'],
        body: ['"Be Vietnam Pro"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      borderRadius: { xl: '1rem', '2xl': '1.5rem', '3xl': '2rem' },
      boxShadow: {
        card: '0 2px 16px rgba(31,78,121,0.08)',
        elevated: '0 8px 32px rgba(31,78,121,0.12)',
        glow: '0 0 24px rgba(46,117,182,0.25)',
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'slide-in-right': 'slideInRight 0.3s ease-out',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        shimmer: 'shimmer 1.5s infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { transform: 'translateY(20px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        slideInRight: { from: { transform: 'translateX(20px)', opacity: '0' }, to: { transform: 'translateX(0)', opacity: '1' } },
        pulseSoft: { '0%,100%': { opacity: '1' }, '50%': { opacity: '.6' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
    },
  },
  plugins: [],
};
