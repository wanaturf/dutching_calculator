# Plan : volet Paris sportifs

Plan proposé le 14/12/2026, puis complété le même jour avec tes réponses. Les étapes 1, 2 et 3 seront faites dans cet ordre. Chaque étape commence par une proposition à valider, car elle change l'organisation de l'écran.

## Décisions prises (14/12/2026)

- **Nom** : on garde « WanaTurf » pour l'instant ; le nom sera adapté plus tard. Changer de nom ne gêne pas les utilisateurs. Changer d'**adresse** (nom de domaine), si : une appli installée reste liée à son adresse. Il faut donc choisir le domaine avant de faire connaître l'appli.
- **Ordre** : étape 1, puis 2, puis 3.
- **« Remboursé »** : garde son nom et son calcul en Sport. L'erreur de `docs/BILAN.md` (« Annulé ») est corrigée.
- **Décote** : gardée en Sport.
- **Lignes par défaut en Sport** : 3, sur téléphone comme sur PC.
- **Modèles de marché** : 1N2, score exact, plus/moins, vainqueur et buteur sont retenus. D'autres marchés sont à étudier : voir l'étude plus bas.
- **Freebets** : pas pour l'instant.

## Le principe

- **Une seule appli, deux volets : Turf et Sport.** Le calcul de base est le même.
- Un sélecteur **Turf | Sport** en haut de l'écran, au-dessus de « Mise fixe | Gain visé ». L'appli rouvre sur le dernier volet utilisé.
- **Chaque volet garde sa propre liste** : passer de Sport à Turf ne vide rien.
- Le volet Turf reste **identique** à aujourd'hui (même écran, mêmes calculs, test d'équivalence toujours à `"diff": 0`).
- Ce qui change en Sport tient à deux différences avec le turf :
  1. on joue des **issues nommées** (« PSG », « Nul », « 2-1 ») ;
  2. la **cote est figée** au moment du pari : le calcul est exact, et l'on peut répartir ses paris entre plusieurs opérateurs.

## Étape 1 : le volet Sport, sans changer aucun calcul (version 1.7) : faite

Faite le 14/12/2026, avec deux changements par rapport au tableau ci-dessous, à ta demande :
- le sélecteur n'est pas en haut sur téléphone mais dans une **barre d'onglets en bas** (« Paris hippiques » | « Paris sportifs ») ; sur PC, les onglets sont dans l'en-tête, à côté du logo ;
- **chaque volet garde tous ses réglages de calcul** (mise fixe ou gain visé, montants, commission), pas seulement sa liste et son format de cote.
Détails dans `docs/DECISIONS.md`, section « Volets Paris hippiques et Paris sportifs ».


| Élément | Détail |
|---|---|
| Sélecteur Turf / Sport | Boutons segmentés, comme les Réglages ; mémorisé sur l'appareil. |
| Listes séparées | Une liste Turf et une liste Sport ; « Vider » ne vide que le volet affiché. |
| Issues nommées | Le champ « Numéro du partant » devient un nom libre (« PSG », « Nul », « 2-1 »). |
| Cotes au centième | Par défaut en Sport (pas de 0,01, minimum 1,01) ; au dixième par défaut en Turf. Le réglage reste modifiable. |
| 3 lignes par défaut | En Sport, sur téléphone et sur PC (Turf inchangé : 2 sur téléphone, 7 sur PC). |
| Remboursé, décote, mise à la main, commission | Gardés tels quels. Commission désactivée par défaut. |
| Textes | Libellés FR et EN adaptés (« issue » au lieu de « partant ») ; écran de lancement « Prêt pour le prochain match ? » en Sport. |
| Enregistrement | Nouveau format des réglages, sans perte des listes actuelles. |

Aucun calcul ne change. Avant de coder : une maquette téléphone et PC à valider.

## Étape 2 : modèles de marché et indicateurs (version 1.8)

### Indicateurs (affichage seulement, aucun calcul nouveau)

