# Reprendre le projet avec Claude

## Message à coller pour démarrer

Joins le zip du projet à une nouvelle conversation, puis colle ce texte :

> Voici mon projet WanaTurf, une calculatrice de dutching en PWA (zip joint). Lis d'abord `README.md`, `docs/DECISIONS.md`, `docs/BILAN.md` et `docs/REPRISE-AVEC-CLAUDE.md`, puis dis-moi en quelques lignes ce que tu as compris avant de toucher à quoi que ce soit. Ne change jamais les formules de calcul sans me le demander. Chaque livraison : nouveau numéro de version et date dans `outils/build.py`, build, test d'équivalence, puis le dossier `site` en zip prêt à glisser sur Netlify.

## Façon de travailler

- Tout en français. L'appli tutoie l'utilisateur (« Saisis les cotes… »).
- Avant un changement important (calculs, organisation de l'écran, marque), proposer et attendre l'accord.
- Toujours tester sur téléphone (390 px de large, et 360 px) et sur PC (1024 et 1440 px), en mode clair et en mode sombre.
- Livrer le dossier `site` zippé, et rappeler la version affichée en bas de l'appli.

## Architecture technique

- **Un seul fichier d'interface** : `source/app.html` contient le HTML, le CSS et le JavaScript. Quatre repères y sont remplacés par `outils/build.py` :
  - `/*@@ENGINE@@*/` : le contenu de `source/engine.js` ;
  - `<!--@@HEAD@@-->` : polices et liens PWA (locaux pour `site/`, Google Fonts pour `apercu.html`) ;
  - `/*@@PWA@@*/false` : `true` dans `site/` (installation, service worker, vérification des mises à jour) ;
  - `/*@@VERSION@@*/{ v: 'dev', d: '' }` : la version et la date.
- **Moteur de calcul** : `WTEngine.compute(input)` dans `engine.js`, fonction pure.
  - Entrée : `mode` (`'stake'` ou `'target'`), `total`, `target`, `commissionOn`, `commissionRate`, `rows` (chaque ligne : `odds`, `cut` de `''` à `'0.9'`, `refund`, `manual`, `manualStake`). Les nombres peuvent être saisis avec une virgule.
  - Sortie : `ok`, `mode`, `total`, `target`, `coverage`, `rate`, `errors` (`oddsRange`, `manualTooHigh`, `refundInvalid`, `targetUnreachable`, `negativeProfit`), `rows` (`stake`, `ret`, `gross`, `net`, `chance`, `invalid`, `active`) et `summary` (`finalReturn`, `gross`, `commission`, `net`, `netReturn`, `finalOdds`, `worstGross`, `worstNet`, `uniform`, `bestRows`, `worstRows`, `lossRows`, `sumStakes`).
- **État de l'appli** : objet `S` enregistré dans le stockage du navigateur sous la clé `wanaturf.v1` (`v`, `lang`, `cur`, `theme`, `oddsFmt`, `mode`, `total`, `target`, `commOn`, `rate`, `rows`). Autres clés : `wanaturf.install` (bandeau d'installation repoussé de 3 jours) et `wanaturf.seen` (dernière version vue).
- **Thème** : attribut `data-mode` (`dark` ou `light`) sur `<html>`, posé avant l'affichage par un petit script en tête de page (avec la couleur `meta theme-color` : `#08112C` en sombre, `#E6EAF2` en clair). Réglage `S.theme` = `system` (par défaut depuis la 1.17), `light` ou `dark` ; en `system`, `paintTheme()` suit `prefers-color-scheme` et se met à jour en direct quand le téléphone bascule. Le manifeste garde `#08112C` (une seule couleur possible). Ne pas utiliser `data-theme`, déjà pris par l'aperçu des artefacts Claude.
- **Textes** : objet `TX` avec 8 langues depuis la 1.31 : `fr`, `en`, `de`, `it`, `es`, `sv`, `nb` (norvégien bokmål), `zh` (chinois traditionnel de Hong Kong) ; textes de la présentation dans `TOUR_TX`, de l'écran de lancement dans des `<span lang>`. Nombres et montants selon la langue (`LC`, `lc()` : virgule ou point, séparateur des milliers, symbole devant ou derrière). Toute nouvelle clé doit exister dans les 8 langues. Les éléments portant `data-t="clé"` sont traduits automatiquement.
- **Mise en page** : moins de 1024 px = téléphone (cartes empilées, ticket fixe en bas, réglages dans une feuille) ; 1024 px et plus = PC (deux colonnes, tableau, ticket collant à gauche) ; entre 1024 et 1279 px, les colonnes Chance et Retour sont masquées.
- **Écran de lancement** : masqué sur PC grâce à la classe `nosplash` posée en tête de page ; supprimé par JavaScript au bout de 2,5 s, car le réglage « réduire les animations » coupe les animations CSS.
- **PWA** : `site/sw.js` met tout en cache pour le hors connexion ; `version.json` n'est jamais mis en cache et sert à détecter les nouvelles versions. Le fichier `_headers` règle le cache côté Netlify.

## Tests

- `python tests/test_equivalence.py 200` doit afficher `"diff": 0` (comparaison avec `reference/ancienne-version-gemini.html`).
- Variable d'environnement `CHROME_PATH` pour utiliser un Chrome déjà installé au lieu de celui de Playwright.

## Points ouverts

Voir `docs/BILAN.md`, section « Ordre des étapes » et « Mis de côté pour plus tard ». Correction connue à faire : le message d'installation iPhone dit « Touche Partager », alors que sous iOS 26 ce bouton est rangé derrière « ··· » dans Safari.
