import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // API same origin pe dikhti hai, isliye SameSite=Strict cookies chalti hain
    proxy: { "/api": "http://localhost:5000" },
  },
});
