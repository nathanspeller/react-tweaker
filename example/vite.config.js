import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // the linked package must share the app's React copy
  resolve: { dedupe: ["react", "react-dom"] },
});
