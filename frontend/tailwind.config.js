/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: "#1A1A1A",
        surface: "#2B2A29",
        rail: { DEFAULT: "#0B0E14", line: "#1C2230" },
        line: "#454443",
        primary: { DEFAULT: "#2563EB", hover: "#1D4ED8" },
        ok: "#10B981",
        danger: "#E11D48",
        teal: "#14B8A6",
        violet: "#8B5CF6",
      },
    },
  },
  plugins: [],
};
