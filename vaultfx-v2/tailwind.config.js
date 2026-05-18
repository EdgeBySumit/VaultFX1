/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vault: {
          dark: '#0a0d14',
          purple: '#8b5cf6',
          blue: '#3b82f6',
        }
      },
      backgroundImage: {
        'vault-gradient': 'linear-gradient(to right, #8b5cf6, #3b82f6)',
      }
    },
  },
  plugins: [],
}