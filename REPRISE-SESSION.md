# Fichier de reprise : Equilibet (ex-WanaTurf)

## 00. Dernière mise à jour : fil « Tester la dictée vocale des cotes » (19/12/2026, après un 3e compactage)

Section la plus récente. Vérifiée par commande le 19/12/2026.

- **Projet / dépôt** : Equilibet, `wanaturf/dutching_calculator` (public : aucune information personnelle, ni sous-domaine Cloudflare).
- **Branche d'aperçu unique** : `claude/project-thread-33683s`, dernier commit `609fe3b`, **version 1.81** du 2026-12-17 (logo à la balance, autre fil). Production (`main`) inchangée (1.6.2). La 1.79 est celle du fil du site (branche 8xah5r). Prochaine version libre probable : **1.82** (à confirmer auprès du coordinateur avant l'envoi).
- **Branche de ce fil** : `claude/project-thread-127f0f` (ce fichier seulement). En local : branche `apercu` qui suit l'aperçu ; envoi par `git push origin HEAD:claude/project-thread-33683s`, **seulement avec l'accord d'Arnaud**. Avant d'envoyer : `git fetch origin claude/project-thread-33683s` puis fusion (garder la version la plus haute dans `outils/build.py`, `git checkout --theirs site apercu.html`, relancer le build).
- **Consignes d'Arnaud** : français, simple ; rien pousser, fusionner ni ouvrir de PR sans son accord ; jamais toucher aux formules (`source/engine.js`) sans accord ; ne pas modifier à la main les fichiers produits par le build ; un « go » sur une maquette ne vaut pas accord d'envoi. **Règle (16/12)** : « la dictée vocale doit tout piloter y compris ouverture mention légales etc tout ce qu'on ajoute » : toute nouvelle fonction = une ligne `VC_CMDS`, un libellé `vcCmdLab`, un cas dans `CMDS` de `tests/interface/voix.py`.
- **Envoyé depuis la 1.56** :
  - 1.62 (`878ad91`) : air entre le ticket et le micro (`ticket.css` : 24 px en bas sur téléphone ; `.tabmic .mc` à `top:-20px`).
  - 1.68 (`90d6f3d`) : la dictée pilote toute l'appli (`VC_CMDS`, `vcCmds`, `vcCmdLab`, `vcRunSet`, `vcRunLock`, `vcOpenCmd` dans `source/js/15-dictee.js`). Bilan : https://claude.ai/artifact/RJV7gjHWv8ssV4RiqATf8E
  - 1.80 (`7381472`) : écoute continue (arrêt au toucher ou après 10 s sans parole, `VC_SILENCE`), texte ajouté au curseur sans rien effacer (`vcBase`, `vcPut`), croix `#vcClr`. Test `tests/interface/dictee-continue.py`. Arnaud (19/12) : « ça marche super bien ».
