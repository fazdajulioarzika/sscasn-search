import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/bkn-api/api/formasi": {
        target: "https://api-rekrutmen.bkn.go.id",
        changeOrigin: true,
        rewrite: () => "/portal/api/spf",
      },
    },
  },
});
