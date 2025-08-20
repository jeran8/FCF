/**
 * Tailwind CSS configuration
 *
 * This file defines the content paths for purging unused classes and extends
 * the default theme with a custom NVIDIA‑like green and a default sans font.
 */
module.exports = {
  content: [
    './views/**/*.html',
    './public/js/**/*.js'
  ],
  theme: {
    extend: {
      colors: {
        'nvidia-green': '#76B900'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif']
      }
    }
  },
  plugins: []
};