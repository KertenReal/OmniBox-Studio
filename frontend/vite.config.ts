import { defineConfig } from "vite";

export default defineConfig({
  base: "/static/",
  build: {
    outDir: "../orchestrator/static",
    emptyOutDir: false,
    assetsDir: "assets",
  },
  server: {
    port: 5173,
    proxy: {
      "/api": "http://127.0.0.1:8080",
      "/ws": { target: "ws://127.0.0.1:8080", ws: true },
      "/sandbox-web": "http://127.0.0.1:8080",
      "/sandbox-assets": "http://127.0.0.1:8080",
      "/sandbox-player": "http://127.0.0.1:8080",
      "/sandbox-android": "http://127.0.0.1:8080",
      "/sandbox-vnc": "http://127.0.0.1:8080",
      "/vendor": "http://127.0.0.1:8080",
      "/static/icons": "http://127.0.0.1:8080",
      "/static/logo.svg": "http://127.0.0.1:8080"
    }
  }
});