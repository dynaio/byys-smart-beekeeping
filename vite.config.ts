import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// BYYS — Smart Beekeeping Intelligence
// Vite static production build. Output to dist/ for Firebase Hosting classic.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    outDir: "dist",
    sourcemap: false,
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          firebase: ["firebase/app", "firebase/auth", "firebase/firestore"],
          charts: ["recharts"],
          i18n: ["i18next", "react-i18next", "i18next-browser-languagedetector"],
          query: ["@tanstack/react-query", "@hookform/resolvers", "react-hook-form", "zod"],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
