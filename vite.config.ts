import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// El cliente habla con el backend en /api.
// En desarrollo local, /api se proxea al servidor Express (server/devServer.ts).
// En Vercel, /api lo sirven las funciones serverless de la carpeta api/.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: `http://localhost:${process.env.PORT || 8787}`,
        changeOrigin: true,
      },
    },
  },
});
