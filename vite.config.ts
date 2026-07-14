import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  css: {
    // Tailwind v4 is handled entirely by `@tailwindcss/vite`; pin an empty
    // PostCSS config so Vite doesn't walk up the filesystem and pick up an
    // unrelated postcss/tailwind config from a parent directory.
    postcss: { plugins: [] },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 5174,
    strictPort: true,
  },
  preview: {
    port: 4174,
    strictPort: true,
  },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 5000,
    rolldownOptions: {
      output: {
        codeSplitting: false,
      },
    },
  },
});
