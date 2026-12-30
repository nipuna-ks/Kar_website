import { defineConfig } from "vite";
import localizeJsx from "./scripts/localize-jsx.mjs";
export default defineConfig({
  plugins: [localizeJsx()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    manifest: true,
    sourcemap: false,
    assetsDir: "assets",
    target: "es2022",
  },
  server: { host: "127.0.0.1", strictPort: true },
});
