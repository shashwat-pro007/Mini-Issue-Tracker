import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Extra hostnames the dev server may answer to (comma separated, optional).
// Used by tunnelled/preview environments instead of hardcoding them here.
const extraAllowedHosts = (process.env.VITE_ALLOWED_HOSTS || "")
  .split(",")
  .map((host) => host.trim())
  .filter(Boolean);

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    allowedHosts: extraAllowedHosts,
    // The client calls /api, and Vite forwards it to the Express server.
    // This keeps the browser on one origin, so the auth cookie is sent
    // without needing CORS in local development.
    proxy: {
      "/api": {
        target: process.env.VITE_PROXY_TARGET || "http://127.0.0.1:5000",
        changeOrigin: true,
      },
    },
  },
});
