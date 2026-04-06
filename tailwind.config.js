/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './pages/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#7C3AED',
        'primary-foreground': '#FFF7FB',
        secondary: '#5B21B6',
        accent: '#FB7185',
        muted: '#F3E8FF',
        background: '#FFF7FB',
        foreground: '#1F1235',
      },
      borderRadius: {
        lg: '0.625rem',
      },
    },
  },
  plugins: [],
};
