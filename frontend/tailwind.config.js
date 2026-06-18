/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  safelist: [
    'bg-ckb-teal', 'bg-ckb-teal-dark', 'bg-ckb-teal-mid', 'bg-ckb-teal-light', 'bg-ckb-teal-pale',
    'bg-ckb-dark', 'bg-ckb-dark-2', 'bg-ckb-gray', 'bg-ckb-gray-dark',
    'text-ckb-teal', 'text-ckb-teal-dark', 'text-ckb-teal-mid', 'text-ckb-teal-light',
    'text-ckb-dark', 'text-ckb-dark-2',
    'border-ckb-teal', 'border-ckb-teal-dark',
    'hover:bg-ckb-teal', 'hover:bg-ckb-teal-dark', 'hover:bg-ckb-teal-pale',
    'hover:text-ckb-teal', 'hover:border-ckb-teal',
    'focus:border-ckb-teal', 'accent-ckb-teal',
    'shadow-teal', 'shadow-teal-sm',
  ],
  theme: {
    extend: {
      colors: {
        ckb: {
          // === Warna Asli CKB (dari logo & website ckb.co.id) ===
          teal:       '#006766',   // Primary — logo & brand utama
          'teal-dark':'#004F4E',   // Hover / pressed
          'teal-mid': '#007F7E',   // Medium accent
          'teal-light':'#00A89A',  // Light accent / highlight
          'teal-pale': '#E6F4F3',  // Pale teal background
          dark:       '#061922',   // Subtitle, footer (almost black navy)
          'dark-2':   '#0E2433',   // Secondary dark
          gray:       '#F0F3F5',   // Page background
          'gray-dark':'#E4E8EC',   // Border, dividers
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'teal': '0 4px 14px 0 rgba(0,103,102,0.25)',
        'teal-sm': '0 2px 8px 0 rgba(0,103,102,0.15)',
      },
    },
  },
  plugins: [],
};
