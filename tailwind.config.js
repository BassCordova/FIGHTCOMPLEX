/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Fondo casi negro, no negro puro.
        ink: {
          950: "#08090b",
          900: "#0c0e12",
          800: "#13161c",
          700: "#1b1f27",
          600: "#272c37",
        },
        // Único color de acento combativo: brasa / heat.
        heat: {
          DEFAULT: "#ff4d1c",
          400: "#ff6a3d",
          500: "#ff4d1c",
          600: "#e63c10",
          glow: "#ff5a2c",
        },
        bone: {
          DEFAULT: "#f4f1ea",
          muted: "#a7a39b",
          faint: "#6e6b64",
        },
      },
      fontFamily: {
        display: ['"Oswald"', '"Bebas Neue"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "-apple-system", "sans-serif"],
      },
      boxShadow: {
        heat: "0 0 0 1px rgba(255,77,28,0.35), 0 12px 40px -12px rgba(255,77,28,0.45)",
        panel: "0 24px 60px -24px rgba(0,0,0,0.8)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-heat": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.45" },
        },
        "scan": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s ease-out both",
        "pulse-heat": "pulse-heat 1.6s ease-in-out infinite",
        scan: "scan 1.8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
