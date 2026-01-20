
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./App.tsx",
    "./index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#B08B4F',
          light: '#D4AF74',
          dark: '#8C6C3A',
        },
        onyx: {
          DEFAULT: '#111111',
          dark: '#000000',
          border: '#1A1A1A',
        },
        bone: {
          DEFAULT: '#E3DCC3',
          dark: '#D1C8AD',
        },
        cream: {
          primary: '#EDE6D6',
          secondary: '#AFAF99',
        }
      },
      fontFamily: {
        serif: ['Lora', 'serif'],
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
