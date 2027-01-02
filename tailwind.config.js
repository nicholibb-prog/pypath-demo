/** @type {import('tailwindcss').Config} */
export default {
  // Only files that hold markup. Lesson text is full of words like "filter" and "table" that would turn into styles.
  content: ["./index.html", "./src/App.tsx", "./src/{components,pages,instructor}/**/!(*.test).tsx"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f4f6fb",
          100: "#e8ecf5",
          200: "#cfd7ea",
          700: "#243056",
          800: "#1a2340",
          900: "#11182c",
          950: "#0b1020",
        },
        accent: {
          indigo: "#6366f1",
          violet: "#7c3aed",
          cyan: "#22d3ee",
          teal: "#14b8a6",
          amber: "#f59e0b",
        },
      },
      fontFamily: {
        sans: [
          "Segoe UI",
          "system-ui",
          "ui-sans-serif",
          "sans-serif",
        ],
        mono: [
          "Cascadia Code",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      borderRadius: {
        card: "1.1rem",
      },
      boxShadow: {
        card: "0 1px 2px rgb(15 23 42 / 0.06), 0 8px 24px rgb(15 23 42 / 0.06)",
      },
    },
  },
  plugins: [],
};
