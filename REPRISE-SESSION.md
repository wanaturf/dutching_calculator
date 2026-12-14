# Fichier de reprise : WanaTurf

Rédigé le 14/12/2026 et mis à jour à 402 000 jetons de contexte (rappel automatique des 40 %), pour repartir sur une nouvelle conversation sans compactage.
Les informations ci-dessous ont été vérifiées par commande au moment de l'écriture.

## 1. En-tête

- **Projet** : WanaTurf, calculatrice de dutching en PWA (appli web installable, utilisable hors connexion).
- **Dépôt** : `wanaturf/dutching_calculator` (GitHub).
- **Branche de travail de la conversation précédente** : `claude/modest-lamport-wodpvj`. Chaque nouvelle session cloud reçoit sa propre branche `claude/…` : c'est elle qu'il faut utiliser.
- **`main`** : `cf8bd50` « Version 1.6.2 : lignes Cote et Décote alignées sur téléphone » (production, inchangée).
- **Branche de travail** : en avance sur `main` avec le plan Paris sportifs, la maquette du volet Sport (dernier commit de code : `1cb881a`) et ce fichier. **Ne pas fusionner dans `main` sans accord** : la maquette n'est pas validée.
- **Version publiée** : **1.6.2 du 13/12/2026** (`VERSION`/`DATE` dans `outils/build.py`, `site/version.json`). Publication Cloudflare de `cf8bd50` : « Workers Builds: dutching-calculator », réussie le 13/12/2026 à 22 h 23 (UTC).
- **Environnement cloud** : « dutching_calculator » (personnel), dépôt `wanaturf/dutching_calculator`, réseau limité (gestionnaires de paquets autorisés), variables `CLOUDFLARE_ACCOUNT_ID` et `WRANGLER_SEND_METRICS=false`, aucun secret réseau. Script d'installation : `pip install -q playwright`, puis installation de la règle « fichier de reprise » (voir section 3).
- **Hébergement** : Cloudflare **Workers** (pas Pages), projet `dutching-calculator`, réglé par `wrangler.jsonc`.

## 2. Consignes et préférences de l'utilisateur

- Toujours répondre **en français**. L'appli tutoie l'utilisateur.
- Niveau : « je suis novice mais je me débrouille correctement ». Expliquer simplement, guider pas à pas pour Cloudflare et GitHub.
- Toutes les règles de `CLAUDE.md` (racine du dépôt) s'appliquent. Les plus importantes :
  - **ne jamais modifier les formules de calcul sans accord explicite** (`source/engine.js` et tout montant affiché) ;
  - **ne jamais envoyer ni fusionner sur `main` sans accord** : `main` = production publiée automatiquement ;
  - à chaque livraison : nouvelle `VERSION` et `DATE` dans `outils/build.py`, `python outils/build.py`, `python tests/test_equivalence.py 200` avec `"diff": 0`, rappeler la version affichée ;
  - ne jamais modifier à la main les fichiers produits par le build (`site/…`, `apercu.html`) ;
  - tester à 360 et 390 px (téléphone), 1024 et 1440 px (PC), en clair et en sombre ; vérifier qu'aucun montant ne déborde à 360 px.
- Demande citée mot pour mot : « je veux pouvoir controler sur smartphone et pc à chaque changement ». D'où la façon de travailler : changement sur une branche, build, tests, envoi, l'utilisateur teste l'aperçu Cloudflare, puis fusion dans `main` seulement s'il dit oui.
- Demande citée mot pour mot (règle valable pour tous les projets) : « a chaque fois que j'arrive à 40% plutot que de compacter la conversation prépare un fichier d'instructions détaillée pour repartir sur une nouvelle conversation afin d'éviter les effets d'hallucinations. N'oublie rien dans le fichier de ce qui est important. garde cela en mémoire pour l'appliquer à chaque fois quelque soit le pojet dans claude code ».

## 3. Ce qui a été fait dans la conversation précédente

