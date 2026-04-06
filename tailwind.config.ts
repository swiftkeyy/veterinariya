import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#f5fbfb',
        ink: '#0a1720',
        muted: '#5d6c77',
        line: '#dbe8e7',
        brand: {
          50: '#eefaf5',
          100: '#daf5eb',
          200: '#b8ead9',
          500: '#1f9d74',
          600: '#187d5c',
          700: '#125e46'
        },
        trust: {
          500: '#4a83ff',
          600: '#315ed0'
        },
        surface: '#ffffff',
        danger: '#b93838',
        success: '#157347'
      },
      boxShadow: {
        soft: '0 20px 60px rgba(15, 23, 32, 0.08)',
        card: '0 12px 30px rgba(15, 23, 32, 0.06)'
      }
    }
  },
  plugins: []
};

export default config;
