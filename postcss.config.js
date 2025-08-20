/**
 * PostCSS configuration
 *
 * This file configures PostCSS to use Tailwind CSS and autoprefixer. When
 * running the Tailwind CLI, these plugins will automatically process
 * your CSS and add vendor prefixes where needed.
 */
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {}
  }
};