import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' is required so the bundle loads from file-like origins inside Capacitor.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
  build: { target: 'es2019', sourcemap: false, chunkSizeWarningLimit: 700 }
});
