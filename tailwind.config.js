/** @type {import('tailwindcss').Config} */
module.exports = {
  // `class` is required. NativeWind's web runtime sets the color scheme when the
  // CSS loads, and the default `media` mode throws instead of rendering.
  darkMode: 'class',
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {},
  },
  plugins: [],
};
