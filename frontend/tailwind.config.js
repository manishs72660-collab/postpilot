export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'] },
      colors: { ink: '#14213d', paper: '#eceff3', brand: { DEFAULT: '#0e8f7e', dark: '#0a6f62', soft: '#d7f0ec' } },
    },
  },
  plugins: [],
};
