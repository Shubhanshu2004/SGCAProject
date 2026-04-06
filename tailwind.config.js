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
        primary: '#4F46E5',
        'primary-dark': '#4338CA',
        'primary-foreground': '#F8FAFC',
        secondary: '#64748B',
        accent: '#F59E0B',
        muted: '#F1F5F9',
        background: '#F8FAFC',
        'background-dark': '#0F172A',
        foreground: '#1E293B',
        'text-muted': '#64748B',
        success: '#10B981',
        warning: '#F59E0B',
        danger: '#EF4444',
        info: '#0EA5E9',
        'critical-row': '#FEF2F2',
        'warning-soft': '#FFEDD5',
        'pending-bg': '#FEF3C7',
        'inrepair-bg': '#DBEAFE',
        'resolved-bg': '#D1FAE5',
        'billed-bg': '#E0E7FF',
      },
      borderRadius: {
        lg: '0.625rem',
      },
    },
  },
  plugins: [],
};
