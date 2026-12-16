/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#FAF7F2",
        alabaster: "#F6F2EC",
        ivory: "#F6F2EC",
        linen: "#ECE6DC",
        espresso: "#1D1815",
        espressoSoft: "#2E2621",
        obsidian: "#13100E",
        velvet: "#1B1714",
        ink: "#1B1714",
        mutedInk: "#645C55",
        brass: "#967443",
        champagne: "#C9A773",
        silk: "#F6F2EC",
        silkMuted: "#C2B9B0",
      },
      fontFamily: {
        heading: ["'Cormorant Garamond'", "Georgia", "serif"],
        body: ["'Google Sans Flex'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
