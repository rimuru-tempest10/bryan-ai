/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/renderer/**/*.{html,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Bryan AI design tokens
        'bg-base':    '#0E0E10',
        'bg-panel':   '#1A1A1F',
        'bg-hover':   '#22222A',
        'border':     '#2A2A32',
        'accent':     '#C8B8FF',
        'accent-dim': '#8B7ACC',
        'text-base':  '#F0EEF8',
        'text-muted': '#8A8898',
        'text-faint': '#4A4A58',
        'success':    '#6EE7B7',
        'warning':    '#FCD34D',
        'danger':     '#F87171',
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'accent-glow': '0 0 0 2px rgba(200, 184, 255, 0.4)',
        'panel':       '0 4px 24px rgba(0,0,0,0.4)',
      },
    },
  },
  plugins: [],
};
