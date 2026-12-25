/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Taken from the relief drawing on the home page, plus the vermilion powder
      // (sindoor) that worshippers put on the stones.
      colors: {
        stone: '#E6ECE8',
        sheet: '#F6F8F7',
        ink: '#14262E',
        mute: '#465C65',
        line: '#B4C4C0',
        valley: '#8FB3AE',
        river: '#175A66',
        deep: '#0F424D',
        turmeric: '#F0B32E',
        sindoor: '#C4301C',
      },
      fontFamily: {
        display: ['Eczar', 'Georgia', 'serif'],
        sans: ['Mukta', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
