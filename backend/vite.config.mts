import { cloudflare } from "@cloudflare/vite-plugin";
import { resolve } from "path";
import { defineConfig } from "vite";

export default defineConfig({
  envDir: resolve(import.meta.dirname, ".."),
  plugins: [cloudflare()],
  server: {
    port: 3000,
    strictPort: true,
  },
});
