/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#F6F2EC",
        linen: "#EDE6DC",
        obsidian: "#110E0D",
        velvet: "#191412",
        ink: "#1A1513",
        mutedInk: "#5C514B",
        brass: "#8C632C",
        champagne: "#C8A068",
        silk: "#F5EFE8",
        silkMuted: "#C5BBB2",
      },
      fontFamily: {
        heading: ["'Cormorant Garamond'", "Georgia", "serif"],
        body: ["'Google Sans Flex'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
