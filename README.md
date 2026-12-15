# Equilibet : répartis tes mises

Equilibet (anciennement WanaTurf) répartit une mise sur plusieurs chevaux (ou plusieurs issues) pour obtenir le même gain quel que soit le gagnant. C'est une application web installable sur téléphone (PWA), qui fonctionne aussi hors connexion.

Version actuelle : **1.7 du 14/12/2026**. © WanaCreations, tous droits réservés.

## Ce que fait l'appli

- **Deux volets, Paris hippiques et Paris sportifs** (barre en bas sur téléphone, onglets en haut sur PC). Chacun garde sa liste et ses réglages ; en Sport, les issues portent un nom (« PSG », « Nul », « 2-1 »).
- **Mise fixe ou gain visé** : on répartit une mise totale, ou on calcule la mise nécessaire pour gagner un montant précis (gain brut, la commission est déduite à la fin).
- **Remboursé** : un cheval non-partant est neutralisé, on récupère sa mise s'il gagne.
- **Décote de 0 à 90 %** : on mise moins sur un cheval auquel on croit moins. Une perte est alors possible s'il gagne, jamais la mise totale ; elle est signalée en rouge.
- **Mise verrouillée** sur une ligne (menu ⋮) : tu fixes sa mise, les autres sont calculées pour le même retour, et la mise totale en découle.
- **Commission** (bourses de paris), **cotes au dixième ou au centième**, boutons − et + pour ajuster les cotes.
- Français ou anglais, euro ou livre, mode clair ou sombre. Les réglages sont mémorisés sur l'appareil.

## Organisation des dossiers

| Dossier | Contenu |
|---|---|
| `site/` | **Le site prêt à publier.** C'est ce dossier que Cloudflare met en ligne. |
| `source/` | Les sources : `app.html` (squelette de la page), `css/`, `html/` et `js/` (morceaux de l'interface, rassemblés par le build), `engine.js` (calculs), polices, icônes. |
| `outils/` | `build.py` fabrique `site/` à partir de `source/`. `icones.py` régénère les icônes. |
| `tests/` | `test_equivalence.py` compare les calculs avec l'ancienne calculatrice. |
| `reference/` | L'ancienne calculatrice (version Gemini), qui sert de référence aux tests. |
| `marque/` | Logos en SVG (or pour fond sombre, marine ou clair pour fond clair), icône, images d'origine. |
| `docs/` | Choix de conception, bilan stratégique, et fiche pour reprendre le projet avec Claude. |
| `wrangler.jsonc` | Réglages de publication pour Cloudflare Workers. |

## Publier sur Cloudflare

Le site est publié par Cloudflare **Workers**, dans le projet `dutching-calculator` relié à ce dépôt GitHub. Le fichier `wrangler.jsonc`, à la racine, lui indique de publier le dossier `site` tel quel : aucun programme côté serveur, aucune commande de build. Le nom inscrit dans ce fichier doit rester identique au nom du projet dans Cloudflare.

- **Branche `main`** : chaque envoi est publié automatiquement à l'adresse officielle (`dutching-calculator.<ton-sous-domaine>.workers.dev`, en attendant un nom de domaine).
- **Autres branches** : chaque envoi crée un **aperçu** avec sa propre adresse, pour tester sur téléphone et sur PC avant de fusionner dans `main`. Pour trouver cette adresse : sur GitHub, à côté du commit, clique sur la coche verte puis sur *Details* en face de « Workers Builds: dutching-calculator ». Ne pas installer l'appli depuis un aperçu : la tester dans le navigateur.
- **Si une publication échoue** (croix rouge sur GitHub), le même lien *Details* mène au journal de Cloudflare, qui en donne la cause.
- Le fichier `site/_headers` (règles de cache) est pris en compte tel quel.

Important : une appli installée reste liée à son adresse. Si l'adresse change (passage de Netlify à Cloudflare, nouveau nom de domaine), il faudra la réinstaller. Mieux vaut brancher le nom de domaine définitif avant de diffuser l'appli.

## Modifier et republier

1. Modifie le morceau voulu dans `source/css/`, `source/html/` ou `source/js/` (ou `source/app.html`, `source/engine.js`).
2. Dans `outils/build.py`, change `VERSION` et `DATE`.
3. Lance `python outils/build.py` (Python 3 suffit, rien à installer).
4. Ouvre `apercu.html` dans ton navigateur pour vérifier.
5. Envoie les modifications sur une branche GitHub, teste l'aperçu sur téléphone et sur PC, puis fusionne dans `main` pour publier.

Les téléphones qui ont installé l'appli affichent alors « Mise à jour disponible » avec un bouton Actualiser.

## Tests (facultatif)

Les tests demandent Playwright : `pip install playwright` puis `playwright install chromium`.

```
python outils/build.py
python tests/test_equivalence.py 200
```

Le résultat doit indiquer `"diff": 0` : les calculs sont identiques à l'ancienne calculatrice sur 200 cas tirés au hasard.

## Historique

| Version | Date | Principales évolutions |
|---|---|---|
| 1.0 à 1.2 | 11/12/2026 | Refonte complète de l'ancienne calculatrice : design bleu marine et or, téléphone d'abord, PWA installable, logos vectorisés, décote, remboursé en gain visé, bandeau de mise à jour, numéro de version. |
| 1.3 | 11/12/2026 | Boutons − et + sur les cotes, décote réglable de 0 à 90 %, écran de lancement. |
| 1.4 | 12/12/2026 | Ticket compact toujours complet, Entrée ferme le clavier en fin de liste, + sur cote vide = 2, cotes au dixième ou au centième, montant sélectionné en mise à la main. |
| 1.5 | 12/12/2026 | Écran de lancement avec le logo et un message de bienvenue (2 s), crédit et version dans les Réglages sur téléphone. |
| 1.5.1 | 13/12/2026 | Publication sur Cloudflare. Correction : l'appli s'ouvre hors connexion dès la première visite. |
| 1.6 | 13/12/2026 | Gain visé : la mise totale à jouer est mise en évidence dans un encadré doré, et en doré dans le ticket. |
| 1.6.1 | 13/12/2026 | Message d'installation iPhone adapté au Safari récent (Partager rangé sous « ··· »). Le message « Sélections vidées » reste 3 secondes au lieu de 6. |
| 1.6.2 | 13/12/2026 | Téléphone : champ de la cote élargi comme celui de la décote, boutons − et + des deux lignes alignés ; les montants rétrécissent seulement s'ils ne tiennent pas. |
| 1.7 | 14/12/2026 | Volet Paris sportifs : barre d'onglets en bas sur téléphone (en haut sur PC), une liste et des réglages par volet, issues nommées, cotes au centième et commission désactivée par défaut en Sport. Téléphone : mode et montant dans le ticket du bas (« coupon », gain net à droite), Vider à côté d'Ajouter, commission dans les Réglages ; cartes de 122 px (numéro en pastille de couleur en Turf, Remboursé à côté du brut, décote dans le menu ⋮). Dessin du jockey retiré (fond uni). |

## Licences

- Code et logos : © WanaCreations, tous droits réservés.
- Polices Barlow et Barlow Condensed : SIL Open Font License (`source/fonts/LICENSE-OFL.txt`).
