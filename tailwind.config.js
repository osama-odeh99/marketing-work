/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './context/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#090a0f',
        surface: '#12141c',
        'surface-subtle': '#181b26',
        'surface-border': '#262a3b',
        primary: {
          DEFAULT: '#9333ea',
          foreground: '#ffffff',
          hover: '#a855f7'
        },
        secondary: {
          DEFAULT: '#06b6d4',
          foreground: '#ffffff',
          hover: '#22d3ee'
        },
        accent: {
          DEFAULT: '#ec4899',
          foreground: '#ffffff'
        },
        muted: {
          DEFAULT: '#64748b',
          foreground: '#94a3b8'
        }
      },
      fontFamily: {
        sans: ['var(--font-cairo)', 'var(--font-outfit)', 'Inter', 'sans-serif'],
        display: ['var(--font-cairo)', 'var(--font-outfit)', 'sans-serif'],
      },
      boxShadow: {
        'glow-primary': '0 0 25px -5px rgba(147, 51, 234, 0.3)',
        'glow-secondary': '0 0 25px -5px rgba(6, 182, 212, 0.3)',
        'glow-accent': '0 0 25px -5px rgba(236, 72, 153, 0.3)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)'
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-in-out forwards',
        'slide-up': 'slideUp 0.4s ease-out forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.8' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(15px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
