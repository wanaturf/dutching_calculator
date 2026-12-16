// Copie l'appli (PWA) dans le site : ../site (produit par outils/build.py) → dist/app/.
// L'appli n'utilise que des chemins relatifs (manifeste « ./ », service worker à côté de index.html) : elle marche telle quelle sous /app/.
// Ses règles de cache (site/_headers) sont ajoutées à dist/_headers, préfixées par /app.
// Lancé après « astro build » (npm run build). Ne modifie jamais ../site.
import { cpSync, existsSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const ici = dirname(fileURLToPath(import.meta.url));
const appli = join(ici, '..', '..', 'site');
const dist = join(ici, '..', 'dist');
const cible = join(dist, 'app');

if (!existsSync(join(appli, 'index.html'))) {
  console.error('Appli introuvable : lance d’abord « python outils/build.py » à la racine du dépôt.');
  process.exit(1);
}
if (!existsSync(dist)) {
  console.error('dist/ absent : lance d’abord « astro build ».');
  process.exit(1);
}
rmSync(cible, { recursive: true, force: true });
cpSync(appli, cible, { recursive: true, filter: src => !src.endsWith('_headers') });

// règles de cache de l'appli, sous /app/
const regles = readFileSync(join(appli, '_headers'), 'utf8')
  .split('\n')
  .map(l => (l.startsWith('/') ? '/app' + l : l))
  .join('\n');
const fichier = join(dist, '_headers');
const site = existsSync(fichier) ? readFileSync(fichier, 'utf8') : '';
writeFileSync(fichier, site.trimEnd() + '\n\n# Appli (copiée de site/_headers)\n' + regles.trim() + '\n');

const version = JSON.parse(readFileSync(join(appli, 'version.json'), 'utf8'));
console.log(`Appli ${version.v ?? version.version ?? ''} copiée dans dist/app/`);
