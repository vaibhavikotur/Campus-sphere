/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Light Navy Theme mapped to semantic tokens for full consistency
        peach: {
          DEFAULT: '#EBF1F8', // Main light navy-mist canvas
          soft: '#E3ECF6', // Soft active pill / inset surface
          muted: '#D5E2F1', // Hover inset
          border: '#CFDDED', // Crisp cool navy border
          deep: '#2E5B9A', // Accent steel-navy
        },
        cream: {
          DEFAULT: '#FFFFFF', // Crisp floating white cards
          pure: '#F8FBFF', // Subtle cool input tint
          sidebar: '#F4F8FD', // Floating airy sidebar
        },
        ink: {
          DEFAULT: '#16233B', // Deep navy primary buttons, headings & banners
          hover: '#223557', // Navy hover
          soft: '#43536B', // Body secondary
          muted: '#5F718A', // Muted labels
          subtle: '#8696AC', // Placeholders
        },
        pastel: {
          coralBg: '#E6F0FC',
          coral: '#245294',
          mintBg: '#E2F4F0',
          mint: '#1C7765',
          amberBg: '#EEF2FA',
          amber: '#31548C',
          lavenderBg: '#E8ECFC',
          lavender: '#3B4DB8',
        },
      },
      boxShadow: {
        card: '0 10px 28px -8px rgba(22, 35, 59, 0.11), 0 3px 8px -2px rgba(22, 35, 59, 0.05)',
        cardHover:
          '0 22px 44px -12px rgba(22, 35, 59, 0.18), 0 8px 18px -6px rgba(22, 35, 59, 0.08)',
        floating:
          '0 24px 50px -14px rgba(22, 35, 59, 0.22), 0 8px 20px -8px rgba(22, 35, 59, 0.10)',
        modal: '0 30px 70px -12px rgba(22, 35, 59, 0.30)',
        floatBtn: '0 12px 24px -6px rgba(22, 35, 59, 0.38)',
      },
    },
  },
  plugins: [],
};
