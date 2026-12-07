/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: {
          50: '#1a1a2e',
          100: '#161625',
          200: '#12121f',
          300: '#0e0e1a',
          400: '#0a0a15',
          500: '#060610',
          600: '#05050d',
          700: '#04040a',
          800: '#030307',
          900: '#020205',
          950: '#010103',
        },
        charcoal: {
          50: '#f5f6fa',
          100: '#e5e7f0',
          200: '#c9ccda',
          300: '#aeb3c6',
          400: '#8d93aa',
          500: '#141421',
          600: '#10101a',
          700: '#0c0c13',
          800: '#08080d',
          900: '#040406',
        },
        electric: {
          purple: '#a855f7',
          violet: '#8b5cf6',
          indigo: '#6366f1',
          blue: '#3b82f6',
          pink: '#ec4899',
        },
        glow: {
          purple: 'rgba(168, 85, 247, 0.3)',
          violet: 'rgba(139, 92, 246, 0.3)',
          indigo: 'rgba(99, 102, 241, 0.3)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Cal Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(168, 85, 247, 0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(168, 85, 247, 0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-gradient': 'linear-gradient(135deg, #060610 0%, #12121f 50%, #0a0a15 100%)',
      },
    },
  },
  plugins: [],
}