# Site equilibet.com (dossier `siteweb/`)

Site vitrine d'Equilibet, fait avec [Astro](https://astro.build) (pages statiques, aucun programme côté serveur).
L'appli (PWA) reste construite par `outils/build.py` dans `site/` ; elle est copiée telle quelle dans le site, sous `/app/`.

## Construire

```sh
python outils/build.py          # à la racine du dépôt : construit l'appli dans site/ (si elle a changé)
cd siteweb
npm install
npm run build                   # astro build + scripts/copier-appli.mjs → dist/ (site + dist/app/)
```

Pour travailler : `npx astro dev` (sans l'appli sous /app/), ou servir `dist/` après un build
(`python3 -m http.server 4321 -d dist`).

## Organisation

- `src/i18n.ts` : adresses des pages (FR et EN) et textes communs. Paris sportifs toujours en premier.
- `src/layouts/Base.astro` : en-tête de page (titre, description, canonical, hreflang, Open Graph, données structurées), thème clair ou sombre (clé `equilibet.site.theme`).
- `src/components/` : `Header`, `Footer` (18+ et ligne d'aide), `Calc` (calculatrice), `Install`, `Phones`, `ArticleCards`, `Logo`.
- `src/scripts/calc.ts` : affichage et saisie de la calculatrice. **Aucune formule ici** : tous les montants viennent de `source/engine.js` (le moteur de l'appli, lu tel quel). Liste gardée sous `equilibet.site.calc`. Adresse d'exemple : `?v=sport&m=50&c=2.30,3.60&n=PSG,Nul`.
- `src/views/` : pages (accueil, calculatrice, articles, à propos, mentions légales), appelées par `src/pages/fr/…` et `src/pages/en/…`.
- `src/content/articles/` : articles en Markdown (chiffres vérifiés avec le moteur). Un lien vers la calculatrice avec `?v=` s'affiche en bouton.
- `src/styles/site.css` : tous les styles. Accueil : la calculatrice tient en entier dans le premier écran sur PC (de 1024 × 768 à 1920 × 1080, réglages pour les écrans peu hauts) ; sur téléphone, elle est remplacée par « Ouvrir la calculatrice » (l'appli).
- `public/` : polices, images, `robots.txt`, `_headers` (cache ; ceux de l'appli y sont ajoutés sous `/app/` au build).
