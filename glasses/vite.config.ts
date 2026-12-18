import { defineConfig } from "vite";

export default defineConfig({
  base: "/glasses/",
  server: {
    host: true,
    port: 5173,
    proxy: {
      "/api": { target: "http://localhost:3101", changeOrigin: true },
    },
  },
  build: {
    target: "esnext",
    outDir: "../public/glasses",
    emptyOutDir: true,
  },
});
