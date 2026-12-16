// Site vitrine equilibet.com (Astro, pages statiques). L'appli (PWA) reste construite par outils/build.py
// et sera servie sous /app/ (copiée dans dist/app par scripts/copier-appli.mjs).
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://equilibet.com',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      // l'appli n'est pas une page du site ; la racine (choix de la langue) reste dans le sitemap comme x-default
      // les liens hreflang sont dans l'en-tête de chaque page (les adresses FR et EN n'ont pas le même nom)
      filter: page => !page.includes('/app/')
    })
  ]
});
