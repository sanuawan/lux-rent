/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        playfair: ['"Playfair Display"', 'serif'],
        sans: ['"Inter"', 'sans-serif'],
      },
      colors: {
        gold: {
          50: '#FBF7EC',
          100: '#F7EFD9',
          200: '#F0DEB3',
          300: '#E8CE8D',
          400: '#E1BD67',
          500: '#D4AF37',
          600: '#B08C2C',
          700: '#8C6921',
          800: '#684616',
          900: '#44230B',
        },
        dark: {
          50: '#EAEAEA',
          100: '#D5D5D5',
          200: '#ABABAB',
          300: '#818181',
          400: '#575757',
          500: '#2D2D2D',
          600: '#242424',
          700: '#1B1B1B',
          800: '#121212',
          900: '#090909',
        },
        cream: {
          50: '#FFFEFC',
          100: '#FFFDF9',
          200: '#FFFBF3',
          300: '#FFF9ED',
          400: '#FFF7E7',
          500: '#F5F5F0',
          600: '#E5E5E0',
          700: '#D5D5D0',
          800: '#C5C5C0',
          900: '#B5B5B0',
        },
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
      },
      boxShadow: {
        'luxury': '0 10px 30px rgba(0, 0, 0, 0.1)',
        'gold-glow': '0 0 15px rgba(212, 175, 55, 0.5)',
      },
      keyframes: {
        continuousMarquee: {
        '0%': { transform: 'translateX(100%)' },
        '100%': { transform: 'translateX(-100%)' },
      },
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        // New marquee animations
      marqueeLeft: {
        "0%": { transform: "translateX(0)" },
        "100%": { transform: "translateX(-100%)" },
      },
      marqueeRight: {
        "0%": { transform: "translateX(100%)" },
        "100%": { transform: "translateX(0)" },
      },
        // marqueeLeftExit: {
        //   "0%": { transform: "translateX(0)" },
        //   "100%": { transform: "translateX(-100%)" },
        // },
        // marqueeRightExit: {
        //   "0%": { transform: "translateX(0)" },
        //   "100%": { transform: "translateX(100%)" },
        // },
      },
      animation: {
        continuousMarquee: 'continuousMarquee 15s linear infinite',
        fadeIn: "fadeIn 0.5s ease-out",
        slideUp: "slideUp 0.5s ease-out",
        // New animation classes
      marqueeLeft: "marqueeLeft 6s linear infinite",
      marqueeRight: "marqueeRight 6s linear infinite",
      marqueeLeftDelayed: "marqueeLeft 6s linear infinite 3s",
      },
    },
  },
  plugins: [],
  darkMode: 'class',
};