| Commit | Contenu | Vérification |
|---|---|---|
| `dcd9334` | `CLAUDE.md` créé (règles, architecture, choix de conception) ; README et `docs/BILAN.md` passés de Netlify à Cloudflare | build + test d'équivalence `"diff": 0` |
| `673b812`, `0dff077` | `wrangler.jsonc` (le projet Cloudflare est un projet Workers) ; ajout du bloc `"previews": {}` exigé par `npx wrangler preview` | aperçu Cloudflare réussi |
| `0a0f2f1` | Documentation de la publication sur Cloudflare Workers | publication réussie |
| `4772ac2` | **1.5.1** : l'appli s'ouvre hors connexion dès la première visite (page mise en cache sous `./` seulement, jamais une réponse redirigée) | simulation `wrangler dev` : 4 cas hors connexion OK |
| `12da0f5` | **1.6** : en gain visé, « Mise totale à jouer » dans un encadré doré, et « Mise totale » en doré dans le ticket | captures téléphone et PC, FR et EN |
| `e097e45` | **1.6.1** : message d'installation iPhone « Touche Partager (ou « ··· » puis Partager), puis « Sur l'écran d'accueil » » ; « Sélections vidées » ne reste que 3 s (au lieu de 6) | émulation iPhone 13 ; annulation à 2 s OK |
| `cf8bd50` | **1.6.2** : téléphone, lignes Cote et Décote alignées (champ 62 px, ou 52 px sous 390 px ; boutons alignés) ; mise et brut rétrécissent seulement s'ils ne tiennent pas | alignement parfait de 360 à 430 px, aucun débordement ; PC inchangé au pixel près |

Test d'équivalence après chaque build : `{"cases": 200, "rows": 2433, "diff": 0, "ok": 188, …}`.

**Règle « fichier de reprise à 40 % » (tous projets)**, mise en place le 14/12/2026 :
- `~/.claude/CLAUDE.md` : la règle et la liste de ce que doit contenir `REPRISE-SESSION.md` ;
- `~/.claude/hooks/reprise.py` : rappel automatique à **400 000 jetons, soit 40 % d'une base de 1 million** (précision de l'utilisateur : « 40% = 400k tokens par rapport à une base de 1 million »), puis à 500 000, 600 000… ; après un compactage, rappel immédiat ;
- `~/.claude/settings.json` : branche ce rappel sur l'envoi d'un message, après chaque outil, et au redémarrage après compactage ; règle aussi le compactage automatique à 1 million (`autoCompactWindow`), sinon il passerait avant le rappel (il était sur « Auto (400 k) ») ;
- le script d'installation de l'environnement « dutching_calculator » recrée ces trois fichiers à chaque nouvelle session.
- Vérifié dans cette session : le rappel s'est déclenché tout seul (avec l'ancienne base de 400 000, corrigée ensuite). Le script d'installation a été testé dans un dossier vide (fichiers identiques, relançable sans doublon). **Pas encore prouvé dans une session neuve** : à contrôler au début de la prochaine (section 8).
- Calcul : jetons du dernier message ÷ 1 000 000 (même nombre de jetons que la jauge « Contexte » de l'appli). Variables `REPRISE_FENETRE` et `REPRISE_SEUIL` pour changer.

## 4. Où on en est

- Aucune modification de WanaTurf en cours : tout est publié (1.6.2), la branche et `main` sont identiques (avant ce fichier).
- **Règle étendue aux autres projets** : le même script (sans la ligne Playwright) est enregistré dans l'environnement **Default** (fait le 14/12/2026, validé par l'utilisateur). Pas encore prouvé dans une session neuve sur Default.
- **Chantier en cours : volet Paris sportifs.** Plan complet et décisions dans `docs/PLAN-PARIS-SPORTIFS.md` (à relire en premier). Décisions de l'utilisateur : nom WanaTurf gardé pour l'instant, étapes 1 → 2 → 3, « Remboursé » et décote gardés en Sport, 3 lignes par défaut (téléphone et PC), pas de freebets pour l'instant ; étude des marchés faite.
- **Maquette de l'étape 1, construite dans le vrai code** (commits `4514dd7` puis `1cb881a`, aperçus Cloudflare réussis, version encore 1.6.2) :
  - **barre d'onglets en bas** (demande de l'utilisateur, mot pour mot : « le sélecteur doit être mis, comme ça se fait sur les applications modernes, en bas, avec 2 parties séparées pour les paris hippiques et paris sportifs, et non pas en haut, comme c'est le cas, ça surcharge complètement l'application ») : « Paris hippiques » (icône cheval `#emb`) et « Paris sportifs » (icône ballon), séparées par un trait. Téléphone : barre fixe en bas, le ticket posé au-dessus, barre masquée pendant la saisie (`body.typing`). PC : barre flottante en bas au centre. Variables CSS `--nh` (hauteur de la barre) et `--th` (ticket + barre), calculées par `setTh()` ;
  - listes et format de cote séparés par volet (`S.vol`, `S.vols`, fonction `setVol`) ; issues nommées (`r.name`, champ `.nm`, pastille numérotée `.badge`) ; 3 lignes par défaut en Sport (`defRows` lit `data-vol` sur `<html>`) ; messages « Si PSG gagne » (fonction `sp()`) ; écran de lancement « Prêt pour le prochain match ? » ;
  - vérifié : test d'équivalence `"diff": 0`, aucune erreur dans la console, aucun débordement à 360, 390, 1024 et 1440 px, en clair et en sombre.
  - **En attente de la validation de l'utilisateur** sur cette 2e version (barre en bas).
