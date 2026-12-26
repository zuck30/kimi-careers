/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./about-us/**/*.html",
    "./land-on/**/*.html",
    "./campus/**/*.html",
    "./social/**/*.html",
    "./assets/js/**/*.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Fusion Pixel 12px Mono zh_hans"', "monospace"]
      }
    }
  },
  plugins: []
};
