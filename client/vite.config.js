import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5174,
    strictPort: true, // fail loudly, a different port breaks the origin check
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});
