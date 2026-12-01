import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/bkn-api/event": {
        target: "https://api-rekrutmen.bkn.go.id",
        changeOrigin: true,
        rewrite: () => "/portal/api/event",
      },
      "/bkn-api/spf": {
        target: "https://api-rekrutmen.bkn.go.id",
        changeOrigin: true,
        rewrite: (p) => p.replace("/bkn-api/spf", "/portal/api/spf"),
      },
      "/bkn-api/api/formasi": {
        target: "https://api-rekrutmen.bkn.go.id",
        changeOrigin: true,
        rewrite: () => "/portal/api/spf",
      },
    },
  },
});
