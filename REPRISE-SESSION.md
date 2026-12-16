# Fichier de reprise : Equilibet, site equilibet.com (fil « Créer le site Equilibet et la version PC »)

Rédigé le 16/12/2026 (soir), mis à jour le 17/12 vers 0 h 50 (heure de Paris) par le fil « Terminer le codage du site Equilibet ». Les faits techniques ont été vérifiés par commande au moment d'écrire.

## 1. En-tête

- **Projet** : Equilibet (ex-WanaTurf), calculatrice de dutching en PWA. Créateur : WanaCreations (Arnaud).
- **Dépôt** : `wanaturf/dutching_calculator` (GitHub, **public** : n'y écrire aucune information personnelle, ni le sous-domaine Cloudflare d'Arnaud).
- **Branche de travail** : `claude/project-thread-8xah5r`, **envoyée** (accord d'Arnaud), dernier commit `6d1af4f` (site reconstruit avec l'appli 1.79), Workers Builds : success. Adresse : `claude-project-thread-8xah5r-dutching-calculator.<sous-domaine d'Arnaud>.workers.dev`.
- **Sur cette branche seulement**, `wrangler.jsonc` publie `siteweb/dist` (commité avec `git add -f`, site + appli sous `/app/`, `not_found_handling: 404-page`) : **ne pas fusionner tel quel dans main**.
- **Version de l'appli** : **1.79** du 2026-12-17 (sur cette branche seulement ; la branche d'aperçu de l'appli `claude/project-thread-33683s` est restée à 1.78).
- **Production (`main`)** : `cf8bd50` (1.6.2).
- **Outils** : Node + Astro 7.5.2 et @astrojs/sitemap 3.7.8. Playwright : `executable_path='/opt/pw-browsers/chromium'`.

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

Fait :
- Site complet dans `siteweb/` (accueil, calculatrice, 6 articles, à propos, mentions, 404), FR/EN, référencement.
- **La calculatrice du site est l'appli elle-même** (choix 1 d'Arnaud, 17/12) : `src/components/AppFrame.astro` = iframe `/app/` (accueil et page Calculatrice). Dans un cadre, l'appli reçoit `embed` + `nosplash` (ni logo ni pied, pas de présentation auto, ni installation ni mises à jour), thème du site (clé `equilibet.site.theme`, le bouton du site met à jour le cadre).
- **Appli 1.79 : habillage PC du site** (bloc « 1.79 » à la fin de `source/css/pc.css`) : sélections à gauche, montant puis ticket à droite (340 px ; 300 px et sans colonne Chance entre 1024 et 1279), volets en pastille et Réglages sur la ligne du logo, Remboursé/Décote en pastilles, décote dans `#cutSheet` centré, plus de colonne Retour. Ordre Tab = ordre affiché (`applyStatic`, `app.html`, `rowHTML`). Documenté dans CLAUDE.md et docs/DECISIONS.md.
- **Installation sur PC** : manifeste `/app/manifest.webmanifest` lié depuis toutes les pages du site, boutons `data-install` (en-tête, carte PC « Installer sur ton ordinateur ») qui appellent `beforeinstallprompt`. Arnaud a confirmé que l'installation est proposée sur `/app/`.
- Tests 1.79 : équivalence diff 0, mise verrouillée 0 échec, tous les tests d'interface OK (ranger.py et compact.py adaptés à la disposition PC).

Reste :
1. Avis d'Arnaud sur la 1.79 dans l'aperçu (Ctrl+F5 ou accepter la mise à jour sur `/app/`).
2. Ménage : supprimer l'ancienne calculatrice `Calc.astro` / `src/scripts/calc.ts` (plus utilisée), mettre à jour `siteweb/README.md` qui la cite.
3. Avec accord seulement : hébergement equilibet.com (site + `/app/`) et DNS, fusion dans main (sans le `wrangler.jsonc` d'aperçu), report de la 1.79 sur la branche d'aperçu de l'appli.
4. Texte « À propos » (parcours d'Arnaud). Captures des téléphones de la section Installer (encore 1.74).

## 6. Problèmes rencontrés

- Playwright cherchait un « headless shell » absent → `executable_path='/opt/pw-browsers/chromium'`.
- Un build de l'appli modifie `site/sw.js` (heure dans le nom du cache) : `git checkout -- site apercu.html` avant de changer de branche si on ne livre pas.
- Astro 7 : `z` de `astro:content` est obsolète → `import { z } from 'astro/zod'`.
- `post_message` accepte au plus 6 pièces jointes.

## 7. En attente d'Arnaud

- Son avis sur la 1.79 dans l'aperçu ; hébergement equilibet.com, DNS, fusion ; texte de son parcours.

## 8. Commandes

- Site : `cd siteweb && npm install && npx astro build` (résultat dans `siteweb/dist`), `npx astro dev` pour travailler.
- Appli : `python outils/build.py`, `python tests/test_equivalence.py 200` → `"diff": 0`.

## 9. Accès

- GitHub limité à `wanaturf/dutching_calculator`. Les adresses `*.workers.dev` ne sont pas joignables depuis l'environnement. Aucune clé ni mot de passe ici.

## 10. Message à coller pour la nouvelle conversation

> Reprends le site equilibet.com. Lis CLAUDE.md, puis REPRISE-SESSION.md sur la branche claude/project-thread-8xah5r (git fetch origin claude/project-thread-8xah5r && git checkout claude/project-thread-8xah5r). Continue à la section 5, « Reste ». N'envoie rien et ne fusionne rien sans mon accord.
