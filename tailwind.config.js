export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        theme: {
          bg: 'var(--jf-bg)',
          surface: 'var(--jf-surface)',
          card: 'var(--jf-card)',
          accent: 'var(--jf-accent)',
          secondary: 'var(--jf-secondary)',
          accentText: 'var(--jf-accent-text)',
        },
      },
    },
  },
  plugins: [],
};
