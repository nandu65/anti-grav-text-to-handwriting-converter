/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef0ff',
          100: '#e0e3ff',
          500: '#474bff',
          600: '#383bd9',
          700: '#2b2eb3'
        },
        ink: {
          darkBlack: '#000000',
          lightBlack: '#26274b',
          darkBlue: '#000f55',
          lightBlue: '#011b96',
          darkRed: '#8c0e19',
          lightRed: '#bb1422'
        }
      },
      fontFamily: {
        sans: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
