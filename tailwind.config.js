export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        ocean: {
          950: '#070F1B',
          900: '#0B1626',
          850: '#0F1E33',
          800: '#152742',
          700: '#1E3659',
          cyan: '#00B4D8',
          aqua: '#38BDF8',
        },
      },
    },
  },
  plugins: [],
};