- **Reste à faire pour finir l'étape 1, une fois la maquette validée** : version 1.7 (`VERSION`/`DATE` dans `outils/build.py`), format d'enregistrement v3 (le volet et les deux listes), relecture des textes FR/EN (titre de colonne « N° » sur PC, libellés d'accessibilité), puis mise à jour de `docs/DECISIONS.md`, `CLAUDE.md` et `README.md`, aperçu, accord, fusion.
- **Nom** : l'utilisateur a choisi **« Dutchy » comme nom de travail, sans choix définitif** (« dutchy pour débuter sans choix definitif »). L'appli affiche encore « WanaTurf » : changer le nom affiché (logo texte, titre, écran de lancement, fichier d'installation) est un changement de marque, à proposer avant de le faire. Vérifications promises et pas encore faites : marques déposées (INPI, EUIPO), noms de domaine `.com` et `.fr`, noms pris sur Google Play et l'App Store. Autres noms proposés : Equimise, Wana, WanaMise, Dutchmate, Mizo, Partio, Kovr, « Mise à part ». WanaBet écarté (un opérateur espagnol semble porter ce nom, à vérifier).
- Prochaines étapes possibles du projet (dans `docs/BILAN.md`), **non demandées pour l'instant** : QR code sur la version PC, choix du nom et du domaine, mode Paris sportifs.

## 5. Décisions prises (et ce qu'il ne faut pas reproposer)

- Garder Cloudflare **Workers** (l'utilisateur a dit « oui »), avec `wrangler.jsonc` ; ne pas repasser sur Pages.
- Un aperçu par branche, testé par l'utilisateur sur téléphone et PC avant chaque fusion.
- Fusion dans `main` en avance rapide : vérifier `git merge-base --is-ancestor origin/main origin/<branche>`, puis `git push origin origin/<branche>:refs/heads/main`.
- Pour la 1.6.1, l'utilisateur a dit : « go pour message d'instal sur iphone pas le reste » : les autres propositions de ce moment-là (dont le QR code PC) ont été écartées à ce moment-là.
- Accès direct à Cloudflare par clé API : **abandonné**. Le formulaire sécurisé restait bloqué (« La saisie est mise en pause… ») et l'utilisateur a refusé deux fois de fournir le secret. Ne pas redemander la clé ; en cas d'échec de publication, demander à l'utilisateur de copier le journal Cloudflare.

## 6. Problèmes rencontrés et solutions

- Première publication en échec : le projet Cloudflare est un projet Workers, pas Pages → ajout de `wrangler.jsonc`.
- Aperçu en échec : « ✘ [ERROR] Your Wrangler configuration is missing a `previews` block » → `"previews": {}` (obligatoire, même vide).
- Hors connexion cassé à la première visite : Cloudflare redirige `/index.html` vers `/` (307) et une réponse redirigée mise en cache bloque l'ouverture → page mise en cache sous `./` uniquement (corrigé en 1.5.1). `html_handling: "none"` est à éviter (la page `/` donne 404).
- Playwright dans des scripts Python lancés avec `-I` : utiliser `executable_path="/opt/pw-browsers/chromium"`.
- Les captures de test : passer par les vrais boutons des Réglages (`.gear`, `button[data-set="lang"]…`) plutôt que d'écrire dans le stockage du navigateur.
- Un style ajouté de l'extérieur est écrasé par les `<style>` de l'appli : modifier `source/app.html` directement.
- Débordement des montants à 360 px après élargissement des champs → variable CSS `--n` (nombre de caractères) + requêtes de conteneur, avec tailles minimales 13 px (mise) et 11 px (brut).
- `developers.cloudflare.com` est bloqué par le réseau de l'environnement : la documentation Cloudflare a été écrite de mémoire.
- Réglages Claude Code (`~/.claude/settings.json`) créés en cours de session : pris en compte après un court délai seulement.

## 7. En attente de l'accord de l'utilisateur / questions ouvertes

- Ménage proposé, non fait : supprimer le jeton Cloudflare inutilisé « wanaturf claude » (sinon il expire seul au bout de 90 jours) ; l'ancienne appli GitHub Netlify est peut-être encore reliée au compte.
- `docs/REPRISE-AVEC-CLAUDE.md` (lignes 7 et 31) et deux commentaires de `source/app.html` (« Netlify build ») parlent encore de Netlify : laissés tels quels, à corriger seulement si l'utilisateur le demande.
- Ce fichier `REPRISE-SESSION.md` est sur la branche de travail ; il n'est pas sur `main` (le mettre sur `main` seulement avec accord).

## 8. Commandes utiles

- Build : `python outils/build.py` (le nom du cache dans `site/sw.js` change à chaque build).
- Test : `python tests/test_equivalence.py 200` → doit afficher `"diff": 0` (cas sans décote : 200 cas, 2433 lignes la dernière fois).
- Résultat de publication d'un commit : `gh api repos/wanaturf/dutching_calculator/commits/<sha>/check-runs` → « Workers Builds: dutching-calculator » `success`.
- Vérifier que la règle de reprise est installée dans une session neuve : `ls ~/.claude/CLAUDE.md ~/.claude/hooks/reprise.py` et `jq '{autoCompactWindow, hooks}' ~/.claude/settings.json` (1000000, et 3 entrées : UserPromptSubmit, PostToolUse, SessionStart « compact »). Demander à l'utilisateur si sa jauge « Contexte » affiche bien un compactage automatique à 1 M.

## 9. Accès et sécurité

- GitHub : accès limité au dépôt `wanaturf/dutching_calculator`, via `gh api` (REST).
- Cloudflare : aucun accès direct (voir section 5). L'identifiant de compte est dans la variable `CLOUDFLARE_ACCOUNT_ID`, ce n'est pas un secret.
- Aucune clé ni mot de passe dans ce fichier ni dans le dépôt.

## 10. Message à coller pour démarrer la nouvelle conversation

> Reprise du projet WanaTurf. Lis d'abord `CLAUDE.md`, puis le fichier de reprise `REPRISE-SESSION.md` et le plan `docs/PLAN-PARIS-SPORTIFS.md` de la branche `claude/modest-lamport-wodpvj` (`git fetch origin claude/modest-lamport-wodpvj`, puis `git show FETCH_HEAD:REPRISE-SESSION.md` et `git show FETCH_HEAD:docs/PLAN-PARIS-SPORTIFS.md`). Travaille à partir de cette branche (fusionne-la dans ta branche de session). Vérifie que la règle « fichier de reprise à 40 % » est bien installée (section 8 du fichier), puis fais-moi un point en quelques lignes et attends mon avis sur la maquette du volet Sport. Réponds-moi toujours en français.
