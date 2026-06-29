/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Surfaces — near-black, layered
        ink: {
          900: '#08090a', // app background
          800: '#0c0d0f', // base panels
          700: '#111316', // raised panels
          600: '#16181c', // hover / inputs
          500: '#1c1f24',
        },
        line: {
          DEFAULT: 'rgba(255,255,255,0.08)',
          strong: 'rgba(255,255,255,0.14)',
        },
        accent: {
          DEFAULT: '#6366f1',
          soft: '#818cf8',
          glow: 'rgba(99,102,241,0.16)',
        },
        // Status palette — muted, premium
        ok: '#3fb950',
        progress: '#d8a531',
        risk: '#f0533f',
        pending: '#8b949e',
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      boxShadow: {
        panel: '0 1px 0 0 rgba(255,255,255,0.04) inset, 0 8px 30px -12px rgba(0,0,0,0.6)',
        modal: '0 24px 80px -20px rgba(0,0,0,0.8)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'translateY(8px) scale(0.985)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.18s ease-out',
        'scale-in': 'scale-in 0.18s cubic-bezier(0.16,1,0.3,1)',
      },
    },
  },
  plugins: [],
}
