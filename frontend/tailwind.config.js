/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#0B0D17', // Midnight Background
        surface: 'rgba(255, 255, 255, 0.05)', // Glassmorphic Surface
        surfaceHov: 'rgba(255, 255, 255, 0.08)',
        primary: '#4ade80',  // Vibrant Green
        secondary: '#60a5fa', // Soft Blue
        accent: '#f472b6',    // Soft Pink
        textMain: '#f8fafc',
        textMuted: '#94a3b8',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
