import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Tailwind v4 plugs directly into Vite — no postcss.config.js, no content globs,
// it scans the project itself. Theme tokens live in src/styles/globals.css.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
  },
  build: {
    sourcemap: true,
  },
});
