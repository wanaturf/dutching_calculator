# Fichier de reprise : Equilibet, site equilibet.com (fil « Créer le site Equilibet et la version PC »)

Rédigé le 16/12/2026 (soir), juste après un compactage de la conversation. Les faits techniques ont été vérifiés par commande au moment d'écrire.

## 1. En-tête

- **Projet** : Equilibet (ex-WanaTurf), calculatrice de dutching en PWA. Créateur : WanaCreations (Arnaud).
- **Dépôt** : `wanaturf/dutching_calculator` (GitHub, **public** : n'y écrire aucune information personnelle, ni le sous-domaine Cloudflare d'Arnaud).
- **Branche de travail** : `claude/project-thread-craxhp`, partie de `4194a7f` (version **1.74** du 2026-12-16, sommet de la branche d'aperçu `claude/project-thread-33683s`).
- **Rien n'est envoyé sur GitHub** (consigne du projet : pas de push, fusion ni PR sans l'accord d'Arnaud ; le coordinateur a précisé « ne rien pousser sur l'aperçu, ne rien fusionner, ne pas toucher aux DNS »). Le commit de ce fichier est **local**. Sauvegarde : `/mnt/project-files/site-equilibet/site-travail.bundle`. Pour la récupérer dans une nouvelle session : `git fetch origin claude/project-thread-33683s && git fetch /mnt/project-files/site-equilibet/site-travail.bundle HEAD:refs/heads/site-travail && git checkout site-travail`.
- **Production (`main`)** : `cf8bd50` (1.6.2). Aperçu : 1.74.
- **Outils** : Node + Astro 7.5.2 et @astrojs/sitemap 3.7.8 (dans `siteweb/package.json`). Playwright : lancer Chromium avec `executable_path='/opt/pw-browsers/chromium'`.

## 2. Consignes d'Arnaud

- Toujours en français, simplement ; il aime juger sur images (captures, maquettes) avant de valider.
- Règles absolues de `CLAUDE.md` : ne jamais toucher aux formules (`source/engine.js`) sans accord ; rien sur `main` sans accord ; ne jamais modifier à la main les fichiers produits par le build de l'appli (`site/…`, `apercu.html`).
- Pas d'achat, pas de changement DNS sans accord.
- Demandes mot pour mot sur le site :
  - « se site devra aussi mettre ne evidence le téléchargement de l'app mobile, c'est sa vitrine également. »
  - « les paris sportifs doivent etre en premier quelque soit le pays, app mobile ou pc » et « oui si reglage turf on le mettra en premier » (le réglage « Volet en premier » de l'appli reste).
  - « on doit suivre les régles du référencement avec la calculette dès la première page, garde le coté moderne de la première version quand même »
  - « l'appli doit aussi sur PC pouvoir etre télécharger […] pour l'épingler à la barre de tache comme youtube par ex ou whatsapp »
  - « je valide ces chois » puis « tu peux commencer à coder le site ».
- Le rapport de référencement validé (mémoire `/referencement.md`) s'applique sans redemander.

## 3. Choix validés (16/12, 20 h 35 heure de Paris)

- Style moderne de la 1re maquette (halo, grand titre bicolore, cadre doré).
- **La calculatrice est l'image du premier écran et doit se voir en entier** à 1440 × 900 : titre sur 2 lignes + petit QR code au-dessus.
- Les téléphones inclinés descendent dans la section Installer.
- Même calculatrice sur l'accueil (pour essayer) et sur la page Calculatrice (outil plein écran, future version PC de l'appli).
- Appli installable sur PC (Chrome/Edge, Safari « Ajouter au Dock »), bouton « Installer sur ton ordinateur ». **Contredit l'ancienne règle « installation jamais sur PC »** de `docs/DECISIONS.md` : à changer quand on codera l'appli (avec son accord).
- Maquette (artefact privé, ancienne disposition) : https://claude.ai/artifact/QEer5iA7QMhjicDdSeyLos ; captures `/mnt/project-files/site-equilibet/captures/`.

## 4. Ce qui est fait (dossier `siteweb/`, nouveau)

