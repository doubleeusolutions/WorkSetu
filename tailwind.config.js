/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          light: '#EFF6FF',
        },
        navy: '#0F172A',
        secondary: {
          green: '#16A34A',
          bg: '#DCFCE7',
        },
        accent: {
          orange: '#F97316',
        },
        surface: {
          bg: '#F8FAFC',
          card: '#FFFFFF',
        },
        ink: {
          primary: '#0F172A',
          secondary: '#64748B',
        },
        border: '#E2E8F0',
        danger: '#DC2626',
      },
      fontFamily: {
        sans: [
          'Inter',
          'Noto Sans Malayalam',
          'Noto Sans Devanagari',
          'Noto Sans Bengali',
          'Noto Sans Oriya',
          'Noto Sans Tamil',
          'system-ui',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: '16px',
        btn: '12px',
      },
      maxWidth: {
        container: '1280px',
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.06), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        elevated: '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 4px 10px -6px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
};
