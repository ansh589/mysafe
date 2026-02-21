import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      padding: {
        safe: "env(safe-area-inset-top, 0px)",
        "safe-bottom": "env(safe-area-inset-bottom, 0px)",
      },
      fontFamily: {
        sans: ["var(--font-outfit)", "system-ui", "sans-serif"],
      },
      colors: {
        safe: {
          teal: "#0d9488",
          "teal-light": "#14b8a6",
          coral: "#f43f5e",
          "coral-dim": "#e11d48",
          slate: "#0f172a",
          "slate-light": "#1e293b",
        },
        security: {
          bg: "#0a0e17",
          surface: "#0f1419",
          card: "#151b24",
          border: "#1e293b",
          "border-light": "#334155",
          accent: "#2563eb",
          "accent-light": "#3b82f6",
          panic: "#dc2626",
          "panic-dim": "#b91c1c",
          muted: "#64748b",
          "muted-light": "#94a3b8",
        },
      },
      animation: {
        "pulse-slow": "pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};
export default config;
