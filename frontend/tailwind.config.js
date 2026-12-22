/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        carbon: {
          bg: '#1A1A1A',
          surface: '#2B2A29',
          panel: '#454443',
          border: '#545352',
          hover: '#5C5A58',
        },
        brand: {
          primary: '#2563EB',
          primaryHover: '#3B82F6',
          teal: '#14B8A6',
          tealLight: '#2DD4BF',
          emerald: '#10B981',
          rose: '#E11D48',
          violet: '#8B5CF6',
        },
      },
    },
  },
  plugins: [],
};
