# WanaTurf : calculatrice de dutching

WanaTurf répartit une mise sur plusieurs chevaux (ou plusieurs issues) pour obtenir le même gain quel que soit le gagnant. C'est une application web installable sur téléphone (PWA), qui fonctionne aussi hors connexion.

Version actuelle : **1.5 du 12/12/2026**. © WanaTurf, tous droits réservés.

## Ce que fait l'appli

- **Mise fixe ou gain visé** : on répartit une mise totale, ou on calcule la mise nécessaire pour gagner un montant précis (gain brut, la commission est déduite à la fin).
- **Remboursé** : un cheval non-partant est neutralisé, on récupère sa mise s'il gagne.
- **Décote de 0 à 90 %** : on mise moins sur un cheval auquel on croit moins. Une perte est alors possible s'il gagne, jamais la mise totale ; elle est signalée en rouge.
- **Mise à la main** sur une ligne (menu ⋮), le reste se répartit autour.
- **Commission** (bourses de paris), **cotes au dixième ou au centième**, boutons − et + pour ajuster les cotes.
- Français ou anglais, euro ou livre, mode clair ou sombre. Les réglages sont mémorisés sur l'appareil.

## Organisation des dossiers

| Dossier | Contenu |
|---|---|
| `site/` | **Le site prêt à publier.** C'est ce dossier que Cloudflare Pages met en ligne. |
| `source/` | Les sources : `app.html` (interface), `engine.js` (calculs), polices, icônes. |
| `outils/` | `build.py` fabrique `site/` à partir de `source/`. `icones.py` régénère les icônes. |
| `tests/` | `test_equivalence.py` compare les calculs avec l'ancienne calculatrice. |
| `reference/` | L'ancienne calculatrice (version Gemini), qui sert de référence aux tests. |
| `marque/` | Logos en SVG (or pour fond sombre, marine ou clair pour fond clair), icône, images d'origine. |
| `docs/` | Choix de conception, bilan stratégique, et fiche pour reprendre le projet avec Claude. |

## Publier sur Cloudflare Pages

**Avec ce dépôt GitHub (recommandé)** : sur dash.cloudflare.com, ouvre *Workers & Pages*, crée une application de type *Pages* en la reliant à Git, puis choisis ce dépôt. Réglages :
- Framework preset : *None*
- Build command : *(vide)*
- Build output directory : `site`

Ensuite, chaque modification envoyée sur la branche de production du dépôt est publiée automatiquement. Le site est servi en HTTPS à l'adresse `nom-du-projet.pages.dev`, en attendant un nom de domaine. Le fichier `site/_headers` (règles de cache) est pris en compte tel quel.

**Sans GitHub (glisser-déposer)** : dans *Workers & Pages*, crée une application *Pages* par envoi direct de fichiers, puis glisse le dossier `site`. Attention : un projet créé ainsi ne peut pas être relié à GitHub par la suite, il faudrait en créer un nouveau (donc une nouvelle adresse).

Important : une appli installée reste liée à son adresse. Si l'adresse change (passage de Netlify à Cloudflare, nouveau nom de domaine), il faudra la réinstaller. Mieux vaut brancher le nom de domaine définitif avant de diffuser l'appli.

## Modifier et republier

1. Modifie `source/app.html` ou `source/engine.js`.
2. Dans `outils/build.py`, change `VERSION` et `DATE`.
3. Lance `python outils/build.py` (Python 3 suffit, rien à installer).
4. Ouvre `apercu.html` dans ton navigateur pour vérifier.
5. Republie le dossier `site` (ou envoie les fichiers sur GitHub).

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

## Licences

- Code et logos : © WanaTurf, tous droits réservés.
- Polices Barlow et Barlow Condensed : SIL Open Font License (`source/fonts/LICENSE-OFL.txt`).