- **« Toutes les issues sont couvertes »** : case cochée d'office par un modèle complet, à cocher à la main sinon.
- **Taux de retour du marché** quand tout est couvert : « 93 % » (= 1 ÷ somme des 1/cote, déjà calculée par le moteur).
- **Alerte « perte assurée »** : tout est couvert et la somme des 1/cote dépasse 100 %, donc tu perds la marge des opérateurs quel que soit le résultat. C'est fréquent en France, où les opérateurs reversent au plus 85 % en moyenne.
- **« Gain assuré »** : tout est couvert et la somme est sous 100 % (cotes prises chez plusieurs opérateurs).
- **Opérateur par issue** : champ facultatif (« Winamax », « Pinnacle »…), sans aucun lien vers les sites.

### Étude : quels marchés pour le dutching ?

**La règle d'or : le dutching ne marche que si une seule des issues jouées peut gagner.** Sinon, les mises calculées sont fausses. Trois pièges courants chez Pinnacle, Betfair et les opérateurs français :

1. **Plusieurs gagnants possibles** : buteur « à tout moment », top 5 ou top 10, « joueur décisif », ou le mélange de deux marchés (« les deux équipes marquent » avec « plus de 2,5 buts »).
2. **Remboursement selon le score** : lignes entières ou « quarts » des handicaps et des totaux asiatiques (2,0 ; 2,25 ; −1 ; −0,75). Une issue peut être à moitié gagnée ou remboursée, ce que le dutching ne sait pas répartir.
3. **Égalités (« dead heat »)** dans les classements : le gain est divisé (meilleur buteur d'une compétition, places en golf).

Les modèles proposés ne contiennent donc que des issues exclusives. Un modèle « complet » couvre toutes les issues possibles. Les noms se modifient après insertion : saisis une fois « PSG » et « OM », et le modèle écrit « PSG », « Nul », « OM ».

**Priorité 1 (version 1.8)**

| Sport | Modèle | Issues | Complet |
|---|---|---|---|
| Football | Résultat (1N2) | 1, N, 2 | oui |
| Football | Score exact | grille de 0-0 à 4-4 à cocher, plus « Autre victoire dom. », « Autre nul », « Autre victoire ext. » quand l'opérateur les propose (Betfair, plusieurs opérateurs français) | oui avec les « Autre » |
| Football | Mi-temps / fin de match | 9 issues : 1/1, 1/N, 1/2, N/1, N/N, N/2, 2/1, 2/N, 2/2 | oui |
| Football | Nombre exact de buts | 0, 1, 2, 3, 4, 5, 6 et plus | oui |
| Football | Écart de buts | dom. par 3 et plus, par 2, par 1, nul, ext. par 1, par 2, par 3 et plus | oui |
| Football | Premier buteur | liste libre + « Aucun buteur » | si la liste est complète |
| Tous | Plus / moins | ligne en « ,5 » seulement (2,5 buts, 21,5 jeux…) | oui |
| Tennis | Score en sets | 2 sets gagnants : 2-0, 2-1, 1-2, 0-2 ; 3 sets gagnants : 3-0, 3-1, 3-2, 2-3, 1-3, 0-3 | oui |
| Tous | Vainqueur d'une compétition | liste libre : tournoi, championnat, golf (5 à 15 joueurs parmi 150), Formule 1, cyclisme | si la liste est complète |

**Priorité 2 (version 1.8.x, si utile)**

| Sport | Modèle | Issues | Complet |
|---|---|---|---|
| Football | Résultat à la mi-temps | 1, N, 2 | oui |
| Football | Équipe qui marque en premier | dom., aucune, ext. | oui |
| Football | Les deux équipes marquent | oui, non | oui |
| Football | Qualification, vainqueur d'une finale | 2 issues | oui |
| Basket | Écart par tranches | dom. 1-5, 6-10, 11-15, 16-20, 21+ ; idem ext. (tranches modifiables, elles varient selon l'opérateur) | oui |
| Rugby | 1N2 et écart par tranches | dom. 1-12, 13+ ; nul ; ext. 1-12, 13+ (modifiables) | oui |
| Combat (MMA, boxe) | Méthode de victoire | A par KO, par soumission, par décision ; idem B ; nul | oui |
| Hockey, handball | 1N2 temps réglementaire | 1, N, 2 | oui |
| Esport | Score en cartes | 2-0, 2-1, 1-2, 0-2 | oui |

À noter : sur un marché à **deux issues** (vainqueur au tennis, oui/non, plus/moins), jouer les deux côtés chez le même opérateur perd toujours la marge. Le modèle y sert surtout à repérer un **gain assuré** entre deux opérateurs.

**Pas de modèle, avec la raison affichée dans l'aide**

- **Double chance** (1N, N2, 12) : ses trois options se chevauchent. Le dutching sur deux issues du 1N2 donne le même pari, avec la mise exacte de chaque côté.
- **Handicaps et totaux asiatiques** à ligne entière ou en quart : remboursements partiels (piège n° 2).
- **Buteur à tout moment**, statistiques de joueurs (tirs, cartons, corners), **top 5 / top 10** : plusieurs gagnants (piège n° 1).
- **Combinés** et « créer son pari » : ce n'est pas du dutching.

### Utilisation des modèles

Un bouton « Modèle » ouvre une feuille sur téléphone et un menu sur PC : on choisit le sport, puis le marché ; pour les grilles (score exact, sets), on coche les issues voulues. Le modèle remplace la liste en cours, avec 3 secondes pour annuler, comme « Vider ». Il ne reste qu'à saisir les cotes.

## Étape 3 : arrondi des mises et mise minimale (version 1.10) : faite

Faite le 15/12/2026, après validation des maquettes, avec ces changements par rapport au plan d'origine :
- la version est la **1.10** (la 1.9 a servi aux régions et monnaies) ;
- **les deux volets** ont l'arrondi et la mise minimale (le turf vise maintenant le Royaume-Uni et l'Irlande) ;
- la mise minimale n'a **pas de valeur par défaut** : chacun règle la sienne (consigne d'Arnaud : ne pas se baser sur le PMU) ; l'alerte est orange et propose la mise totale qui convient.
Détails dans `docs/DECISIONS.md`, section « Mise minimale et arrondi des mises ».

