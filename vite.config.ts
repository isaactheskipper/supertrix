import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(() => {
  // Cloudflare Pages exposes CF_PAGES during its build. Static hosting cannot
  // run server.mjs, so use the honest verified quick-answer mode there.
  if (process.env.CF_PAGES && !process.env.VITE_STATIC_CHAT) {
    process.env.VITE_STATIC_CHAT = 'true';
  }
  return {
    // Cloudflare hosts at the root; GitHub Pages sets VITE_BASE_PATH=/supertrix/.
    base: process.env.VITE_BASE_PATH || '/',
    plugins: [react()],
    server: { host: '0.0.0.0', port: 5173 },
    preview: { host: '0.0.0.0', port: 4173 },
  };
});
