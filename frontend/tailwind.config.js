/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        moto: {
          bg: '#0A0D14',
          'bg-secondary': '#101722',
          surface: '#151C27',
          'surface-hover': '#1C2636',
          text: '#F5F5F5',
          muted: '#9CA3AF',
          accent: '#FF5722',
          'accent-hover': '#E64A19',
          border: 'rgba(255, 255, 255, 0.12)',
        }
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'accent-glow': '0 0 25px rgba(255, 87, 34, 0.25)',
        'accent-glow-lg': '0 0 45px rgba(255, 87, 34, 0.35)',
        'card-subtle': '0 10px 30px -10px rgba(0, 0, 0, 0.5)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      }
    },
  },
  plugins: [],
}
