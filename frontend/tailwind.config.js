/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        base: {
          bg: 'rgb(var(--color-bg) / <alpha-value>)',
          surface: 'rgb(var(--color-surface) / <alpha-value>)',
          surface2: 'rgb(var(--color-surface2) / <alpha-value>)',
          border: 'rgb(var(--color-border) / <alpha-value>)',
        },
        technical: { DEFAULT: '#3B82F6', dim: '#1E3A8A' },
        hr: { DEFAULT: '#FB923C', dim: '#9A3412' },
        intro: { DEFAULT: '#A78BFA', dim: '#4C1D95' },
        progress: { DEFAULT: '#34D399', dim: '#065F46' },
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(59,130,246,0.45)',
      },
      keyframes: {
        floatY: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.9)', opacity: 0.8 },
          '100%': { transform: 'scale(1.6)', opacity: 0 },
        },
      },
      animation: {
        floatY: 'floatY 4s ease-in-out infinite',
        pulseRing: 'pulseRing 1.8s ease-out infinite',
      },
    },
  },
  plugins: [],
};
