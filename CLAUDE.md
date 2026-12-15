# WanaTurf : consignes pour Claude

WanaTurf est une calculatrice de dutching en PWA (application web installable, utilisable hors connexion). Ce fichier reprend `docs/REPRISE-AVEC-CLAUDE.md` et `docs/DECISIONS.md`. Ces deux documents, avec `docs/BILAN.md` et `README.md`, restent la référence détaillée.

## Règles absolues

- **Ne jamais modifier les formules de calcul sans mon accord explicite.** Cela couvre `source/engine.js` (`WTEngine.compute`) et tout comportement qui change un montant affiché : mises, retours, gains, commission, remboursé, décote, gain visé, arrondis. Proposer le changement, expliquer son effet sur les résultats, puis attendre ma réponse.
- Toute modification de `source/engine.js` doit repasser le test d'équivalence avec `"diff": 0`.
- **Toujours répondre en français.** L'appli tutoie l'utilisateur (« Saisis les cotes… »).
- Ne pas remettre en cause les choix listés dans `docs/DECISIONS.md` sans me le demander.

## Façon de travailler

- Avant un changement important (calculs, organisation de l'écran, marque), proposer et attendre l'accord.
- Toujours tester sur téléphone (390 px de large, et 360 px) et sur PC (1024 et 1440 px), en mode clair et en mode sombre.
- À chaque livraison :
  1. nouveau numéro de version (`VERSION`) et nouvelle date (`DATE`, format AAAA-MM-JJ) dans `outils/build.py` ;
  2. `python outils/build.py` ;
  3. `python tests/test_equivalence.py 200`, qui doit afficher `"diff": 0` ;
  4. rappeler la version affichée en bas de l'appli.
- Ne jamais modifier à la main les fichiers produits par le build (`site/index.html`, `site/sw.js`, `site/manifest.webmanifest`, `site/version.json`, `site/_headers`, `apercu.html`) : modifier `source/` ou `outils/build.py`, puis relancer le build. Le nom du cache dans `site/sw.js` contient l'heure du build : il change à chaque lancement.

## Publication

- Hébergement : **Cloudflare Workers**, projet `dutching-calculator`, relié à ce dépôt GitHub. Le fichier `wrangler.jsonc` publie le dossier `site` tel quel (pas de programme côté serveur, pas de commande de build) : le dossier `site` est construit en local par `outils/build.py`, puis envoyé dans le dépôt.
- `wrangler.jsonc` : `name` doit rester identique au nom du projet Cloudflare ; le bloc `previews` (même vide) est obligatoire, car Cloudflare lance `npx wrangler preview` pour les branches autres que `main`.
- **Branche `main` = production** : chaque envoi sur `main` est publié automatiquement. Ne jamais envoyer ni fusionner sur `main` sans mon accord.
- **Autres branches = aperçus** : chaque envoi crée un aperçu avec sa propre adresse, que je teste sur téléphone et sur PC avant de valider. Façon de travailler : changement sur une branche, build, tests, envoi, puis je teste l'aperçu, puis fusion dans `main` si je suis d'accord.
- Résultat de la publication visible sur GitHub : vérification « Workers Builds: dutching-calculator » sur le commit (`gh api repos/wanaturf/dutching_calculator/commits/<sha>/check-runs`). Le journal détaillé n'est visible que dans le tableau de bord Cloudflare : en cas d'échec, me demander de le copier.
- Le fichier `site/_headers` règle le cache (pris en compte par Cloudflare).
- Une appli installée reste liée à son adresse : changer d'adresse oblige chacun à la réinstaller.

## Architecture technique

- **Un seul fichier d'interface** : `source/app.html` contient le HTML, le CSS et le JavaScript. Quatre repères y sont remplacés par `outils/build.py` :
  - `/*@@ENGINE@@*/` : le contenu de `source/engine.js` ;
  - `<!--@@HEAD@@-->` : polices et liens PWA (locaux pour `site/`, Google Fonts pour `apercu.html`) ;
  - `/*@@PWA@@*/false` : `true` dans `site/` (installation, service worker, vérification des mises à jour) ;
  - `/*@@VERSION@@*/{ v: 'dev', d: '' }` : la version et la date.
- **Moteur de calcul** : `WTEngine.compute(input)` dans `source/engine.js`, fonction pure.
  - Entrée : `mode` (`'stake'` ou `'target'`), `total`, `target`, `commissionOn`, `commissionRate`, `step` (facultatif, arrondi des mises), `rows` (chaque ligne : `odds`, `cut` de `''` à `'0.9'`, `refund`, `manual`, `manualStake`). Les nombres peuvent être saisis avec une virgule.
  - Sortie : `ok`, `mode`, `total`, `target`, `coverage`, `rate`, `errors` (`oddsRange`, `manualTooHigh`, `refundInvalid`, `targetUnreachable`, `negativeProfit`), `rows` (`stake`, `ret`, `gross`, `net`, `chance`, `invalid`, `active`) et `summary` (`finalReturn`, `gross`, `commission`, `net`, `netReturn`, `finalOdds`, `worstGross`, `worstNet`, `uniform`, `bestRows`, `worstRows`, `lossRows`, `sumStakes`).
- **État de l'appli** : objet `S` enregistré dans le stockage du navigateur sous la clé `wanaturf.v1`, format v3 : `{ v: 3, vol, reg, regAuto, lang, cur, theme, vols: { turf: {…}, sport: {…} } }`, chaque volet ayant `oddsFmt`, `mode`, `total`, `target`, `commOn`, `rate`, `minStake`, `rnd`, `rows` (liste `VOL_KEYS`). En mémoire, les réglages du volet affiché sont à plat dans `S` (`S.rows`, `S.mode`…), ceux de l'autre volet dans `S.vols` ; `setVol` passe de l'un à l'autre, `load` reprend aussi les formats v1 et v2 (jusqu'à la 1.6.2 : tout va dans le volet Turf). Autres clés : `wanaturf.install` (bandeau d'installation repoussé de 3 jours) et `wanaturf.seen` (dernière version vue).
- **Volets** : attribut `data-vol` (`turf` ou `sport`) sur `<html>`, posé avant l'affichage comme le thème. Lignes Sport : champ `.nm` (nom de l'issue, `r.name`) et pastille `.badge` au lieu du tapis de selle ; `sp()` vrai en Sport (textes « si le résultat est … »). Barre `#tabbar` : fixe en bas sur téléphone (variables CSS `--nh` hauteur de la barre, `--th` ticket + barre, calculées par `setTh()`), dans l'en-tête sur PC.
- **Thème** : attribut `data-mode` (`dark` ou `light`) sur `<html>`, posé avant l'affichage par un petit script en tête de page (avec la couleur `meta theme-color` : `#08112C` en sombre, `#E6EAF2` en clair). Réglage `S.theme` = `system` (par défaut depuis la 1.17), `light` ou `dark` ; en `system`, `paintTheme()` suit `prefers-color-scheme` et se met à jour en direct quand le téléphone bascule. Le manifeste garde `#08112C` (une seule couleur possible). Ne pas utiliser `data-theme`, déjà pris par l'aperçu des artefacts Claude.
- **Textes** : objet `TX` avec 8 langues depuis la 1.31 : `fr`, `en`, `de`, `it`, `es`, `sv`, `nb` (norvégien bokmål), `zh` (chinois traditionnel de Hong Kong) ; textes de la présentation dans `TOUR_TX`, de l'écran de lancement dans des `<span lang>`. Nombres et montants selon la langue (`LC`, `lc()` : virgule ou point, séparateur des milliers, symbole devant ou derrière). Toute nouvelle clé doit exister dans les 8 langues. Les éléments portant `data-t="clé"` sont traduits automatiquement.
- **Mise en page** : moins de 1024 px = téléphone (cartes empilées, ticket fixe en bas, réglages dans une feuille) ; 1024 px et plus = PC (deux colonnes, tableau, ticket collant à gauche) ; entre 1024 et 1279 px, les colonnes Chance et Retour sont masquées.
- **Écran de lancement** : masqué sur PC grâce à la classe `nosplash` posée en tête de page ; supprimé par JavaScript au bout de 4,5 s (fondu à 4 s), car le réglage « réduire les animations » coupe les animations CSS.
- **PWA** : `site/sw.js` met tout en cache pour le hors connexion ; `version.json` n'est jamais mis en cache et sert à détecter les nouvelles versions. La page est mise en cache sous `./` uniquement, jamais sous `./index.html` : Cloudflare redirige `/index.html` vers `/`, et une réponse redirigée en cache empêche l'ouverture hors connexion.

