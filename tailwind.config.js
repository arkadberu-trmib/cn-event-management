/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        alabaster: "#F7F4EF",
        ivory: "#F7F4EF",
        linen: "#EFEAE1",
        sage: "#4E6347",
        sageDark: "#3C4E36",
        sageMist: "#E8EDE5",
        obsidian: "#151311",
        velvet: "#1E1B18",
        ink: "#1C1917",
        mutedInk: "#5C554F",
        brass: "#946F3B",
        champagne: "#C8A46E",
        silk: "#F7F4EF",
        silkMuted: "#C5BEB6",
      },
      fontFamily: {
        heading: ["'Cormorant Garamond'", "Georgia", "serif"],
        body: ["'Google Sans Flex'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