- **Tâche en cours** (demande d'Arnaud du 19/12) : corriger le pari après coup à la voix (« sur la deuxième ligne c'est remboursé, verrouiller, effacer la ligne, changer la cote… »). Proposition : https://claude.ai/artifact/6fKCAnVGofZu4Wsog58ksu. Arnaud a répondu **« Non aux 3 questions »** : pas de favori/outsider, « annule » ne défait qu'**un seul pas** (lecture à lui confirmer), pas de « monte d'un cran ». Le reste est à coder, **rien n'est encore codé** (dépôt local propre sur 609fe3b) :
  1. désigner une ligne par sa place (la deuxième ligne, la 2e, « ligne 2 » = place, « le 2 » = numéro, la dernière, l'avant-dernière, « celui-là » = dernière citée), en 8 langues ; ne pas confondre avec « en premier » ;
  2. remboursé : plus de mots (NP, retiré, forfait, ne court pas, scratched…) et le retirer (« n'est plus remboursé », « enlève le remboursement du 3 ») ;
  3. cote : « la cote du 3 à 5 », « corrige le 3 à 4,5 », « mets PSG à 2,10 » ;
  4. décote : « décote 30 sur le 7 », « enlève la décote du 7 », « plus de décote » (toutes) ;
  5. verrouiller par place, déverrouiller (« débloque le 3 ») ;
  6. supprimer par place, vider une ligne, déplacer (« mets le 5 en premier / en bas »), échanger (« échange le 3 et le 5 ») ;
  7. montants : augmente/baisse de 20, double, divise par deux (mise et gain visé) ;
  8. « annule » (phrase entière) = défaire la dernière modification vocale, même fenêtre fermée (`vcLast`) ; « le match est annulé » = remboursé ;
  9. pastilles d'aperçu pour chaque correction (ligne absente en rouge) ; textes `VU` en 8 langues, aide `more` FR/EN, cas dans `voix.py`, ligne dans CLAUDE.md.
  Plan : fonction `vcRefs(text, sport)` au début de `parseVoice` (avant `vcCmds`) qui réécrit places et pronoms en formes déjà comprises, en gardant les positions ; nouvelles entrées `VC_CMDS` : nocut, clearrow, move, swap, amt, undo ; élargir lock/unlock. Puis build, tests complets, captures, commit, demander l'accord d'envoi.
- **Constat sur la 1.81** : déjà compris : « le 3 est remboursé », « change la cote du 3 à 5 », « la mise passe à 150 ». Pas compris : « la deuxième ligne est remboursée », « le dernier est remboursé », « le 3 n'est plus remboursé » (lu comme cote), « enlève la décote du 7 » (ligne « @7 »), « efface la ligne 2 » (lu n°2), « verrouille la deuxième ligne », « annule ».
- **Vérifications habituelles** : `python3 outils/build.py` ; `python3 tests/test_equivalence.py 200` → `"diff": 0` ; `python3 tests/test_mise_verrouillee.py` → `{"cas":13,"echecs":0}` ; `python3 tests/interface/<nom>.py site <dossier>` (cap, compact, coupon, dictee-continue, glisser-mode, glisser-reglages, installer, jeu-responsable, memo, mentions, menu-bas, mesure, mise-min, partage, pas-cote, plus-colle, presentation, ranger, region, theme, valider-saisie, voix, volets) ; supprimer les `*.png` de la racine. Chromium : `/opt/pw-browsers/chromium`. Publication : `gh api repos/wanaturf/dutching_calculator/commits/<sha>/check-runs` (90 à 150 s).
- **Pièges** : les tests posent `wanaturf.tour='1'`, `wanaturf.swipehint='2'`, `wanaturf.voicehint='2'`, locale fr-FR ; la France s'ouvre sur Sport (cliquer `#tabbar button[data-vol=turf]`). Dans `VC_CMDS`, passer `sport` (volet dit) plutôt que `sp()`. « mets » est aussi un mot de mise.
- **Limites dites à Arnaud** : la dictée du navigateur passe par Google/Apple (pas hors connexion) ; souvent cassée dans l'appli installée sur iPhone ; pas encore testée sur iPhone.
- **Message à coller pour une nouvelle conversation** : « Reprends le projet Equilibet : lis REPRISE-SESSION.md sur la branche claude/project-thread-127f0f (section 00), puis CLAUDE.md. Tâche en cours : coder les corrections du pari à la voix (proposition validée sauf les 3 questions refusées), puis me demander l'accord d'envoi sur l'aperçu claude/project-thread-33683s. »

## 0. Dernière mise à jour : découpage de `source/app.html` (nuit du 15 au 16/12/2026)

Section la plus récente ; les sections 1 à 10 plus bas datent du 14/12 (version 1.7) et restent valables pour les consignes, mais leurs numéros de version et de commit sont anciens.

- **Demande d'Arnaud** (15/12, 23 h 59, heure de Paris) : « tu peux démarrer la réorganisation du code ». Consigne du projet : ne rien envoyer (push), ne rien fusionner, n'ouvrir aucune PR sans son accord.
- **Base** : branche d'aperçu `claude/project-thread-33683s`, commit `4f6b979` (version **1.40** du 2026-12-15, dictée vocale intégrée).
- **Branche de travail locale** : `claude/project-thread-t3k6lm` (partie de `4f6b979`). **Rien n'est envoyé sur GitHub.** Une sauvegarde des commits est dans les fichiers du projet : `/mnt/project-files/decoupage/travail.bundle` (pour la récupérer dans une nouvelle session : `git fetch /mnt/project-files/decoupage/travail.bundle HEAD:refs/heads/decoupage`, à partir d'un dépôt qui contient `4f6b979`).
- **Commits locaux** :
  - `a780492` : `source/app.html` (3 317 lignes) découpé en 15 fichiers `source/css/`, 9 `source/html/`, 15 `source/js/` ; `app.html` = squelette de 113 lignes avec des lignes `/*@@INCLUDE …@@*/` ou `<!--@@INCLUDE …@@-->`. `outils/build.py` remplace chaque ligne par le fichier (sans sa dernière fin de ligne) et refuse un morceau oublié ou inclus deux fois. Découpage fait par un script à usage unique, aux limites de blocs `<style>`, de sections HTML et d'instructions du script.
  - `672f67b` : documentation (CLAUDE.md « Architecture technique » avec la carte des morceaux, README, `docs/REPRISE-AVEC-CLAUDE.md`, `docs/DECISIONS.md`).
  - le commit qui suit : ce fichier.
- **Vérifications faites** :
  - `site/index.html` et `apercu.html` produits après découpage **identiques octet pour octet** à ceux de la 1.40 (`cmp` avec une copie prise avant) ; seul `site/sw.js` diffère par l'heure du cache, remis comme avant (`git checkout site/sw.js`), car rien ne change pour les téléphones ;
  - `python tests/test_equivalence.py 200` → `"diff": 0` ; `python tests/test_mise_verrouillee.py` → `{"cas":8,"echecs":0}` ;
  - les 14 scripts `tests/interface/*.py` (`python tests/interface/<nom>.py site <dossier>`) : tous « TOUT VA BIEN » ou sans erreur.
- **Pas de nouveau numéro de version** : le site publié serait identique à la 1.40 (la version affichée en bas reste 1.40). Le prochain changement visible prendra le numéro suivant (1.41).
- **Où on en est** : découpage terminé et vérifié. **En attente de l'accord d'Arnaud** pour envoyer `claude/project-thread-t3k6lm` sur la branche d'aperçu `claude/project-thread-33683s` (avance rapide : `git push origin HEAD:claude/project-thread-33683s`), puis vérifier « Workers Builds » sur le commit.
- **Ensuite** : prévenir le fil « Trouver un nom clair pour l'appli » qu'il peut coder le renommage Equilibet / WanaCreations à partir de la branche découpée.
- **Pièges** : les morceaux `js/` ne sont pas des scripts autonomes (ils vivent ensemble dans un bloc `{ }` ; `node --check` sur un seul morceau n'a pas de sens) ; garder leur ordre ; une ligne `@@INCLUDE` doit occuper toute sa ligne, sans espace avant.

Rédigé le 14/12/2026, au rappel automatique des 40 % de contexte (≈ 400 000 jetons sur une base de 1 million), pour repartir sur une nouvelle conversation sans compactage.
Chaque information ci-dessous a été vérifiée par commande au moment de l'écriture.

## 1. En-tête

- **Projet** : WanaTurf, calculatrice de dutching en PWA (appli web installable, utilisable hors connexion), avec désormais deux volets : Paris hippiques et Paris sportifs.
- **Dépôt** : `wanaturf/dutching_calculator` (GitHub, **public** : ne jamais y écrire d'information personnelle, par exemple le sous-domaine Cloudflare de l'utilisateur, qui contient son nom).
- **Branche de travail de cette conversation** : `claude/wonderful-volta-wm1mh9`. Elle contient tout le travail des conversations précédentes (la branche `claude/modest-lamport-wodpvj` y a été fusionnée en avance rapide). Une nouvelle session cloud reçoit sa propre branche `claude/…` : y fusionner celle-ci (`git fetch origin claude/wonderful-volta-wm1mh9` puis `git merge --ff-only FETCH_HEAD`).
- **Dernier commit de code** : `e27b216` « Version 1.7 : disposition B sur téléphone (ticket, Vider, cartes de 122 px) ». Ce fichier et les scripts `tests/interface/` sont dans le commit suivant.
- **`main` (production)** : `cf8bd50` « Version 1.6.2 : lignes Cote et Décote alignées sur téléphone ». Publication Cloudflare réussie le 13/12/2026 à 22 h 23 (UTC). **Version publiée : 1.6.2 du 13/12/2026.**
- **Version en cours (non publiée)** : **1.7 du 14/12/2026** (`VERSION = '1.7'`, `DATE = '2026-12-14'` dans `outils/build.py` ; `site/version.json` = `{"v": "1.7", "d": "2026-12-14"}`).
- **Aperçus Cloudflare réussis** sur la branche : `2b1e62e` (21 h 55 UTC), `d0dec7a` (22 h 14 UTC), `56a01df` (22 h 25 UTC). `e27b216` venait d'être envoyé (construction pas encore vérifiée au moment d'écrire).
- **Adresse de l'aperçu** : `https://<nom-de-branche-avec-tirets>-dutching-calculator.<sous-domaine-de-l-utilisateur>.workers.dev/`, soit pour cette branche `https://claude-wonderful-volta-wm1mh9-dutching-calculator.<sous-domaine>.workers.dev/` (l'utilisateur connaît son sous-domaine ; Claude ne peut pas ouvrir ces adresses, `*.workers.dev` est bloqué par le réseau de l'environnement).
- **Environnement cloud** : « dutching_calculator » (personnel), réseau limité, variables `CLOUDFLARE_ACCOUNT_ID` et `WRANGLER_SEND_METRICS` définies, aucun secret. Script d'installation : Playwright, puis la règle « fichier de reprise » (section 8).
- **Hébergement** : Cloudflare **Workers** (pas Pages), projet `dutching-calculator`, réglé par `wrangler.jsonc`.

## 2. Consignes et préférences de l'utilisateur

- Toujours répondre **en français** ; l'appli tutoie l'utilisateur. Niveau : « je suis novice mais je me débrouille correctement » : expliquer simplement.
- Toutes les règles de `CLAUDE.md` s'appliquent ; les plus importantes :
  - **ne jamais modifier les formules de calcul sans accord explicite** (`source/engine.js` et tout montant affiché) ;
  - **ne jamais envoyer ni fusionner sur `main` sans accord** (`main` = production publiée automatiquement) ;
  - avant un changement important d'écran : proposer (de préférence avec des **images de maquette**) et attendre l'accord ; ne pas remettre en cause `docs/DECISIONS.md` sans demander ;
  - à chaque livraison : `VERSION`/`DATE`, `python outils/build.py`, `python tests/test_equivalence.py 200` avec `"diff": 0`, rappeler la version affichée ;
  - ne jamais modifier à la main `site/…` ni `apercu.html` ;
  - tester à 360 et 390 px (téléphone), 1024 et 1440 px (PC), en clair et en sombre.
- L'utilisateur aime juger sur **images** (planches de maquettes côte à côte) puis sur l'aperçu Cloudflare. Il a rejeté une version codée sans maquette préalable (cartes de 101 px).
- Demandes citées mot pour mot :
  - « je veux pouvoir controler sur smartphone et pc à chaque changement » ;
  - règle des 40 % (tous projets) : « a chaque fois que j'arrive à 40% plutot que de compacter la conversation prépare un fichier d'instructions détaillée pour repartir sur une nouvelle conversation afin d'éviter les effets d'hallucinations. N'oublie rien dans le fichier de ce qui est important. garde cela en mémoire pour l'appliquer à chaque fois quelque soit le pojet dans claude code » ;
  - « les blocs pour chaque sélection sont trop grands, la taille doit rester identiques à ceux des paris hippiques car sinon il faut bcp scroller sur martphone. retire l'image de fond également du cheval garde un fond uni » ;
  - « go pour la pastille dorée pleine et barre en haut sur PC, option b » et « retire le dessin du cheval en fond meme sur paris hippiques » ;
  - « go, finis l'étape 1 en version 1.7 » ;
  - « l'option c est la mieux » et « les cartes ne pourraient pas elles etre plus petites pour chaque sélectionn de façon à voir les 3 lignes pour les paris sportifs pour un écran de taille moyenne dans les standards actuels » ;
  - « ok pour décote mais remboursé il fat le garder » ;
  - « non ça ne me va pas […] le bouton vider ne devrait il pas etre en haut avec l'ajout de sélection ? tout cela permetrait d'avoir des cartes un peu plus grande pour mieux afficher les éléments tel qu'avant. le mo cote est excentré, la pillule remboursé est au milieu de nulle part elle doit être à coté du gain brut calculé. j'ai besoin d'autres propositions de visuels » ;
  - dernier message : « b est la meilleure pour le sport c'est ok, le mot cote n'apparait pas mais est ce important ? le turf pour B doit etre comme le sport, retirer le tapis de selle carré avec le numéro en couleur pour le metttre sous forme de pillule avec le numéro et couleur à la place du nom du club de foot au dessus de la côte ».

## 3. Ce qui a été fait dans cette conversation

| Commit | Contenu | Vérification |
|---|---|---|
| (fusion) | Branche `claude/modest-lamport-wodpvj` fusionnée en avance rapide ; règle des 40 % contrôlée (fichiers présents, `autoCompactWindow` 1000000, 3 déclencheurs ; essai du script : rien à 150 000 jetons, rappel à 402 000) | commandes |
| `d429ed9` | Maquette Sport : carte Sport à la hauteur de la carte Turf (151 px) ; dessin du jockey masqué en Sport | captures, hauteurs mesurées |
| `344ed7f` | Barre des volets option B (fond plus foncé que le ticket, pastille dorée pleine) ; sur PC, onglets dans l'en-tête à côté du logo (2e ligne de 1024 à 1279 px) ; dessin du jockey supprimé partout (symbole `#scene`, 44 Ko de moins) ; `docs/DECISIONS.md` mis à jour | captures 4 largeurs × 2 thèmes |
| `2b1e62e` | **Version 1.7** : réglages de calcul par volet (format v3 `{ v: 3, vol, lang, cur, theme, vols: {turf, sport} }`, reprise des formats v1/v2 et de la maquette) ; Sport par défaut 3 lignes, centièmes, sans commission ; textes Sport (« si le résultat est PSG ou Nul », « chaque issue », « issues remboursées ») ; libellés d'accessibilité ; « Annuler » de Vider fermé au changement de volet ; docs (DECISIONS, CLAUDE.md, README, BILAN, plan) | `diff: 0` ; 19 tests de mémorisation (`tests/interface/memo.py`) |
| `d0dec7a` | Option C « coupon » : mode et montant dans le ticket du bas sur téléphone, commission dans les Réglages (`placeCoupon()` déplace les éléments, les remet dans la carte de gauche sur PC) ; barre cachée pendant la saisie du montant ; Entrée ferme le clavier ; indice « Mise totale » / « Gain brut » | `tests/interface/coupon.py` |
| `56a01df` | Cartes compactes de 101 px (Remboursé en pastille, décote dans le menu ⋮) — **rejetées ensuite par l'utilisateur** (« non ça ne me va pas ») ; corrige « Vider » d'une ligne qui ne vidait pas le nom en Sport | `tests/interface/compact.py` |
| `e27b216` | **Disposition B** (choisie sur maquettes) : ticket avec « Mise fixe / Gain visé » + montant à gauche et gain net à droite ; « Vider » en icône ronde ↺ à côté de « + Ajouter » ; cartes de 122 px dans les deux volets (ligne 1 : nom de l'issue, ou pastille du numéro aux couleurs du tapis de selle en Turf, + « Mise ⧉ » ; ligne 2 : cote − + et mise ; ligne 3 : pastille « Remboursé » collée au brut) ; « Cote » dans le champ vide ; décote dans le menu ⋮ (« Ajouter une décote » / « Retirer la décote », `r.showCut`, classe `cut-on`) ; PC inchangé | `diff: 0` ; memo, compact, coupon : « TOUT VA BIEN » ; captures 360/390/1024/1440 clair et sombre sans débordement ni erreur |
| (ce commit) | Ce fichier ; scripts de test d'interface enregistrés dans `tests/interface/` | les scripts relancés passent |

## 4. Où on en est

- **La 1.7 est complète sur la branche, pas publiée.** Elle contient : volet Sport, barre des volets, réglages par volet, coupon (disposition B), cartes de 122 px, plus de dessin du jockey.
- **L'utilisateur doit tester l'aperçu de `e27b216`** sur téléphone et PC. Lui rappeler de tester sur iPhone la saisie du montant dans le ticket (clavier), non testable ici.
- **Question posée par l'utilisateur, pas encore répondue** : « le mot cote n'apparait pas mais est ce important ? ». Réponse à donner : non, pas important : les boutons − et + autour d'un nombre décimal se comprennent ; « Cote » s'affiche dans le champ tant qu'il est vide ; le tableau du PC garde l'en-tête « Cote » ; les lecteurs d'écran annoncent « Cote PSG » ; les applis de paris affichent la cote sans libellé.
- **Points à montrer à l'utilisateur sur la version B codée** :
  - en Turf, la pastille du numéro (64 × 26 px, couleurs du tapis) est calée à gauche sur la ligne 1, au-dessus de la case vide de gauche ; variantes possibles si ça ne lui plaît pas : pastille centrée au-dessus de la cote, ou pastille sur toute la largeur du nom ;
  - en Turf, la case à gauche de la cote (ligne 2) est vide (en Sport, il y a la pastille numérotée de la ligne) : un deuxième numéro aurait prêté à confusion avec celui du cheval ;
  - à 360 px, « 52,4 % des chances couvertes » passe sur deux lignes à cause des deux boutons du haut (le bas de la 3e carte peut alors passer derrière le ticket) ;
  - le gain net du ticket rétrécit si le montant est long (`--n` posé par le script).
- **Prochaine étape exacte** : réponse sur « Cote » + recueillir l'avis de l'utilisateur sur l'aperçu B ; corriger si besoin (sur maquette d'abord si c'est un changement de disposition) ; puis, **avec son accord**, publier la 1.7 : vérifier `git merge-base --is-ancestor origin/main origin/claude/wonderful-volta-wm1mh9`, puis `git push origin origin/claude/wonderful-volta-wm1mh9:refs/heads/main`, puis contrôler « Workers Builds » sur le commit.
- Ensuite (plan `docs/PLAN-PARIS-SPORTIFS.md`) : étape 2 (modèles de marché et indicateurs, version 1.8), étape 3 (arrondi des mises — accord chiffré obligatoire — et mise minimale, version 1.9).

## 5. Décisions prises (et ce qu'il ne faut pas reproposer)

- Volets : barre d'onglets **en bas** sur téléphone (« Paris hippiques » | « Paris sportifs », séparées par un trait), fond de page plus foncé que le ticket, **pastille dorée pleine** sur le volet choisi ; **sur PC, onglets dans l'en-tête à côté du logo**. Pas d'autre couleur que le doré (le vert et le rouge veulent dire gain et perte).
- **Dessin du jockey supprimé partout** (fond uni). Le logo (tête de cheval + WanaTurf) reste.
- **Chaque volet garde tous ses réglages de calcul** (liste, format des cotes, mode, montants, commission) ; langue, devise, thème communs.
- **Téléphone, disposition B** (voir section 3) : ticket « montant à gauche, gain net à droite », « Vider » en icône ronde en haut, cartes de 122 px identiques dans les deux volets, « Remboursé » collé au brut, décote dans le menu ⋮.
- **Refusé / écarté** : cartes de 101 px avec « Remboursé » en haut de la carte (rejetées) ; proposition A du ticket (montant à droite) ; ligne séparée mode + montant au-dessus du gain net (première version du coupon) ; bandeau collant en haut (option A des dispositions du haut) ; haut compact (option B des dispositions du haut).
- **Sur PC, le nom de l'issue reste au-dessus de la ligne** (99 px par ligne en Sport) : le tableau est déjà à pleine largeur ; une seule ligne demanderait d'élargir la page PC (à proposer plus tard seulement si l'utilisateur le demande).
- Décisions plus anciennes toujours valables : Cloudflare Workers (pas Pages) ; un aperçu par branche ; fusion en avance rapide ; accès direct Cloudflare par clé API **abandonné** (ne pas redemander) ; « go pour message d'instal sur iphone pas le reste » (QR code PC écarté à ce moment-là).

## 6. Problèmes rencontrés et solutions

- L'utilisateur ne voyait pas la 1.7 : il ouvrait l'aperçu de l'**ancienne branche** (`claude-modest-lamport-wodpvj-…`), resté en 1.6.2. Chaque branche a sa propre adresse ; le stockage (listes) est propre à chaque adresse. Proposé : une branche fixe `apercu` pour garder toujours la même adresse (**pas de réponse**).
- `*.workers.dev` refusé par le proxy de l'environnement (HTTP 403) : impossible de vérifier un aperçu soi-même ; se fier au contrôle « Workers Builds » sur GitHub.
- Une piste de grille vide garde ses écarts (`row-gap`) : sur téléphone, `.app` est passé à `row-gap:0` avec des marges, et la ligne Décote est placée en `grid-column:1/-1` (pas dans `grid-template-areas`) pour ne rien ajouter quand elle est masquée.
- `.head` avait `z-index:1` (pour passer au-dessus du filigrane supprimé) : retiré, sinon la barre fixe placée dans l'en-tête serait restée sous le ticket.
- Le test qui appuyait directement sur « + » de la décote a dû passer par le menu ⋮ (la ligne est masquée par défaut).
- Rappels techniques toujours valables : Playwright avec `executable_path="/opt/pw-browsers/chromium"` (ou `CHROME_PATH`) ; passer par les vrais boutons des Réglages pour le thème ; `developers.cloudflare.com` bloqué.

## 7. En attente de l'accord de l'utilisateur / questions ouvertes

- **Publication de la 1.7 en production** (fusion dans `main`) : après son test de l'aperçu B.
- Réponse à faire sur le mot « Cote » (section 4).
- Branche fixe `apercu` pour une adresse d'aperçu stable : proposée deux fois, sans réponse ; ne pas insister.
- Sur PC, monter « Vider » à côté de « + Ajouter » comme sur téléphone : demandé, sans réponse (PC laissé tel quel).
- Nom : « Dutchy » nom de travail, pas définitif ; vérifications (INPI, EUIPO, domaines .com/.fr, magasins d'applis) pas faites. L'appli affiche toujours « WanaTurf ».
- Ménage proposé, non fait : jeton Cloudflare inutilisé « wanaturf claude » ; ancienne appli GitHub Netlify ; mentions « Netlify » dans `docs/REPRISE-AVEC-CLAUDE.md` et deux commentaires de `source/app.html`.

## 8. Commandes utiles

- Build : `python outils/build.py` → « WanaTurf 1.7 du 2026-12-14 : site/ et apercu.html prêts (cache 1.7-…) » (le nom du cache change à chaque build).
- Calculs : `python tests/test_equivalence.py 200` → `{"cases": 200, "rows": 2433, "diff": 0, "ok": 188, …}`.
- Interface (Playwright, à lancer depuis la racine du dépôt) :
  - `python tests/interface/memo.py site` → « TOUT VA BIEN » (mémorisation, 19 contrôles) ;
  - `python tests/interface/compact.py site <dossier>` → « TOUT VA BIEN » (cartes, Remboursé, décote, PC) ;
  - `python tests/interface/coupon.py site <dossier>` → valeurs à True, `'erreurs': []` ;
  - `python tests/interface/cap.py site <dossier> [prefixe]` → captures et JSON : hauteurs de cartes 122 (téléphone), 65 Turf / 99 Sport (PC), aucune entrée `ov` ni `err`.
- Publication d'un commit : `gh api repos/wanaturf/dutching_calculator/commits/<sha>/check-runs` → « Workers Builds: dutching-calculator » `success`.
- Règle de reprise dans une session neuve : `ls ~/.claude/CLAUDE.md ~/.claude/hooks/reprise.py` et `jq '{autoCompactWindow, hooks}' ~/.claude/settings.json` (1000000 ; UserPromptSubmit, PostToolUse, SessionStart « compact »). Elle a fonctionné dans cette conversation : le rappel est arrivé tout seul à ≈ 400 000 jetons.

## 9. Accès et sécurité

- GitHub : accès limité à `wanaturf/dutching_calculator`, via `gh api` (REST). Dépôt **public**.
- Cloudflare : aucun accès direct ; `CLOUDFLARE_ACCOUNT_ID` n'est pas un secret. Clé API refusée deux fois par l'utilisateur : **ne pas redemander** ; en cas d'échec de publication, lui demander de copier le journal Cloudflare.
- Aucune clé ni mot de passe dans ce fichier ni dans le dépôt. Ne pas écrire le sous-domaine `workers.dev` de l'utilisateur dans le dépôt (il contient son nom).

## 10. Message à coller pour démarrer la nouvelle conversation

> Reprise du projet WanaTurf. Lis d'abord `CLAUDE.md`, puis le fichier de reprise `REPRISE-SESSION.md` de la branche `claude/wonderful-volta-wm1mh9` (`git fetch origin claude/wonderful-volta-wm1mh9`, puis `git show FETCH_HEAD:REPRISE-SESSION.md`) et le plan `docs/PLAN-PARIS-SPORTIFS.md`. Travaille à partir de cette branche (fusionne-la dans ta branche de session). Vérifie que la règle « fichier de reprise à 40 % » est bien installée (section 8 du fichier). Puis réponds à ma question sur le mot « Cote » (section 4), fais-moi un point en quelques lignes sur la version 1.7 (disposition B) et attends mon avis sur l'aperçu avant toute publication. Réponds-moi toujours en français.
