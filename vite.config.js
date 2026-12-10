import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        comparison: fileURLToPath(new URL("./comparison.html", import.meta.url)),
        japan: fileURLToPath(new URL("./index.html", import.meta.url)),
        spain: fileURLToPath(new URL("./spain.html", import.meta.url)),
      },
    },
  },
});
