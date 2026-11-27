import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site work from any folder or sub-path on a host.
// While developing (npm run dev), calls to /api go to the backend on port 4000.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    proxy: { "/api": "http://localhost:4000" },
  },
});
