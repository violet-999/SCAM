/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // CRITICAL: Must match your file structure
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          lime: '#B8F279',
          dark: '#174D2B',
          light: '#DDF6C2',
        },
        app: {
          bg: '#F4F5F3',
          card: '#FFFFFF',
          textMain: '#151515',
          textMuted: '#858585',
          border: '#EEEEEE',
        },
        status: {
          success: '#2D9B57',
          error: '#D9534F',
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Manrope', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'card': '0 8px 30px -4px rgba(0, 0, 0, 0.03)',
      },
      borderRadius: {
        '4xl': '2rem',
      }
    },
  },
  plugins: [],
}