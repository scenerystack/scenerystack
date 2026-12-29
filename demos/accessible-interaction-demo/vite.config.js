import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  // So the build can be served from an arbitrary path
  base: "./",
  // Use the same local package as the tutorial. Keep this in sync with tsconfig.json.
  resolve: {
    alias: {
      scenerystack: fileURLToPath(new URL("../../build/dist/prod", import.meta.url)),
    },
  },
});
