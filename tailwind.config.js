/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: { dark: '#231810', light: '#E5F9F2' },
        accent: { DEFAULT: '#C4F0E4', dark: '#1A5C38', rgb: '196,240,228' },
        gold: '#C9A96E',
        cream: '#EDE8DF',
        muted: { dark: '#8a7a70', light: '#4a6b5a' },
        border: {
          dark: 'rgba(196,240,228,0.1)',
          light: 'rgba(26,92,56,0.12)',
        },
      },
      fontFamily: {
        aboreto: ['Aboreto', 'serif'],
        arimo: ['Arimo', 'sans-serif'],
        inter: ['Arimo', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
