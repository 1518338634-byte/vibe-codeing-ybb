import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: resolve("electron/main.ts")
      }
    }
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      rollupOptions: {
        input: resolve("electron/preload.ts")
      }
    }
  },
  renderer: {
    root: ".",
    plugins: [react()],
    server: {
      host: "127.0.0.1",
      port: 5173
    },
    build: {
      rollupOptions: {
        input: resolve("src/index.html")
      }
    }
  }
});
