/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        beige: {
          warm: '#F5F0E8',
          light: '#E8DED0',
          50: '#FAF8F5',
          100: '#F5F0E8',
          200: '#E8DED0',
          300: '#D8CCA8',
          400: '#C7B896',
        },
        brown: {
          rich: '#6B4F3A',
          dark: '#3E3026',
          // Adjusted to #584637 for strong WCAG AA/AAA contrast (> 5.5:1 ratio) against #F5F0E8 and #FFFFFF
          muted: '#584637',
          light: '#8F7866',
          hover: '#523A28',
          surface: '#FDFBF7',
        },
        earthen: {
          sage: '#3B523F',
          terracotta: '#8C3D2B',
          sand: '#EFE7DA',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(62, 48, 38, 0.05), 0 1px 2px -1px rgba(62, 48, 38, 0.03)',
        card: '0 4px 16px -2px rgba(62, 48, 38, 0.08), 0 2px 6px -2px rgba(62, 48, 38, 0.04)',
        hover: '0 12px 28px -4px rgba(62, 48, 38, 0.12), 0 4px 10px -2px rgba(62, 48, 38, 0.05)',
      },
    },
  },
  plugins: [],
};