## Organisation des dossiers

- `site/` : le site prêt à publier (produit par le build).
- `source/` : `app.html` (interface), `engine.js` (calculs), polices, icônes.
- `outils/` : `build.py` fabrique `site/` et `apercu.html` à partir de `source/` ; `icones.py` régénère les icônes.
- `tests/` : `test_equivalence.py` compare les calculs avec l'ancienne calculatrice.
- `reference/` : l'ancienne calculatrice (version Gemini), référence des tests. Ne pas la modifier.
- `marque/` : logos en SVG, icône, images d'origine.
- `docs/` : choix de conception, bilan stratégique, fiche de reprise.

## Tests

- Prérequis : `pip install playwright` puis `playwright install chromium`. La variable d'environnement `CHROME_PATH` permet d'utiliser un Chrome déjà installé.
- `python outils/build.py` puis `python tests/test_equivalence.py 200` : le résultat doit afficher `"diff": 0` ; `python tests/test_mise_verrouillee.py` doit afficher `"echecs": 0` (comparaison avec `reference/ancienne-version-gemini.html` sur 200 cas tirés au hasard). Les cas avec décote ne sont pas comparés, l'ancienne version ne la connaissait pas.

## Choix de conception à respecter (résumé de `docs/DECISIONS.md`)

### Calculs

