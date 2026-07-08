/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,html}"],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#EC4899",
          hover: "#DB2777",
          muted: "rgba(236, 72, 153, 0.14)",
        },
        surface: {
          DEFAULT: "#090B10",
          raised: "#11141C",
          sidebar: "#0C0E14",
          card: "#161A24",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
