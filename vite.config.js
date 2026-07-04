import { defineConfig } from "vite";

// base: "./" is required so the built app works when Electron loads
// dist/index.html directly from disk (file://) with no server involved.
export default defineConfig({
  base: "./",
  build: {
    outDir: "dist",
    assetsInlineLimit: 0,
  },
  server: {
    port: 5173,
    strictPort: true,
  },
});
