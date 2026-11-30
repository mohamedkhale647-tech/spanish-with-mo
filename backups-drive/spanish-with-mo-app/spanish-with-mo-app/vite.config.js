import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import path from "node:path";
export default defineConfig({
  base: "/app/",
  plugins: [tanstackRouter({ target: "react", autoCodeSplitting: false }), react({ include: /\.(jsx|js)$/ })],
  resolve: { alias: { "@": path.resolve("src") } },
  esbuild: { loader: "jsx", include: /src\/.*\.jsx?$/, exclude: [] },
  build: { outDir: "dist", chunkSizeWarningLimit: 1500 },
});
