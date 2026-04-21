import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3f7f4",
          100: "#dfeae2",
          200: "#bfd6c6",
          300: "#95baa2",
          400: "#6a9b7e",
          500: "#4a8065",
          600: "#386750",
          700: "#2d5241",
          800: "#264236",
          900: "#1f362d",
          950: "#0c1814"
        },
        sand: {
          50: "#fbf8f3",
          100: "#f3ecdd",
          200: "#e7d7b7",
          300: "#d7bb85",
          400: "#c89e5c",
          500: "#b9863f",
          600: "#9c6c32",
          700: "#7c5329",
          800: "#614222",
          900: "#4f361d"
        }
      },
      fontFamily: {
        sans: [
          "var(--font-jakarta)",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif"
        ],
        display: [
          "var(--font-jakarta)",
          "ui-sans-serif",
          "system-ui",
          "sans-serif"
        ]
      },
      letterSpacing: {
        tightest: "-0.04em"
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(15, 42, 32, 0.25)",
        "card-dark": "0 14px 40px -14px rgba(0, 0, 0, 0.6)",
        glow: "0 18px 45px -18px rgba(74, 128, 101, 0.45), 0 10px 30px -12px rgba(15, 42, 32, 0.2)",
        "glow-dark":
          "0 24px 60px -20px rgba(106, 155, 126, 0.35), 0 14px 40px -14px rgba(0, 0, 0, 0.7)"
      }
    }
  },
  plugins: []
};

export default config;
