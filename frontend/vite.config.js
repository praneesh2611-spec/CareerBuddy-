import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  // Render assigns a random PORT and expects the app to listen on
  // 0.0.0.0. Without this, `vite preview` defaults to localhost:4173,
  // Render's health check can't reach it, and the service never goes live.
  preview: {
    host: true,
    port: process.env.PORT || 4173,
    allowedHosts: true,
  },
});
