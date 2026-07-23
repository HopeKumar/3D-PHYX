/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        phyx: {
          dark: '#030f1e',
          blue: '#0a2e5c',
          bright: '#0f5298',
          sky: '#00d2ff',
          cyan: '#70e000',
          cyanGlow: '#00e5ff',
          lightBlue: '#e0f2fe',
        }
      },
      fontFamily: {
        sans: ['Space Grotesk', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['Space Mono', 'JetBrains Mono', 'monospace'],
        display: ['Orbitron', 'Space Grotesk', 'sans-serif']
      },
      backgroundImage: {
        'blueprint-grid': "radial-gradient(circle, rgba(0, 229, 255, 0.15) 1px, transparent 1px)",
      },
      animation: {
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
        'float-slow': 'floatSlow 8s ease-in-out infinite',
        'ray-shine': 'rayShine 10s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', filter: 'drop-shadow(0 0 15px rgba(0, 229, 255, 0.4))' },
          '50%': { opacity: '1', filter: 'drop-shadow(0 0 25px rgba(0, 229, 255, 0.8))' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-12px) rotate(1deg)' },
        },
        rayShine: {
          '0%, 100%': { opacity: '0.4', transform: 'scale(1) rotate(0deg)' },
          '50%': { opacity: '0.7', transform: 'scale(1.05) rotate(2deg)' },
        }
      }
    },
  },
  plugins: [],
}
