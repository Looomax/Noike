// @ts-check
import { defineConfig } from 'astro/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// En développement seulement : http://localhost:4321/maquette/ affiche l'ancien site (dossier ../maquette).
// Absent du site final (rien n'est copié dans dist/).
const racine = fileURLToPath(new URL('../maquette/', import.meta.url));
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript',
  '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2',
};
const maquette = {
  name: 'maquette-dev',
  configureServer(server) {
    server.middlewares.use('/maquette', (req, res, next) => {
      const url = new URL(req.url ?? '/', 'http://x');
      if (!(req.originalUrl ?? '').split('?')[0].endsWith('/') && url.pathname === '/') {
        res.statusCode = 301;
        res.setHeader('Location', '/maquette/');
        return res.end();
      }
      const demande = decodeURIComponent(url.pathname);
      const fichier = path.join(racine, demande === '/' ? 'index.html' : demande);
      if (!fichier.startsWith(racine) || fichier.includes(`${path.sep}.git`) || !fs.existsSync(fichier) || fs.statSync(fichier).isDirectory()) return next();
      res.setHeader('Content-Type', types[path.extname(fichier)] ?? 'application/octet-stream');
      fs.createReadStream(fichier).pipe(res);
    });
  },
};

export default defineConfig({
  // En ligne (GitHub Pages) le site est dans /Noike ; en local, à la racine. Réglé par la variable PAGES_BASE (voir .github/workflows).
  base: process.env.PAGES_BASE || '/',
  // Garde les espaces du HTML tels quels (sinon un espace avant une bulle d'aide disparaît : 3 px d'écart avec la maquette)
  compressHTML: false,
  server: { port: 4321 },
  vite: { plugins: [maquette] },
});
