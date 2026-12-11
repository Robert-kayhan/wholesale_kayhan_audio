import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    "hover:text-violet-600",
    "hover:text-red-400",
    "hover:bg-gray-50",
  ],
  theme: {
    extend: {
      colors: {
        // Kayhan Audio brand palette (taken from the logo)
        kayhan: {
          // Matches the Kayhan Audio retail site (kayhanaudio.com.au)
          ink: "#141414", // headings / dark surfaces
          "ink-soft": "#2A2A2A",
          red: "#D7261E", // primary red
          "red-dark": "#B91F18", // red hover
          silver: "#C9C2B8", // muted text on dark
          mist: "#F5EFE7", // page background (warm beige)
          cream: "#FBF8F4", // light panels on beige
          line: "#E7DED2", // warm borders
        },
        background: "var(--background)",
        foreground: "var(--foreground)",
        blue_flip : "#2874f0",
        light_brown : "#C0BCB9",
        light_black : "#2A2E35",
        amazon_blue: "#131921",
        amazon_light: "#232F3E",
        amazon_yellow: "#febd69",
        whiteText: "#ffffff",
        lightText: "#ccc",
        quantity_box: "#F0F2F2",
        footerBottom: "#131A22",
      },
      scrollbar: {
        thin: {
          "scrollbar-width": "thin",
        },}
    },
  },
  plugins: [  function ({ addComponents }) {
    addComponents({
      '.hide-scrollbar': {
        'overflow': 'auto',
        'scrollbar-width': 'none',
        'msOverflowStyle': 'none',
      },
      '.hide-scrollbar::-webkit-scrollbar': {
        'display': 'none',
      },
      '.disable-scroll': {
        'overflow': 'hidden', // Disable overflow scrolling
      }
    });
  }],
} satisfies Config;
