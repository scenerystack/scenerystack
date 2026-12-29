import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  // So the build can be served from an arbitrary path
  base: "./",

  // The raw-source harness has its own Vite config and resolves different imports.
  optimizeDeps: {
    entries: ["index.html"],
  },
});
