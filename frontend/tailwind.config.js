/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['"Inter Variable"', 'system-ui', 'sans-serif'], display: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'] },
      colors: {
        night: { 950: '#060b24', 900: '#0b1437', 800: '#101c4a', 700: '#1a2a66', 600: '#27398a' },
        sky2: { 50: '#eef6ff', 100: '#dcecff', 200: '#b9daff', 300: '#8cc3ff', 400: '#5aa7ff', 500: '#3b8bff' },
        violet2: { 100: '#ece7ff', 300: '#b3a0ff', 400: '#9a82ff', 500: '#7c5cff', 600: '#6742f0' },
        app: 'rgb(var(--bg) / <alpha-value>)', card: 'rgb(var(--card) / <alpha-value>)', soft: 'rgb(var(--soft) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)', main: 'rgb(var(--text) / <alpha-value>)', muted: 'rgb(var(--muted) / <alpha-value>)',
        brand: 'rgb(var(--brand) / <alpha-value>)',
      },
      boxShadow: { soft: '0 1px 2px rgb(11 20 55 / .05), 0 8px 24px -12px rgb(11 20 55 / .12)', pop: '0 20px 50px -20px rgb(11 20 55 / .35)' },
      keyframes: { up: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'none' } }, pop: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'none' } }, float: { '0%,100%': { transform: 'translate3d(0,0,0) scale(1)' }, '50%': { transform: 'translate3d(0,-22px,0) scale(1.06)' } }, glow: { '0%,100%': { boxShadow: '0 0 0 0 rgb(255 255 255 / .45)' }, '50%': { boxShadow: '0 0 0 10px rgb(255 255 255 / 0)' } }, shine: { '0%': { transform: 'translateX(-120%) skewX(-18deg)' }, '60%,100%': { transform: 'translateX(320%) skewX(-18deg)' } }, wiggle: { '0%,100%': { transform: 'rotate(-8deg) scale(1)' }, '50%': { transform: 'rotate(8deg) scale(1.15)' } } },
      animation: { up: 'up .5s cubic-bezier(.2,.7,.2,1) both', pop: 'pop .2s ease both', float: 'float 8s ease-in-out infinite', 'float-slow': 'float 12s ease-in-out infinite reverse', glow: 'glow 2.4s ease-out infinite', shine: 'shine 4.5s ease-in-out infinite', wiggle: 'wiggle 1.4s ease-in-out infinite' },
    },
  },
  plugins: [],
}