- Astro statique, `trailingSlash: 'always'`, `site: 'https://equilibet.com'`, plan du site (sauf `/app/`).
- `public/` : polices Barlow (avec licence OFL), logos, icônes, images des téléphones, `qr-appli.svg` (→ https://equilibet.com/app/), `robots.txt` (robots d'IA de recherche autorisés), `_headers` (cache).
- `src/i18n.ts` (adresses et textes FR/EN), `src/layouts/Base.astro` (canonical, hreflang fr/en/x-default, Open Graph, JSON-LD, thème `data-mode` clé `equilibet.site.theme`), composants `Header`, `Footer` (18+ et lignes d'aide), `Logo`, `Calc`, `Install`, `Phones`, `ArticleCards`.
- **Calculatrice** (`src/components/Calc.astro` + `src/scripts/calc.ts`) : utilise le **vrai moteur** (`source/engine.js` importé tel quel avec `?raw`), Sport en premier, mise fixe / gain visé, commission, remboursé, décote, mise verrouillée, tri, Vider avec annulation 3 s, copie des mises, paramètres d'adresse (`?v=sport&m=50&c=2.30,3.60&n=PSG,Nul`), état gardé sous `equilibet.site.calc`.
- 6 articles (3 FR, 3 EN : bases, deux issues d'un match, quatre chevaux), chiffres vérifiés avec le moteur ; pages accueil, calculatrice, articles, à propos (ligne visible « Parcours d'Arnaud : texte à écrire avec lui »), mentions légales, 404, page racine qui redirige selon la langue.
- **Vérifié** : `cd siteweb && npm install && npx astro build` → 18 pages, `sitemap-index.xml`, **aucun avertissement** (chemins des polices corrigés en `/fonts/…`).

## 5. Où on en est / prochaine étape exacte

1. **Aligner `src/styles/site.css`** (copié de la maquette) sur le nouveau balisage : `.hgrid` du héros, `a.qr`, `.embed .calc.compact` (ticket plus petit pour tenir en entier dans le 1er écran à 1440 × 900), `ol.steps > li.step`, `.drawer` (menu téléphone), `.skip`, `.toast`, `.warn`, `.lockbox`/`.lockin`, menu de ligne `.mi`/`.cutstp`, `.cov.over`, `.instwrap .phones`, `.inst.mine` et `.you`, `.adv li`, `.choose`, `.narrow`, `.top`, `.todo`, `.blk`, `.appline`, tableaux et liens-boutons de `.prose`, `.sc h2`, `.foot h2`, `.foot .tag`, `.about img.ph`, `.calc .sv`, h2 de `.sels .stop`.
2. Servir `siteweb/dist` en local, captures Playwright à 360, 390, 1024, 1440 px en clair et sombre ; vérifier : aucun débordement, aucune erreur, montants = moteur, bascule FR/EN, hreflang.
3. Écrire `siteweb/scripts/copier-appli.mjs` (copie `../site` dans `dist/app`) et l'ajouter au script `build` ; petit README de `siteweb/`.
4. Commit local, nouveau bundle, captures + aperçu en artefact privé pour Arnaud.
5. Plus tard, **avec son accord seulement** : hébergement (equilibet.com = site, `/app/` = PWA ; `wrangler.jsonc`), DNS, installation sur PC dans l'appli, refonte PC de l'appli, texte « À propos ».

## 6. Problèmes rencontrés

- Playwright cherchait un « headless shell » absent → `executable_path='/opt/pw-browsers/chromium'`.
- Un build de l'appli modifie `site/sw.js` (heure dans le nom du cache) : `git checkout -- site apercu.html` avant de changer de branche si on ne livre pas.
- Astro 7 : `z` de `astro:content` est obsolète → `import { z } from 'astro/zod'`.
- `post_message` accepte au plus 6 pièces jointes.

## 7. En attente d'Arnaud

- Envoi (push) de la branche, hébergement, DNS, changement de la règle « installation jamais sur PC », texte de son parcours.

## 8. Commandes

- Site : `cd siteweb && npm install && npx astro build` (résultat dans `siteweb/dist`), `npx astro dev` pour travailler.
- Appli : `python outils/build.py`, `python tests/test_equivalence.py 200` → `"diff": 0`.

## 9. Accès

- GitHub limité à `wanaturf/dutching_calculator`. Les adresses `*.workers.dev` ne sont pas joignables depuis l'environnement. Aucune clé ni mot de passe ici.

## 10. Message à coller pour la nouvelle conversation

> Reprends le codage du site equilibet.com. Lis CLAUDE.md, puis REPRISE-SESSION.md : il est dans la sauvegarde /mnt/project-files/site-equilibet/site-travail.bundle (commit local de la branche claude/project-thread-craxhp, partie de la branche d'aperçu claude/project-thread-33683s), récupère-la comme indiqué dans sa section 1. Continue à la section 5, étape 1. N'envoie rien et ne fusionne rien sans mon accord.
