# Bilan et feuille de route

État des réflexions au 12/12/2026. Rien de ce qui suit n'est encore engagé.

## Objectif

Un outil gratuit, d'abord pour soi, ses amis et sa famille, qui se fasse connaître : être trouvé dans les recherches, que les visiteurs découvrent le site et installent la petite appli sur leur téléphone. Le téléphone reste le point fort.

## Ordre des étapes

1. **Choisir le nom** (WanaTurf ou une marque plus neutre si l'on vise aussi les paris sportifs), puis vérifier la disponibilité du nom de domaine et chercher une marque déposée identique sur le site de l'INPI.
2. **Acheter le nom de domaine** (un .com pour l'international, et si possible le .fr qui redirige vers lui). Compter en général une dizaine à une vingtaine d'euros par an. Pas besoin d'hébergeur payant : Cloudflare (Workers) héberge gratuitement et fournit le HTTPS.
3. **Brancher le domaine sur Cloudflare, avant de diffuser l'appli.** Dans le projet Workers `dutching-calculator`, ajouter le domaine personnalisé. La gestion DNS du domaine doit être confiée à Cloudflare. Une appli installée reste liée à son adresse : changer d'adresse plus tard oblige chacun à la réinstaller.
4. **Ajouter le mode Paris sportifs** dans l'appli existante. Étape 1 faite en version 1.7 (volet Sport) ; suite dans `docs/PLAN-PARIS-SPORTIFS.md`.
5. **Écrire les pages du site** (voir plus bas), avec mentions légales, confidentialité et jeu responsable.
6. **Ajouter un QR code sur la version PC.** (Le message d'installation iPhone est corrigé depuis la version 1.6.1.)
7. **Déclarer le site dans Google Search Console** et le faire connaître (forums de turf et de paris, groupes, bouche à oreille).

## Une appli ou deux

Une seule appli et un seul site, avec deux entrées : Turf et Paris sportifs. Le calcul est le même ; deux applis doubleraient la maintenance et couperaient l'audience en deux. En mode sport, un nom libre (« PSG », « 2-1 ») remplace le numéro et la casaque, et l'option « Remboursé » garde son nom et son calcul (si l'issue gagne, on récupère sa mise totale).

Le dutching marche même mieux en paris sportifs : la cote est figée au moment du pari, alors qu'au PMU le rapport bouge jusqu'au départ. Limite : en France, les opérateurs en ligne ne peuvent reverser en moyenne plus de 85 % des mises sur l'année, donc les cotes sont serrées ; le dutching y sert surtout à répartir le risque sur 2 à 4 issues.

## Le site

- **Accueil** : ce que fait l'outil, une capture du téléphone, un bouton « Ouvrir la calculatrice », la marche à suivre pour l'installer.
- **Qu'est-ce que le dutching**, avec un exemple chiffré.
- **Page Turf** (rapports PMU qui bougent, non-partants) et **page Paris sportifs** (cotes fixes, score exact, buteur).
- **Les options** : mise fixe et gain visé, remboursé, décote, commission, formats de cote.
- **FAQ**, **mentions légales** (obligatoires en France), **politique de confidentialité**, mention **jeu responsable, 18 ans et plus**.
- L'appli elle-même, par exemple à l'adresse `/app`.

## Être trouvé dans les recherches

Google classe surtout du texte : ce sont les pages explicatives qui feront venir les visiteurs, pas la calculatrice seule. Viser des recherches précises (« calculatrice dutching », « répartir sa mise sur plusieurs chevaux », « dutching paris sportifs »). Les liens publiés par d'autres sites et forums comptent beaucoup. Un nouveau site met plusieurs mois à remonter.

## Concurrence (tour rapide, pas une étude complète)

Sur Google Play, surtout des applis en anglais tournées vers les paris sportifs (par exemple « Dutching Calculator - Surebet », un peu plus de 5 000 installations). En France, Mediapronos propose un calculateur de dutching turf et sport, limité à 5 issues et réservé à ses abonnés payants. Ce qui distingue WanaTurf : gratuit, pensé pour le téléphone, plus de 5 sélections, hors connexion, remboursé, décote, gain visé et commission.

## PC et international

Le site est visible partout, mais Google montre les pages françaises aux recherches en français : pour l'international, il faudra des pages en anglais. Sur PC, la calculatrice reste utilisable directement ; un QR code invite à l'ouvrir sur son téléphone. Sur iPhone (iOS 26), un site ajouté à l'écran d'accueil s'ouvre déjà comme une appli, mais le bouton Partager de Safari est caché derrière un bouton « ··· » : le message d'installation de l'appli le dit depuis la version 1.6.1.

## Mis de côté pour plus tard

- **Langues** : au-delà de deux langues, une liste plutôt que deux boutons ; démarrer dans la langue du téléphone. Langues utiles pour les courses : anglais, espagnol, japonais, chinois traditionnel (Hong Kong). La police actuelle n'a pas les caractères chinois et japonais.
- **Devises** : dollar, dollar australien, dollar de Hong Kong, yen (sans centimes, arrondi à l'unité).
- **Formats de cote** : fractionnaires (5/2, Royaume-Uni), américains (+150), et grille de pas des bourses type Betfair (0,01 sous 2, puis 0,02, 0,05, 0,1…).
- **Estimation PMU** : aider à anticiper la variation des rapports (environ un point) avant le départ.
- **Stores** :
  - Android : la PWA peut être publiée telle quelle sur Google Play avec l'outil Bubblewrap. Compte développeur 25 $ une seule fois. Un compte personnel récent doit d'abord faire tester l'appli par au moins 12 personnes pendant 14 jours. Les mises à jour du site se répercutent dans l'appli.
  - iPhone : 99 $ par an, et Apple refuse souvent les applis qui ne sont qu'un site web emballé ; il faudrait ajouter des fonctions propres à l'iPhone. Une politique de confidentialité est obligatoire.

## Argent : ce qui est possible ou non

- **Pas de pub de paris ni de liens vers les opérateurs** : Google Play refuse les pubs de jeux d'argent dans une appli d'aide à la mise et interdit de rediriger vers des sites de paris. En France, toute communication pour un opérateur doit porter le message de mise en garde, et l'affiliation ne doit jamais viser les mineurs.
- **Pub ordinaire** : possible (catégorie jeux d'argent bloquée par défaut chez AdMob), mais elle rapporte très peu sans grosse audience, demande un bandeau de consentement RGPD, et gêne dans un outil qu'on utilise vite avant le départ.
- **Plus tard, si l'audience grandit** : une version Pro qui vend de vraies fonctions (historique des paris, tickets enregistrés) plutôt que le retrait de la pub.
- **Pour l'instant** : gratuit, sans pub ni lien.

## À éviter

- Promettre un gain assuré : les rapports PMU bougent, la commission réduit le gain, et une décote peut faire perdre.
- Reprendre les logos des opérateurs (PMU, Winamax…) dans les visuels.
- Forcer l'installation sur PC.

## Sources consultées

- Cloudflare Workers, domaines personnalisés : https://developers.cloudflare.com/workers/configuration/routing/custom-domains/
- Google Play, jeux d'argent : https://support.google.com/googleplay/android-developer/answer/9877032
- Google Play, test fermé (12 testeurs) : https://support.google.com/googleplay/android-developer/answer/14151465
- PWA sur Google Play (Bubblewrap) : https://developers.google.com/codelabs/pwa-in-play
- iOS 26 et les web apps : https://webkit.org/blog/17333/webkit-features-in-safari-26-0/
- ANJ, plafond de retour aux joueurs (85 %) : https://www.anj.fr
- AdMob, catégories sensibles : https://support.google.com/admob/answer/3150953
