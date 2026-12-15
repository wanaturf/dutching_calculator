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

- **Interface découpée en morceaux, rassemblés en une seule page** (depuis le 16/12/2026) : `source/app.html` n'est plus que le squelette de la page (en-tête, ordre des morceaux). Chaque ligne `/*@@INCLUDE css/x.css@@*/` (dans un `<style>` ou dans le `<script>`) ou `<!--@@INCLUDE html/x.html@@-->` y est remplacée par `outils/build.py` par le contenu du fichier nommé. Le site produit reste une seule page `site/index.html`, identique à l'ancienne. Le build refuse un fichier de `css/`, `html/` ou `js/` oublié ou inclus deux fois.
  - `source/css/` : `base.css` (couleurs des thèmes, polices), `page.css` (cadre, en-tête), `avis.css` (installation, mise à jour), `montants.css` (mise totale, gain visé, commission), `selections.css` et `cartes-telephone.css` (liste, cartes, tapis de selle, pastilles Sport), `ticket.css`, `volets.css`, `reglages.css`, `fenetres.css` (gain selon le gagnant, partage), `decote.css`, `dictee.css`, `jeu-responsable.css`, `presentation.css`, `pc.css` (tout ce qui est à 1024 px et plus). L'ordre des `<style>` dans `app.html` compte (une règle plus bas l'emporte).
  - `source/html/` : `lancement.html` (écran de lancement, « Tourne ton téléphone »), `en-tete.html`, `avis.html`, `montants.html`, `selections.html`, `ticket.html` (avec le pied de page), `decote-partage.html`, `panneaux.html` (dictée, gain selon le gagnant, Réglages, Régions, Jeu responsable), `presentation.html`.
  - `source/js/` : les morceaux d'un même script, numérotés dans l'ordre d'exécution, mis bout à bout dans un seul bloc `{ … }` (ils partagent toutes leurs variables ; un morceau ne peut utiliser une constante définie dans un morceau suivant qu'à l'intérieur d'une fonction appelée plus tard) : `01-constantes`, `02-langues-textes` (`LC`, `TX`), `03-etat-regions` (`S`, `load`, `save`, régions, aide au jeu responsable), `04-theme-affichage` (`applyStatic`, `rowHTML`, `update`), `05-menus-evenements`, `06-cotes` (formats 5/2 et +150, − et +), `07-glisser-supprimer`, `08-ranger`, `09-fenetre-gain`, `10-partage`, `11-volets-reglages`, `12-ecran` (copie, champs, clavier, coupon, barre cachée), `13-demarrage` (installation, mises à jour, écran de lancement, premier affichage), `14-presentation`, `15-dictee`.
  - Les quatre repères ci-dessous sont ensuite remplacés par `outils/build.py` (ils peuvent se trouver dans un morceau) :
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
