# Plan : volet Paris sportifs

Proposition du 14/12/2026, **à valider avant tout développement** : elle change l'organisation de l'écran et, pour certaines étapes, les calculs.

## Le principe

- **Une seule appli, deux volets : Turf et Sport** (choix déjà fait dans `docs/BILAN.md`). Le calcul de base est le même ; deux applis doubleraient la maintenance.
- Un sélecteur **Turf | Sport** en haut de l'écran, au-dessus de « Mise fixe | Gain visé ». L'appli rouvre sur le dernier volet utilisé.
- **Chaque volet garde sa propre liste** : passer de Sport à Turf ne vide rien.
- Le volet Turf reste **identique** à aujourd'hui (même écran, mêmes calculs, test d'équivalence toujours à `"diff": 0`).
- Ce qui change en Sport tient à trois différences avec le turf :
  1. on joue des **issues nommées** (« PSG », « Nul », « 2-1 »), pas des numéros de chevaux ;
  2. la **cote est figée** au moment du pari : le calcul est exact, et l'on peut répartir ses paris entre plusieurs opérateurs ;
  3. les **bonus** (freebets) sont très répandus en France et se prêtent bien au dutching.

## Étape 1 : le volet Sport, sans changer aucun calcul (version 1.7)

| Élément | Détail | Calculs |
|---|---|---|
| Sélecteur Turf / Sport | Boutons segmentés, comme les Réglages. Mémorisé sur l'appareil. | aucun |
| Listes séparées | Une liste Turf et une liste Sport ; « Vider » ne vide que le volet affiché. | aucun |
| Issues nommées | Le champ « Numéro du partant » devient un **nom libre** (« PSG », « Nul », « 2-1 »). | aucun |
| Cotes au centième | Par défaut en Sport (pas de 0,01, minimum 1,01) ; au dixième par défaut en Turf. Le réglage reste modifiable. | aucun |
| Nombre de lignes | Par défaut 3 en Sport (le 1N2 a 3 issues), sur téléphone comme sur PC. À valider. | aucun |
| Option « Remboursé » | Voir la décision n° 3 : changer son nom en Sport, sans toucher à son calcul. | aucun |
| Commission | Gardée en Sport, désactivée par défaut (utile pour les joueurs anglais sur bourse d'échange). | aucun |
| Textes | Tous les libellés FR et EN adaptés (« issue » au lieu de « partant »). Écran de lancement : « Prêt pour le prochain match ? » en Sport. | aucun |
| Enregistrement | Nouveau format des réglages (`wanaturf.v1` → version 3), sans perte des listes actuelles. | aucun |

Effort : moyen (une session). Avant de coder : une maquette téléphone et PC à valider.

## Étape 2 : outils propres aux paris sportifs (version 1.8)

| Élément | Détail | Calculs |
|---|---|---|
| Modèles de marché | Un bouton « Modèle » remplit la liste : **1N2** (1, N, 2), **Score exact** (cases à cocher : 1-0, 2-0, 2-1, 1-1, 0-0, 0-1…), **Plus / moins de buts** (2 issues), **Vainqueur** et **Buteur** (liste libre). On ne saisit plus que les cotes. | aucun |
| « Toutes les issues sont couvertes » | Case cochée d'office avec un modèle complet (1N2, plus/moins), à cocher à la main sinon. | aucun |
| Marge du marché | Quand toutes les issues sont couvertes : « Taux de retour du marché : 93 % » (= 1 ÷ somme des 1/cote, déjà calculée par le moteur). | affichage seulement |
| Alerte « perte assurée » | Toutes les issues couvertes et somme des 1/cote > 100 % : « Tu couvres tout : tu perds X € quel que soit le résultat ». Fréquent en France, où les opérateurs reversent au plus 85 % en moyenne. | affichage seulement |
| « Gain assuré » (surebet) | Toutes les issues couvertes et somme < 100 % (cotes prises chez plusieurs opérateurs) : « Gain assuré : + X € quel que soit le résultat ». | affichage seulement |
| Opérateur par issue | Petit champ facultatif (« Winamax », « Betclic »…) pour savoir où placer chaque pari. **Aucun lien vers les sites** (règles Google Play et ANJ). | aucun |

Effort : moyen.

## Étape 3 : nouveaux calculs, à valider un par un (version 1.9 ou 2.0)

Ces points changent des montants affichés : selon `CLAUDE.md`, chacun demande ton accord explicite, avec un exemple chiffré avant de coder. Le volet Turf n'est pas touché.

1. **Freebet sur une issue** : la mise d'un freebet n'est pas rendue, l'issue rapporte seulement mise × (cote − 1). Exemple : freebet de 10 € à 5,00 → 40 € si elle gagne (et non 50 €). Le moteur répartit l'argent réel sur les autres issues pour assurer le même retour partout.
2. **Conversion de freebet** : mode dédié. On saisit le montant du freebet et les cotes. L'appli indique où placer le freebet (souvent sur la plus grosse cote) et combien miser en argent réel sur les autres issues. Elle affiche le gain assuré et le taux de conversion (par exemple « 10 € de freebet → 7,20 € gagnés, soit 72 % »).
3. **Arrondi des mises** : au choix au centime (comme aujourd'hui), à 0,10 € ou à l'euro. Les retours sont recalculés avec les mises arrondies, pour que les montants affichés restent exacts.
4. **Mise minimale** : alerte si une mise est sous le minimum de l'opérateur (réglage, 0,10 € par défaut ; certains opérateurs exigent 1 €).

Effort : important (moteur, nouveaux tests automatiques, vérifications sur les quatre largeurs d'écran).

## Étape 4 : plus tard, si utile

- **Formats de cote** fractionnaires (5/2) et américains (+150), pour l'anglais. Déjà listés dans `docs/BILAN.md`.
- **Tickets enregistrés et historique** (gains et pertes dans le temps) : piste d'une future version Pro, d'après `docs/BILAN.md`.
- **Partager un ticket** (image ou texte à copier).
- **Mention jeu responsable** dans les Réglages : « Jouer comporte des risques… 18 ans et plus », avec le numéro de Joueurs Info Service (à vérifier avant publication).

## Ce qu'il vaut mieux ne pas faire

- **Cotes en direct** récupérées chez les opérateurs : il faudrait un serveur et des abonnements payants. L'appli marche hors connexion sans rien côté serveur, et c'est voulu.
- **Liens ou publicités vers des opérateurs** : refusés par Google Play pour ce type d'appli, et très encadrés en France.
- **Pari « contre » (lay) des bourses d'échange** : les opérateurs agréés en France ne le proposent pas ; c'est un autre métier que le dutching.

## Décisions à prendre avant de commencer

1. **Nom** : garder « WanaTurf » avec un volet Sport, ou choisir d'abord un nom plus neutre (étape 1 de `docs/BILAN.md`). Une appli installée reste liée à son adresse : mieux vaut trancher avant de diffuser le volet Sport.
2. **Ordre des étapes** : 1 puis 2 puis 3 (proposé), ou les freebets plus tôt, s'ils sont ta priorité.
3. **« Remboursé » en Sport** : aujourd'hui, l'issue cochée est misée pour que, si elle gagne, tu récupères juste ta mise totale (gain nul). En sport, cela correspond à « couvrir le nul pour récupérer sa mise ». Je propose de l'appeler **« Mise récupérée »** plutôt que « Annulé » (prévu dans `docs/BILAN.md`), car un match annulé rembourse toutes les mises, ce qui est un autre calcul.
4. **Décote en Sport** : la garder (elle sert aussi à miser moins sur une issue moins probable) ou la masquer pour simplifier.
5. **Lignes par défaut en Sport** : 3, sur téléphone comme sur PC ?
6. **Modèles de marché** à proposer en premier : 1N2, Score exact, Plus/moins, Vainqueur, Buteur ? D'autres ?
7. **Freebets** (étape 3) : oui ou non ? Si oui, d'abord le freebet sur une issue, ou directement le mode « Conversion » ?

## Façon de travailler

Pour chaque étape : branche, build, `python tests/test_equivalence.py 200` (`"diff": 0`), captures à 360, 390, 1024 et 1440 px en clair et en sombre. Ensuite, tu testes l'aperçu Cloudflare sur téléphone et sur PC, et la fusion dans `main` se fait seulement si tu es d'accord. Les choix validés seront ajoutés à `docs/DECISIONS.md` et à `CLAUDE.md`.
