import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  // Warm the lazy scene's dependencies before a visitor opens 3D mode.
  optimizeDeps: {
    include: [
      "three/addons/environments/RoomEnvironment.js",
      "@react-three/drei",
      "@react-three/fiber",
    ],
  },
  plugins: [react(), tailwindcss()],
});
