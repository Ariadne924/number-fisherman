/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        "sky-blue": "#87CEEB",
        "lake-blue": "#4A90D9",
        "deep-water": "#2E6BA6",
        "coral": "#FF7F50",
        "sand": "#F5DEB3",
        "wood": "#8B6914",
        "seaweed": "#3CB371",
        gold: "#FFD700",
        bubble: "rgba(255,255,255,0.3)",
      },
      fontFamily: {
        game: ["Nunito", "Comic Sans MS", "sans-serif"],
        number: ["Fredoka One", "Nunito", "sans-serif"],
      },
      animation: {
        float: "float 3s ease-in-out infinite",
        "bob-1": "bob 2s ease-in-out infinite",
        "bob-2": "bob 2.5s ease-in-out infinite 0.3s",
        "bob-3": "bob 1.8s ease-in-out infinite 0.7s",
        ripple: "ripple 1.5s ease-out infinite",
        "slide-in": "slideIn 0.4s ease-out",
        "pulse-glow": "pulseGlow 1.5s ease-in-out infinite",
        "star-pop": "starPop 0.5s ease-out",
        "wiggle": "wiggle 0.5s ease-in-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-4px)" },
        },
        ripple: {
          "0%": { transform: "scale(0.5)", opacity: "0.6" },
          "100%": { transform: "scale(2)", opacity: "0" },
        },
        slideIn: {
          "0%": { transform: "translateX(100%)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 5px rgba(255,215,0,0.4)" },
          "50%": { boxShadow: "0 0 20px rgba(255,215,0,0.8)" },
        },
        starPop: {
          "0%": { transform: "scale(0)", opacity: "0" },
          "50%": { transform: "scale(1.3)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(0)" },
          "25%": { transform: "rotate(-10deg)" },
          "75%": { transform: "rotate(10deg)" },
        },
      },
    },
  },
  plugins: [],
};
