/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-display)', 'cursive'],
        body: ['var(--font-body)', 'sans-serif'],
      },
      colors: {
        neon: { pink: '#FF2D78', cyan: '#00F5FF', gold: '#FFD700', green: '#39FF14', purple: '#BF5FFF', orange: '#FF6B00' },
        dark: { 950: '#050508', 900: '#0A0A0F', 800: '#111118', 700: '#1A1A24', 600: '#242430' },
      },
      animation: {
        flicker: 'flicker 3s infinite',
      },
      keyframes: {
        flicker: { '0%,100%': { opacity: '1' }, '93%': { opacity: '0.8' }, '96%': { opacity: '0.7' } },
      },
      boxShadow: { 'neon-pink': '0 0 20px #FF2D78, 0 0 40px #FF2D78' },
    },
  },
  plugins: [],
};
