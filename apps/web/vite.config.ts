import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // In dev the web app calls /api/* and Vite forwards it to Express.
    proxy: {
      '/api': 'http://localhost:4000',
    },
  },
});
