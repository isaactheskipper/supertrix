/** Give GitHub Pages a real file for each route so deep links return 200. */
import { readFile, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const source = path.join(dist, 'index.html');
const routes = ['studio', 'services', 'work', 'gallery', 'contact'];
const base = process.env.VITE_BASE_PATH || '/';

// GitHub Pages needs real HTML entry points for deep links. Cloudflare Pages
// uses the _redirects file and must keep root-relative asset paths.
if (base !== '/') {
  const html = await readFile(source, 'utf8');
  for (const route of routes) {
    await writeFile(path.join(dist, `${route}.html`), html);
  }
  console.log('Static route entry files written for:', routes.join(', '));
} else {
  // The subpath-only 404 redirect must not be served from the root deployment.
  try {
    await unlink(path.join(dist, '404.html'));
  } catch {
    // Already absent.
  }
  console.log('Root deployment: asset paths unchanged, using _redirects for SPA fallback.');
}
