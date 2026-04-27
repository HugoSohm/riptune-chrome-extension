/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./popup.html",
    "./popup.js",
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0a0f1c',
        'bg-2': '#0f1629',
        'bg-card': 'rgba(255, 255, 255, 0.04)',
        'bg-card-hover': 'rgba(255, 255, 255, 0.07)',
        border: 'rgba(255, 255, 255, 0.08)',
        'border-hover': 'rgba(255, 255, 255, 0.14)',
        text: '#f1f5f9',
        'text-2': '#94a3b8',
        'text-3': 'rgba(255, 255, 255, 0.3)',
        purple: '#a855f7',
        'purple-dim': 'rgba(168, 85, 247, 0.15)',
        'purple-border': 'rgba(168, 85, 247, 0.3)',
        blue: '#3b82f6',
        'blue-dim': 'rgba(59, 130, 246, 0.15)',
        'blue-border': 'rgba(59, 130, 246, 0.3)',
        emerald: '#10b981',
        'emerald-dim': 'rgba(16, 185, 129, 0.15)',
      },
      borderRadius: {
        radius: '12px',
        'radius-sm': '8px',
      },
      transitionTimingFunction: {
        DEFAULT: 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      transitionDuration: {
        DEFAULT: '200ms',
      }
    },
  },
  plugins: [],
}
