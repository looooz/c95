/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        terminal: {
          bg: 'var(--color-bg)',
          panel: 'var(--color-panel)',
          border: 'var(--color-border)',
          text: 'var(--color-text)',
          textDim: 'var(--color-text-dim)',
          accent: 'var(--color-accent)',
          purple: 'var(--color-purple)',
          cyan: 'var(--color-cyan)',
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'scanline': 'scanline 6s linear infinite',
        'blink': 'blink 1s step-end infinite',
        'typewriter': 'typewriter 2s steps(40) forwards',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 5px var(--color-text), 0 0 10px var(--color-text)' },
          '50%': { boxShadow: '0 0 20px var(--color-text), 0 0 30px var(--color-text)' },
        },
        'scanline': {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        'blink': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
