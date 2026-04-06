import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#f7faf9',
        ink: '#0f1720',
        muted: '#5a6b76',
        line: '#dbe5e2',
        brand: {
          50: '#effaf7',
          100: '#d7f3eb',
          500: '#23a17e',
          600: '#1a8567',
          700: '#13644e'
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
      },
      borderRadius: {
        xl2: '1.25rem'
      }
    }
  },
  plugins: []
};

export default config;
