import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Mental wellness brand colors - soft pastels
        primary: {
          50: '#fef7ff',
          100: '#fdecff',
          200: '#fad8ff',
          300: '#f5b8ff',
          400: '#ed88ff',
          500: '#e056fd',
          600: '#d035f0',
          700: '#b825d4',
          800: '#9821ad',
          900: '#7f1d8b',
          950: '#570a5c',
        },
        secondary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#bae6fd',
          300: '#7dd3fc',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
          950: '#082f49',
        },
        // Mood-based colors
        happy: {
          50: '#fefce8',
          100: '#fef3c7',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
        },
        calm: {
          50: '#ecfdf5',
          100: '#d1fae5',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
        },
        sad: {
          50: '#f8fafc',
          100: '#f1f5f9',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
        },
        anxious: {
          50: '#fef2f2',
          100: '#fee2e2',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
        excited: {
          50: '#fff7ed',
          100: '#ffedd5',
          400: '#fb923c',
          500: '#f97316',
          600: '#ea580c',
        },
        angry: {
          50: '#fef2f2',
          100: '#fee2e2',
          400: '#f87171',
          500: '#ef4444',
          600: '#dc2626',
        },
        peaceful: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
        },
        stressed: {
          50: '#faf5ff',
          100: '#f3e8ff',
          400: '#c084fc',
          500: '#a855f7',
          600: '#9333ea',
        },
        // Accessibility colors
        surface: {
          light: '#ffffff',
          dark: '#1a1a1a',
        },
        text: {
          primary: {
            light: '#1f2937',
            dark: '#f9fafb',
          },
          secondary: {
            light: '#6b7280',
            dark: '#d1d5db',
          },
        }
      },
      fontFamily: {
        pixel: ['JetBrains Mono', 'Courier New', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'xs': ['0.75rem', { lineHeight: '1rem' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem' }],
        'base': ['1rem', { lineHeight: '1.5rem' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
        // Accessibility font sizes
        'a11y-sm': ['0.9375rem', { lineHeight: '1.375rem' }],
        'a11y-base': ['1.125rem', { lineHeight: '1.75rem' }],
        'a11y-lg': ['1.3125rem', { lineHeight: '2rem' }],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderRadius: {
        'pixel': '0',
        'soft': '0.75rem',
        'comic': '1.5rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'bounce-gentle': 'bounceGentle 0.6s ease-in-out',
        'pulse-slow': 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 3s ease-in-out infinite',
        'mood-shift': 'moodShift 0.8s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideDown: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-4px)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        moodShift: {
          '0%': { transform: 'scale(1)', opacity: '1' },
          '50%': { transform: 'scale(1.05)', opacity: '0.8' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      backdropBlur: {
        'xs': '2px',
      },
      screens: {
        'xs': '375px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [
    // Custom plugin for mood-based utilities
    function({ addUtilities }: any) {
      const newUtilities = {
        '.mood-happy': {
          '--mood-bg': '#fef3c7',
          '--mood-text': '#92400e',
          '--mood-accent': '#f59e0b',
        },
        '.mood-calm': {
          '--mood-bg': '#d1fae5',
          '--mood-text': '#065f46',
          '--mood-accent': '#10b981',
        },
        '.mood-sad': {
          '--mood-bg': '#f1f5f9',
          '--mood-text': '#334155',
          '--mood-accent': '#64748b',
        },
        '.mood-anxious': {
          '--mood-bg': '#fee2e2',
          '--mood-text': '#991b1b',
          '--mood-accent': '#ef4444',
        },
        '.mood-excited': {
          '--mood-bg': '#ffedd5',
          '--mood-text': '#9a3412',
          '--mood-accent': '#f97316',
        },
        '.mood-angry': {
          '--mood-bg': '#fee2e2',
          '--mood-text': '#991b1b',
          '--mood-accent': '#ef4444',
        },
        '.mood-peaceful': {
          '--mood-bg': '#e0f2fe',
          '--mood-text': '#0c4a6e',
          '--mood-accent': '#0ea5e9',
        },
        '.mood-stressed': {
          '--mood-bg': '#f3e8ff',
          '--mood-text': '#581c87',
          '--mood-accent': '#a855f7',
        },
        '.comic-shadow': {
          'box-shadow': '4px 4px 0px 0px rgba(0, 0, 0, 0.1)',
        },
        '.pixel-border': {
          'image-rendering': 'pixelated',
          'image-rendering': '-moz-crisp-edges',
          'image-rendering': 'crisp-edges',
        },
        '.glass-morphism': {
          'backdrop-filter': 'blur(10px)',
          'background': 'rgba(255, 255, 255, 0.1)',
          'border': '1px solid rgba(255, 255, 255, 0.2)',
        },
      }
      addUtilities(newUtilities)
    }
  ],
}

export default config