export default {
    content: ["./index.html", "./src/**/*.{js,jsx}"],
    theme: {
      extend: {
        colors: {
          dark:    { 950: "#010108", 900: "#050510", 800: "#0a0a1f", 700: "#0f0f2e" },
          primary: { DEFAULT: "#6366F1", light: "#818CF8", dark: "#4F46E5" },
          cyan:    { DEFAULT: "#06B6D4" },
          emerald: { DEFAULT: "#10B981" },
          amber:   { DEFAULT: "#F59E0B" },
        },
        fontFamily: {
          sans: ["Inter", "system-ui", "sans-serif"],
          mono: ["JetBrains Mono", "monospace"],
        },
      },
    },
    plugins: [],
  };