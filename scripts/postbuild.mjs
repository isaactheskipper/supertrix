/** Give GitHub Pages a real file for each route so deep links return 200. */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const source = path.join(dist, 'index.html');
const routes = ['studio', 'services', 'work', 'gallery', 'contact'];

// Vite already substituted %BASE_URL% in the built index.
const html = await readFile(source, 'utf8');
for (const route of routes) {
  await writeFile(path.join(dist, `${route}.html`), html);
}
console.log('Static route entry files written for:', routes.join(', '));
