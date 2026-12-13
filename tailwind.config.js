/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fdfaf1',
          100: '#faf0d7',
          200: '#f3dea8',
          300: '#eac670',
          400: '#dfb040',
          500: '#c99322',
          600: '#a97412',
          700: '#85570d',
          800: '#6c4511',
          900: '#5a3913',
        },
        velvet: {
          50: '#fdf2f4',
          100: '#fce7eb',
          600: '#881d34',
          700: '#6d1529',
          800: '#581222',
          900: '#420d19',
        },
        ivory: {
          50: '#fffdf8',
          100: '#fbf6ea',
          200: '#f3ead5',
        },
        obsidian: {
          800: '#241c14',
          900: '#19130d',
          950: '#100c08',
        },
      },
    },
  },
  plugins: [],
};
