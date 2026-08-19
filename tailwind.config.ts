import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#EEF4FA', 100: '#D6E4F2', 200: '#AEC8E2', 300: '#7BA3CD',
          400: '#4B7DB4', 500: '#2A6299', 600: '#1B4A7A', 700: '#144063',
          800: '#0E2E4C', 900: '#0A2138', 950: '#061726',
        },
        solar: { 300: '#FFE3A3', 400: '#FFD166', 500: '#F7B733', 600: '#E09B1F', 700: '#B87B12' },
        ember: { 400: '#F2954E', 500: '#E87A2C', 600: '#CE651C', 700: '#A64F13' },
        cream: { DEFAULT: '#FAF6EF', 100: '#F3EDE2', 200: '#E7DDCC' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { tightest: '-0.045em' },
      boxShadow: {
        glow: '0 0 60px -12px rgba(247,183,51,0.55)',
        lift: '0 24px 60px -20px rgba(6,23,38,0.45)',
        card: '0 2px 8px -2px rgba(6,23,38,0.08), 0 12px 32px -12px rgba(6,23,38,0.16)',
      },
      backgroundImage: {
        'mesh-navy':
          'radial-gradient(60% 80% at 12% 10%, rgba(42,98,153,0.55) 0%, transparent 60%), radial-gradient(50% 70% at 88% 18%, rgba(247,183,51,0.22) 0%, transparent 62%), radial-gradient(70% 90% at 50% 110%, rgba(232,122,44,0.20) 0%, transparent 60%)',
      },
      keyframes: {
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-12px)' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
        pulseRing: { '0%': { transform: 'scale(.85)', opacity: '.7' }, '100%': { transform: 'scale(1.6)', opacity: '0' } },
        dash: { to: { strokeDashoffset: '-1000' } },
        rise: { from: { opacity: '0', transform: 'translateY(0.55em)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        float: 'float 7s ease-in-out infinite',
        shimmer: 'shimmer 3.5s linear infinite',
        marquee: 'marquee 38s linear infinite',
        pulseRing: 'pulseRing 2.4s ease-out infinite',
        dash: 'dash 14s linear infinite',
        rise: 'rise 0.85s cubic-bezier(0.21,0.65,0.32,1) both',
      },
    },
  },
  plugins: [],
};
export default config;
