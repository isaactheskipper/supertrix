import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => ({
  // Cloudflare Pages hosts at the root. GitHub Pages sets VITE_BASE_PATH=/supertrix/
  // in its workflow; everything else stays root-relative.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5173 },
  preview: { host: '0.0.0.0', port: 4173 },
}));
