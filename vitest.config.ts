import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  // Override Next/Tailwind PostCSS so Vite does not load string plugins
  css: {
    postcss: {
      plugins: [],
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