- Formules inchangées : sans décote, résultats identiques à l'ancienne calculatrice.
- Arrondi au centime pour les mises affichées, par défaut. Depuis la 1.10, arrondi à 0,10 ou 1 (kr, HK$ : 1 ou 10) au choix, par volet : option `step` de `WTEngine.compute` (sans effet à 0,01), retours et gains recalculés avec les mises arrondies ; mise fixe = total respecté (plus forts restes), gain visé = au plus proche.
- Mise minimale (1.10), par volet, saisie par l'utilisateur (vide par défaut) : alerte orange seulement (carte, bandeau du ticket avec bouton « Passer à … » qui change la mise totale ou le gain visé). Aucun montant ne change.
- Gain visé = gain brut : la commission est déduite à la fin (50 € visés avec 5 % de commission donnent 47,50 € encaissés). C'est voulu.
- Commission sur la somme finale seulement ; le « Brut » de chaque ligne est avant commission.
- Remboursé (non-partant) : mise = mise totale / cote, donc s'il gagne on récupère la mise totale (gain nul). Fonctionne aussi en gain visé : les autres chevaux restent calés sur le gain visé.
- Décote de 0 à 90 %, par pas de 10 (remplace l'ancien mode « Manual ») : le cheval décoté rapporte (1 − décote) fois le retour des autres. Le gain peut devenir négatif, jamais au point de perdre la mise totale. La perte est surlignée sur la ligne et rappelée en rouge dans le ticket.
- Décote sans effet (1.8.9) : avec moins de 2 sélections « normales » (cote saisie, ni remboursée ni à la main), la décote s'annule (elle n'a personne à qui se comparer) ; la pastille « Décote » est alors grisée (téléphone), boutons grisés sur PC ; la valeur reste en mémoire (`noEff`, affichage seul, choix d'Arnaud).
- **Mise verrouillée** (1.37, remplace la mise à la main ; maquette validée par Arnaud le 15/12/2026) : menu ⋮ « Verrouiller la mise », une seule ligne à la fois, champ avec cadenas (reprend la mise affichée, entièrement sélectionnée). La mise saisie fixe le retour commun R = mise × cote ; les autres lignes sont calées dessus ((1 − décote) × R / cote), les remboursées sur la mise totale, et la mise totale devient un résultat : (mise + R × Σ(1 − décote)/cote) / (1 − Σ 1/cote des remboursés). Mise fixe / gain visé sont mis de côté (montants gardés, retrouvés en déverrouillant) : ticket du téléphone avec la pastille dorée « Verrouillée N°1 » et la mise totale en doré ; PC avec l'encadré « Mise verrouillée · N°1 : 20 € » et « Mise totale à jouer ». Arrondi : les autres mises au plus proche, jamais la mise verrouillée. Mise minimale : alerte sans bouton « Passer à ». Les anciennes listes avec mise à la main deviennent verrouillées (mêmes champs `manual`, `manualStake`). Test `tests/test_mise_verrouillee.py` ; les cas de mise à la main sont sortis du test d'équivalence.

### Saisie

- Cotes au dixième (PMU), au centième, anglaises (5/2) ou américaines (+150), réglées par volet. − et + avancent de 0,1 ou 0,01 (cote minimale 1,1 ou 1,01), ou suivent l'échelle anglaise ou américaine (`FRAC_LADDER`, `US_LADDER`). Le texte saisi reste dans `r.odds` ; `oddsVal()` le lit selon le format, `oddsEng()` envoie au moteur la cote décimale exacte (rien ne change en dixièmes et centièmes). Saisie : la virgule écrit « / » en anglais, « − » en américain (`cleanOdds`). Changer de format convertit les cotes (`convertRows`).
- Une cote hors format n'est jamais modifiée d'elle-même ; elle se cale au prochain appui sur − ou +.
- + sur une cote vide met 2 ; appui long = défilement de plus en plus rapide. Sur PC : flèches haut et bas = un pas, avec Maj = dix pas.
- Entrée passe à la cote suivante (au numéro de tapis suivant depuis un numéro de tapis, au nom suivant depuis un nom d'issue en Sport, 1.30) ; sur la dernière ligne, ferme le clavier. Une ligne ne s'ajoute que par le bouton Ajouter, qui n'ouvre pas le clavier.
- Toucher une mise la copie. Pas de case « Placé ».
- **Partager les mises** (1.21) : bouton ⇧ entre Vider et « + » sur téléphone, « Partager » à côté de « Vider » sur PC. Il ouvre un aperçu de l’image des mises (dessinée dans un canvas, 1080 px de large, thème affiché, logo de l’en-tête : volet et mode, date et heure, gain net en grand ou « si le n°5 ou le n°8 gagne » avec le pire cas dessous, chaque sélection avec cote et mise dorée, mise totale, retour, cote finale, commission, « Calculé avec WanaTurf »). Téléphone : « Partager » envoie l’image SEULE au menu de partage (sur iPhone, image + texte ensemble perd l’un des deux, surtout dans WhatsApp), « Copier le texte » copie un résumé aéré (1.24 : mise totale en tête, puis les mises, puis le gain net, retour et cote finale, séparés par des lignes vides) ; sans partage d’image possible, « Télécharger ». PC : « Copier l’image », « Télécharger », « Copier le texte ». Affichage seul, aucun calcul (`shareData`, `drawShare`, `openShare`, test `tests/interface/partage.py`).
- Champs de nombres : au toucher, tout le nombre est sélectionné pour être remplacé (règle commune `NUM_FIELD` / `selectAll`, pour tout champ `inputmode="decimal"` ou `"numeric"`).
- Téléphone : glisser une carte vers la gauche la supprime (fond rouge « Supprimer », « Annuler » pendant 3 s). Comme dans le menu ⋮, la liste garde au moins 2 lignes : la carte revient alors en place (« Au moins 2 lignes »). Glisser vers la droite (au-delà d’un quart de la carte) active ou retire « Remboursé » (fond doré, comme la pastille Remboursé activée), en Turf comme en Sport, sauf avec une mise à la main. Rien sur PC. En Turf, supprimer une ligne (glissement ou menu ⋮) ne renumérote pas les autres chevaux. Indice (1.18) : aux deux premiers lancements sur téléphone (après l’écran de lancement, ou après la présentation au tout premier), la 1re carte glisse seule à gauche (rouge, flèche ←, poubelle, « Supprimer ») puis à droite (doré, « Remboursé », flèche →), sans rien changer ; un toucher l’arrête ; plus jamais une fois qu’on a glissé une carte (clé `wanaturf.swipehint`, posée à 2 par les tests d’interface).
- **Ranger les lignes** (1.34, choix d’Arnaud : deux façons, comme Remboursé) : changer l’ordre ne change aucun montant. « ⇅ Trier » (pastille à côté du titre « Sélections » sur téléphone, bouton à côté d’« Ajouter » sur PC) ouvre un menu : Cote (favori d’abord), Numéro (Turf) ou Nom A → Z (Sport), Mise (plus grosse d’abord) ; « Annuler » pendant 3 s. Téléphone : appui long (0,45 s, doigt immobile) sur une carte, hors des boutons − + et ⋮ : la carte se soulève (contour doré, petite vibration), un emplacement en pointillés montre où elle se pose (une carte est dépassée dès que le bord de la carte tenue passe son milieu, 1.36), la page défile seule près du haut ou du ticket ; un mouvement avant l’appui long reste un défilement ou un glissement gauche/droite. PC : poignée ⠿ à gauche de chaque ligne (souris), flèches haut et bas sur la poignée au clavier. En Turf, un cheval sans numéro saisi garde celui qu’il affichait ; en Sport, la pastille garde sa couleur (`r.ci`). Indice : 3e temps ajouté à l’indice des gestes (1.18), la 1re carte se soulève et descend avec la bulle « Appui long, puis glisse pour ranger ». Test `tests/interface/ranger.py`.

### Écran

- Ticket du bas (téléphone) en « coupon », toujours complet, sans dépliage : à gauche « Mise fixe | Gain visé » et le montant, à droite le gain net (éléments déplacés par `placeCoupon()`, remis dans la carte de gauche sur PC), puis Retour, Cote finale, Commission. « Vider » en icône ronde à côté de « + Ajouter » sur téléphone (dans le ticket sur PC). Sur téléphone, la commission est dans les Réglages. Pas de texte d'aide, sauf l'alerte rouge de perte et la ligne grise quand le gain dépend du gagnant (« si le n°3 ou le n°5 gagne », « le n° » répété) : sur PC, sous le gain net ; sur téléphone, icône ⓘ verte (⚠ rouge si perte) à côté de « Gain net » ; un toucher ouvre une fenêtre centrée (1.8.5, `#winDlg`, `fillWin()`) : grande icône, titre « Ton gain dépend du gagnant » ou « Attention : perte possible » (sans la phrase du ticket, 1.8.7), puis, sous des en-têtes lisibles (« Si ce cheval gagne » ou « Si c’est le résultat » / « Gain net », 1.22), le gain net de chaque sélection (pastille, Remboursé ou Décote, montant ; pertes encadrées en rouge) et le bouton « Compris ». Affichage seul, aucun calcul.
- Gain visé : mise totale à jouer dans un encadré doré sur PC (entre le gain visé et la commission), et « Mise totale » en doré dans le ticket. Rien ne change en mise fixe.
- Téléphone : cartes de 122 px, même disposition en Turf et en Sport (ligne 1 : nom de l'issue, ou pastille du numéro aux couleurs du tapis de selle en Turf ; ligne 2 : cote et mise ; ligne 3 : pastille « Remboursé » `.rchip` collée au brut). « Cote » s'affiche dans le champ vide. Décote (1.8.15) : pastille `.dchip` à côté de « Remboursé », sous le − et le + ; « Décote −30 % » en doré une fois réglée, grisée si sans effet, remboursé ou mise à la main. Elle ouvre le panneau du bas `#cutSheet` (`openCut`, `fillCut`) : 10 boutons de « Aucune » à « −90 % », un toucher applique et ferme ; en dessous, le brut s'il gagne et « sans décote : … ». Plus de ligne Décote sur la carte ni de « Décote » dans le menu ⋮. PC inchangé (colonne Décote). Mise et brut ne rétrécissent que s'ils ne tiennent pas (variable CSS `--n` = nombre de caractères, posée par le script, et requêtes de conteneur). Toujours vérifier qu'aucun montant ne déborde à 360 px.
- Vider remet la liste à zéro, avec 3 secondes pour annuler.
- Lignes par défaut : Turf 7 sur PC, 2 à 4 sur téléphone selon la hauteur (recalculé tant que la liste est vide) ; Sport 3 partout.
- Téléphone : « + Ajouter » en bouton rond « + » et phrase d'aide sur une ligne, pour que 4 lignes tiennent dès 739 px de haut.
- Téléphone (1.8.16) : la barre « Sélections » (Vider et « + ») reste collée en haut pendant le défilement, sans hauteur en plus ; chaque nouvelle ligne s'affiche juste au-dessus du ticket. Trait et ombre dessous seulement une fois collée (classe `stuck`). PC inchangé.
- Volets : barre d'onglets en bas sur téléphone (pastille dorée pleine sur le volet choisi), onglets dans l'en-tête à côté du logo sur PC (2e ligne entre 1024 et 1279 px). Carte Sport sur téléphone de la même hauteur que la carte Turf (122 px). Chaque volet garde sa liste et ses réglages de calcul ; Sport : centièmes, sans commission par défaut. Pas de dessin du jockey (fond uni).
- Pied de page (crédit et version) : en bas de l'écran sur PC, en bas des Réglages sur téléphone.
- Écran de lancement : 4 s, téléphone et tablette seulement, logo camembert animé (3 parts et signe = au centre depuis la 1.20, aussi en haut à gauche de l’appli ; la tête de cheval reste sur l’onglet Paris hippiques), nom WanaTurf, le dutching en image animée (1.20 : 3 mises → « 200 », « Le même retour, quel que soit le gagnant », montants de la présentation dans la monnaie choisie) et « Bienvenue ! Prêt pour ton prochain pari ? », suit le thème, un toucher le passe.
- Présentation du dutching (1.11, `#tour`, `openTour`, `renderTour`, textes `TOUR_TX`) : 4 écrans (principe, exemple 100 sur les cotes 4, 5 et 20 en Turf ou 5, 5 et 10 en Sport avec mises 50/40/10 ou 40/40/20 et 200 de retour, le risque −100 si un autre gagne, « À toi de jouer » en 3 gestes). S'ouvre seule au tout premier lancement (rien d'enregistré, clé `wanaturf.tour` absente), une seule fois ; pas pour les utilisateurs existants. Relançable par « Comment ça marche ? » en bas des Réglages. Plein écran sur téléphone et tablette (glisser du doigt ou « Suivant », « Passer »), fenêtre centrée sur PC (flèches, Échap). Suit le volet, la langue, la monnaie et le format de cote. « Essayer avec l'exemple » remplit la liste du volet (100 en mise fixe, commission coupée, « Annuler » 3 s). Affichage seul, aucun calcul. Les tests d'interface posent `wanaturf.tour` pour ne pas l'ouvrir.
- Installation proposée uniquement sur téléphone et tablette, jamais sur PC. Message iPhone : « Touche Partager (ou « ··· » puis Partager), puis « Sur l’écran d’accueil » ».
- Mise à jour : comparaison avec `version.json` (à l'ouverture, au retour dans l'appli, toutes les 15 minutes), bandeau « Mise à jour disponible » avec bouton Actualiser.

### Préférences et identité visuelle

- Région (1.9) : réglage `S.reg` (16 régions, tableau `REGIONS`), détecté au premier lancement par `detectRegion()` (langue du téléphone) ; il règle langue, monnaie (`CURS` : €, £, $, kr, CHF, HK$, affichage seul), format des cotes de chaque volet et volet d'ouverture (`setRegion`). `S.regAuto` vrai tant que la région détectée n'a pas été changée. Ancien enregistrement sans région : réglages gardés, région France. Thème « Système » par défaut (suit le téléphone), jamais réglé par la région. Langues (1.31) : FR, EN, DE, IT, ES, SV, NB, ZH (chinois traditionnel pour Hong Kong, pas de mandarin/simplifié : choix d'Arnaud) ; choix dans une liste (bouton « Langue › », même panneau que les régions). Langue au 1er lancement = celle du téléphone si elle existe dans l'appli, sinon anglais ; choisir une région met sa langue. Les 6 nouvelles langues sont à faire relire par un locuteur natif. Détails dans `docs/DECISIONS.md`.
- Par défaut en France : français, euro, thème Système, volet Paris sportifs, cotes au dixième en hippique (au centième en Sport). Mémorisés sur l'appareil.
- Couleurs, polices (Barlow, Barlow Condensed, hébergées avec le site) et usage des logos : voir `docs/DECISIONS.md`, section « Identité visuelle ».
- Réglages (1.13) : une liste groupée qui tient sans défiler sur téléphone (dès 360 × 740) : « Région › » (liste des régions), puis deux rubriques repliées, une seule ouverte à la fois (`setAcc`, refermées à chaque ouverture), avec leur résumé sous le titre (`paintSums`) : « Langue, monnaie et cotes » (EN | FR, € | £ | $ | kr | HK$ | CHF, 3,5 | 3,45 | 5/2 | +150) et « Mises (volet affiché) » (« Mise minimale » et « Arrondi des mises », 1.10) ; puis « Apparence » sur une ligne (Système | Clair | Sombre avec icônes, 1.17, et une ligne grise dessous qui explique le choix : « Suit ton téléphone · sombre en ce moment » ou « Toujours clair, peu importe le réglage du téléphone »), et « Comment ça marche ? ». Monnaies classées par importance (choix d'Arnaud) : €, £, $, puis kr, HK$, CHF en dernier. Pas de drapeaux. Sur PC, un seul bouton dans l'en-tête (« France · € · 3,5 ») ouvre le même panneau. Les tests d'interface ouvrent la rubrique (`[data-acc=loc]` ou `[data-acc=stk]`) avant de toucher un bouton.

## Points ouverts

Voir `docs/BILAN.md`, sections « Ordre des étapes » et « Mis de côté pour plus tard ».