## Plus tard, si utile

- **Freebets** et conversion de freebet (mis de côté le 14/12/2026).
- **Formats de cote** fractionnaires (5/2) et américains (+150), pour l'anglais (déjà dans `docs/BILAN.md`).
- **Tickets enregistrés et historique** : piste d'une future version Pro (`docs/BILAN.md`).
- **Partager un ticket** (image ou texte à copier).
- **Mention jeu responsable** dans les Réglages (« Jouer comporte des risques… 18 ans et plus »), avec le numéro de Joueurs Info Service, à vérifier avant publication.

## Ce qu'il vaut mieux ne pas faire

- **Cotes en direct** récupérées chez les opérateurs : il faudrait un serveur et des abonnements payants. L'appli marche hors connexion sans rien côté serveur, et c'est voulu.
- **Liens ou publicités vers des opérateurs** : refusés par Google Play pour ce type d'appli, et très encadrés en France.
- **Pari « contre » (lay) des bourses d'échange** : les opérateurs agréés en France ne le proposent pas ; c'est un autre métier que le dutching.

## Façon de travailler

Pour chaque étape : branche, build, `python tests/test_equivalence.py 200` (`"diff": 0`), captures à 360, 390, 1024 et 1440 px en clair et en sombre. Ensuite, tu testes l'aperçu Cloudflare sur téléphone et sur PC, et la fusion dans `main` se fait seulement si tu es d'accord. Les choix validés seront ajoutés à `docs/DECISIONS.md` et à `CLAUDE.md` au fil des étapes.
