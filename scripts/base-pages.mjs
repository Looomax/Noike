// Après la construction pour GitHub Pages : ajoute le préfixe (ex. /Noike) aux chemins « /assets/… » écrits en dur dans les pages.
import fs from 'node:fs';
import path from 'node:path';

const base = (process.argv[2] || '').replace(/\/$/, '');
if (!base) { console.log('Pas de préfixe : rien à faire.'); process.exit(0); }
const dist = path.resolve('dist');
let touched = 0;

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(file); continue; }
    if (!/\.(html|css|js)$/.test(entry.name)) continue;
    const before = fs.readFileSync(file, 'utf8');
    const after = before.replace(/(["'(])\/assets\//g, `$1${base}/assets/`);
    if (after !== before) { fs.writeFileSync(file, after); touched++; }
  }
}
walk(dist);
console.log(`Préfixe ${base} ajouté dans ${touched} fichier(s).`);
