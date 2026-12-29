/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          antique: '#C5A059',
          warm: '#D1AF63',
          honey: '#E2B850',
          amber: '#E4A052',
          rose: '#C99B85',
        },
        ivory: {
          heritage: '#FFF6E7',
          welcome: '#FFF7EA',
          traditions: '#FFF5E5',
          reception: '#FFF9EF',
          cream: '#FFF1CE',
        },
        sandstone: {
          DEFAULT: '#D8B993',
          blush: '#DAB4A0',
          warm: '#CBA77C',
        },
        vermilion: {
          temple: '#A82D2D',
          wedding: '#A72B30',
          red: '#A43C32',
        },
        peacock: {
          green: '#174C43',
          teal: '#17675F',
          emerald: '#205B4C',
          sacred: '#416A48',
        },
        maroon: {
          deep: '#581C2C',
          royal: '#651D32',
          plum: '#3C192B',
        },
        haldi: {
          turmeric: '#E7AC24',
          marigold: '#F49B26',
          terracotta: '#A85B35',
        },
        bronze: '#96683D',
        cocoa: '#3E2924',
        champagne: '#F1DEB9',
        peach: {
          sunrise: '#F3C6A2',
          muted: '#E8BAA5',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        body: ['"Lora"', 'Georgia', 'serif'],
        odia: ['"Noto Serif Oriya"', '"Noto Sans Oriya"', 'serif'],
        'odia-sans': ['"Noto Sans Oriya"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
