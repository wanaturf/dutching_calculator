# Choix de conception

Ce document garde la trace des décisions prises pendant la refonte, pour ne pas les remettre en cause par erreur.

## Calculs

- **Formules inchangées.** Sans décote, les résultats sont identiques à l'ancienne calculatrice (vérifié par `tests/test_equivalence.py`). Toute modification de `source/engine.js` doit repasser ce test.
- **Arrondi au centime** pour les mises affichées, par défaut. Arrondi à 0,10 ou à 1 au choix depuis la 1.10 (voir « Mise minimale et arrondi des mises »).
- **Gain visé = gain brut.** La commission est déduite à la fin : un gain visé de 50 € avec 5 % de commission donne 47,50 € encaissés. C'est voulu.
- **Commission sur la somme finale seulement.** Le gain affiché sur chaque ligne (« Brut ») est avant commission.
- **Remboursé (non-partant)** : le cheval est neutralisé. Sa mise est égale à la mise totale divisée par sa cote, de sorte que s'il gagne, on récupère la mise totale (gain nul). Fonctionne aussi en mode gain visé : les autres chevaux restent calés sur le gain visé.
- **Décote de 0 à 90 %, par pas de 10.** Elle remplace l'ancien mode « Manual ». Le cheval décoté rapporte (1 − décote) fois le retour des autres chevaux. Le gain peut devenir négatif, jamais au point de perdre la mise totale. Une perte est surlignée sur la ligne et rappelée en rouge dans le ticket.
- **Mise à la main** (menu ⋮ d'une ligne) : une seule ligne à la fois. À l'ouverture, le montant est entièrement sélectionné pour être remplacé.

## Saisie

- **Cotes au dixième** (PMU, par défaut) **ou au centième** (bookmakers étrangers), dans les Réglages. Les boutons − et + avancent de 0,1 ou 0,01. Cote minimale : 1,1 ou 1,01.
- Une cote saisie hors du format n'est jamais modifiée d'elle-même ; elle se cale sur le format au prochain appui sur − ou +.
- **+ sur une cote vide** met 2. Garder le doigt appuyé fait défiler, de plus en plus vite.
- Sur PC : flèches haut et bas = un pas ; avec Maj = dix pas.
- **Touche Entrée** : passe à la cote suivante (depuis un numéro de tapis : au numéro de tapis suivant) ; sur la dernière ligne, ferme le clavier. Une nouvelle ligne ne s'ajoute que par le bouton Ajouter, qui n'ouvre pas le clavier.
- Toucher une mise la copie (pour la coller sur le site de paris).
- Champs de nombres (cotes, mise à la main, numéro du cheval, montant, commission) : au toucher ou au clic, tout le nombre est sélectionné pour être remplacé directement ; un second toucher place le curseur. Règle commune posée une seule fois dans `source/app.html` (`NUM_FIELD`, `selectAll`) pour tout champ `inputmode="decimal"` ou `"numeric"`.
- Téléphone : glisser une carte vers la gauche la supprime (fond rouge « Supprimer », « Annuler » pendant 3 s). Comme dans le menu ⋮, la liste garde au moins 2 lignes : la carte revient alors en place (« Au moins 2 lignes »). Rien sur PC. En Turf, supprimer une ligne (glissement ou menu ⋮) ne renumérote pas les autres chevaux.
- Pas de case « Placé » : jugée inutile.

## Écran

- **Téléphone en mode portrait seulement** (1.8.6) : sur un téléphone tenu en paysage (écran tactile dont le petit côté fait moins de 600 px), un écran « Tourne ton téléphone » couvre l'appli. L'appli installée sur Android verrouille en plus le portrait (`screen.orientation.lock`). Pas d'`orientation` dans le manifeste, pour ne pas bloquer les tablettes. Tablettes et PC ne changent pas. La détection suit l'orientation de l'écran, pas la taille de la fenêtre, pour que le clavier ouvert ne déclenche pas le message.
- **Ticket du bas (téléphone), en « coupon »** (1.7, proposition B) : à gauche « Mise fixe | Gain visé » et le montant (indice « Mise totale » ou « Gain brut » quand il est vide), à droite le gain net (on lit « je mise 100 € → je gagne… ») ; puis Retour, Cote finale, Commission. Le bouton « Vider » monte en haut, en icône ronde ↺ à côté de « + Ajouter ». La commission (interrupteur et taux) est dans les Réglages sur téléphone. Pendant la saisie du montant, la barre des volets se cache. Sur PC, rien ne change (réglages dans la carte de gauche, Vider dans le ticket). Toujours complet, sans dépliage.
- **Barre des volets cachée au défilement** (1.8.13, demandé par Arnaud) : sur téléphone seulement (petit côté de l'écran sous 600 px), la barre Paris hippiques / Paris sportifs se cache quand on fait défiler vers le bas (plus de 12 px, hors du haut de la page) et le ticket descend tout en bas ; elle revient en haut de la page, ou après un défilement vers le haut une fois celui-ci terminé (doigt levé et page immobile depuis 250 ms, 1.8.14, demandé par Arnaud : « elle remontait trop vite »). Tablette et PC inchangés. Test : `tests/interface/menu-bas.py`.
- **Gain visé** : sur PC, la mise totale à jouer est mise en évidence dans un encadré doré, montant en gros chiffres dorés comme les mises (entre le gain visé et la commission). Dans le ticket, « Mise totale » passe en doré (sur téléphone, c'est le seul rappel depuis le coupon de la 1.7). Rien ne change en mise fixe.
- **Cartes sur téléphone (1.7, proposition B choisie le 14/12/2026) : 122 px, même disposition dans les deux volets**, pour voir 3 issues en entier sur un écran moyen (iPhone 13 à 15, appli installée). Ligne 1 : nom de l'issue (Sport) ou pastille du numéro aux couleurs du tapis de selle (Turf, à la place du tapis carré), et « Mise ⧉ ». Ligne 2 : la cote (− et +) et la mise en gros sur la même ligne (pastille numérotée de la ligne à gauche en Sport). Ligne 3 : la pastille « Remboursé » collée au gain brut. Le mot « Cote » n'est plus affiché au-dessus du champ : il apparaît dans le champ tant qu'il est vide. Décote : voir la pastille « Décote » (1.8.15) ci-dessous. Sur PC, le tableau garde ses colonnes (tapis carré, Décote, Remboursé).
- **Pastille « Décote » sur téléphone et tablette (1.8.15, maquette validée par Arnaud le 15/12/2026)** : à côté de « Remboursé », sous le − et le + de chaque carte (les deux pastilles sont calées à droite sous la cote et peuvent déborder sous le tapis de selle). Elle affiche « Décote », ou « Décote −30 % » en doré une fois réglée. Un toucher ouvre un panneau qui monte du bas de l'écran (pas une fenêtre centrée, réservée aux infos comme le gain net) : titre « Décote du n°2 » (« Décote : PSG » en Sport), 10 boutons de « Aucune » à « −90 % » ; toucher une valeur l'applique et ferme le panneau. En dessous, le brut de ce cheval s'il gagne, et « sans décote : … » pour comparer (affichage seul, le moteur est simplement rappelé). Pastille grisée quand la décote est sans effet, sur un cheval remboursé et sur une mise à la main. Plus de ligne Décote sur la carte ni de « Décote » dans le menu ⋮ : les cartes gardent leur hauteur. PC inchangé (colonne Décote du tableau).
- **Montants de la carte sur téléphone** : les montants de la mise et du brut gardent leur taille et ne rétrécissent que s'ils ne tiennent pas dans la colonne.
- **Vider** remet la liste à zéro, avec 3 secondes pour annuler (6 secondes jusqu'à la 1.6, jugé trop long).
- Lignes par défaut : 7 sur PC ; sur téléphone, Turf de 2 à 4 selon la hauteur de l'écran (4 dès 739 px), recalculé tant que la liste est vide (barre d'adresse cachée, appli installée) ; Sport 3.
- Téléphone, haut resserré (1.8.12, choix d'Arnaud pour les petits Android) : « + Ajouter » en bouton rond « + », phrase d'aide sur une ligne (12 px), 8 px sous le logo.
- Téléphone, barre du « + » collée en haut (1.8.16, demandé par Arnaud pour ajouter beaucoup de lignes) : « Sélections », Vider et « + » restent visibles pendant le défilement ; aucune hauteur ajoutée, les 4 lignes à 740 px restent.
- **Pied de page** (crédit et version) : en bas de l'écran sur PC, en bas des Réglages sur téléphone.
- **Écran de lancement** : 3 secondes, téléphone et tablette seulement ; logo « camembert » animé (cercle en 3 parts dorées et %, la mise partagée entre plusieurs issues ; choisi le 15/12/2026, aussi en haut à gauche de l’appli) à la place de la tête de cheval, nom WanaTurf, et « Bienvenue ! Prêt pour ton prochain pari ? » (commun aux deux volets). Suit le mode clair ou sombre. Un toucher le passe.
- **Installation** : proposée uniquement sur téléphone et tablette (bandeau Android, instructions iPhone), jamais sur PC. Sur iPhone, le message couvre les deux cas : bouton Partager visible, ou rangé sous « ··· » (Safari récent). La version d'iOS n'est pas détectée, car le Safari récent ne l'indique plus de façon fiable.
- **Mise à jour** : l'appli compare sa version à `version.json` (à l'ouverture, au retour dans l'appli, toutes les 15 minutes) et affiche « Mise à jour disponible » avec un bouton Actualiser.

## Volets Paris hippiques et Paris sportifs (version 1.7)

- **Une seule appli, deux volets** : « Paris hippiques » et « Paris sportifs ». Les calculs sont les mêmes. Le volet Turf est identique à la version 1.6.2, au dessin du jockey près (retiré, voir « Identité visuelle »).
- **Sélecteur sur téléphone** : barre d'onglets fixe en bas (ta demande : en haut, il surchargeait l'écran), deux parties séparées par un trait, icône cheval et icône ballon. Fond de la page, plus foncé que le ticket posé au-dessus ; le volet choisi est marqué par une pastille dorée pleine, icône bleu nuit, libellé doré (option B, choisie le 14/12/2026). La barre se cache pendant la saisie.
- **Sélecteur sur PC** : onglets dans l'en-tête, à côté du logo ; le volet choisi est un bouton doré plein. Entre 1024 et 1279 px, faute de place, les onglets passent sur une 2e ligne sous le logo.
- **Pas d'autre couleur pour le sélecteur** : le vert et le rouge veulent déjà dire gain et perte, et une seule couleur d'accent (le doré) garde l'identité nette.
- **Chaque volet garde ses propres réglages de calcul** : liste des lignes, format des cotes, mise fixe ou gain visé, montants, commission. Passer d'un volet à l'autre ne vide rien. Langue, devise et thème sont communs. L'appli rouvre sur le dernier volet utilisé. « Vider » ne vide que le volet affiché, et son « Annuler » disparaît si l'on change de volet.
- **Sport par défaut** : 3 lignes (téléphone et PC), cotes au centième, commission désactivée, mise fixe de 100.
- **Issues nommées en Sport** : champ libre (« PSG », « Nul », « 2-1 », 30 caractères), pastille numérotée à la place du tapis de selle. Les messages disent « si le résultat est PSG ou Nul » au lieu de « si le n°1 gagne ».
- **Carte Sport sur téléphone de la même hauteur que la carte Turf** (122 px), pour ne pas défiler davantage. Sur PC, le nom reste au-dessus de la ligne, faute de largeur pour une colonne de plus.
- **Remboursé, décote, mise à la main** : gardés tels quels en Sport.
- **Pas de mode simple / avancé** (15/12/2026) : tout reste au même endroit, les options avancées restent discrètes (révélation progressive).
- **Présentation du dutching** (15/12/2026, version 1.11, maquettes validées) : 4 écrans au premier lancement, après l'écran d'accueil : le principe, un exemple chiffré à toucher (100 répartis, chacun rapporte 200), le risque (si un autre gagne, on perd la mise), puis « À toi de jouer » en 3 gestes avec « C'est parti ! » et « Essayer avec l'exemple ». Passable, relançable dans les Réglages (« Comment ça marche ? »). Pas montrée aux utilisateurs existants. Sur PC, même contenu dans une fenêtre au centre. L'exemple suit le volet (chevaux ou scores), la monnaie et le format de cote.
- **Écran de lancement en Sport** : même message que les paris hippiques (« Prêt pour ton prochain pari ? »).

## Région, monnaies et formats de cote (version 1.9, 15/12/2026)

- **Un seul réglage « Région »** (choix d'Arnaud) en tête des Réglages : détecté au premier lancement d'après la langue du téléphone, il règle la langue, la monnaie, le format des cotes de chaque volet et le volet ouvert au premier lancement. Langue, monnaie et format restent modifiables juste en dessous (cadre pointillé). Un utilisateur déjà installé (1.8 ou avant) garde tous ses réglages (région France).
- **16 régions**, sans drapeaux : France, Belgique, Suisse (Paris sportifs à l'ouverture, cotes 3,5 / 3,45) ; Royaume-Uni, Irlande (Paris hippiques, 5/2) ; États-Unis (Paris hippiques, 5/2 en hippique et +150 en sport) ; Canada (Sport, 3,45) ; Australie, Hong Kong, Suède, Norvège, Danemark (Paris hippiques) ; Allemagne, Italie, Espagne, Autre pays (Sport). Cibles d'Arnaud : le sport en France, le turf pour les anglo-saxons, les pays nordiques, l'Amérique, l'Australie et Hong Kong, le sport à l'international.
- **Thème** : jamais réglé par la région ni par le téléphone, sombre par défaut partout.
- **Langues** : français et anglais en 1.9 ; suédois, norvégien, allemand, italien et espagnol en 1.9.x (choix d'Arnaud), avec relecture par quelqu'un qui parle la langue. En attendant, ces régions sont en anglais. Chinois (Hong Kong) : pas prévu pour l'instant.
- **Monnaies** : €, £, $, kr, CHF, HK$. Affichage seul, sans conversion ni changement d'arrondi. En français : « 24,86 CHF » ; en anglais : symbole devant (« £24.86 », « CHF 24.86 », « HK$24.86 »), sauf « 24.86 kr ». Yen écarté (pas de centimes, les arrondis changeraient). Un symbole de plus d'un caractère est masqué dans la petite case « Mise totale » du ticket (téléphone) ; sur PC, les montants de plus de 11 caractères passent un cran plus petit.
- **Formats de cote** : 3,5 | 3,45 | 5/2 | +150, réglés par volet. Le texte saisi est gardé tel quel ; le calcul utilise la cote décimale exacte (5/2 = 3,5 ; 1/3 = 1,333… ; +150 = 2,5 ; −200 = 1,5). Le moteur de calcul n'a pas changé (test d'équivalence à `"diff": 0`). La cote finale du ticket reste en décimal.
- **Saisie** : clavier de chiffres habituel ; en anglais, la virgule (ou le point) écrit « / » (5,2 → 5/2 ; un nombre seul vaut n/1 ; « evs » = 1/1) ; en américain, elle écrit « − » devant le nombre (une deuxième fois, elle revient au +). Une cote américaine entre −100 et +100 est refusée.
- **− et +** : en anglais, l'échelle habituelle des bookmakers (… 2/1, 9/4, 5/2, 11/4, 3/1, 10/3, 7/2 …, de 1/100 à 999/1) ; en américain, pas de 5 sous 200, 10 sous 500, 25 sous 1000, puis plus larges (de −10000 à +99900). + sur une cote vide met 1/1 ou +100 (= 2). Maj + flèche = dix crans.
- **Changer de format** convertit les cotes déjà saisies (3,5 → 5/2 → +250 → 3,50) ; une cote sans fraction simple devient une fraction sur 100 (2,37 → 137/100). Dixièmes ↔ centièmes : rien ne change, comme avant. Changer de région convertit les cotes des deux volets.
- **PC** : les 4 groupes de boutons de l'en-tête sont remplacés par un bouton « France · € · 3,5 » qui ouvre le même panneau de Réglages, au centre de l'écran.

## Mise minimale et arrondi des mises (version 1.10, envoyée sur l'aperçu en 1.12 avec la présentation de la 1.11, 15/12/2026)

Validé par Arnaud sur maquettes (« Oui, comme proposé »). On ne se base pas sur le PMU : le turf vise le Royaume-Uni, l'Irlande, etc.

- **Deux réglages par volet** (Paris hippiques et Paris sportifs, chacun les siens), dans les Réglages (téléphone) ou le panneau de l'en-tête (PC), sous le bloc Région : « Mise minimale » (montant saisi par l'utilisateur, vide = aucun minimum, aucune valeur d'opérateur ni de région) et « Arrondi des mises » (0,01 · 0,10 · 1 ; pour kr et HK$ : 0,01 · 1 · 10). Enregistrés par volet (`minStake`, `rnd` = `cent`, `mid` ou `big`).
- **Mise minimale = alerte seulement**, aucun montant ne change : carte (ou ligne sur PC) entourée d'orange, mise en orange, « min 2 £ » dessous (en Sport sur téléphone, à la place du libellé « Mise ») ; dans le ticket, bandeau orange « Mise du n°4 sous ton minimum de 2 £ » avec un bouton « Passer à 22,30 £ » (gain visé : « Viser … ») qui change seulement la mise totale ou le gain visé saisi (plus petite valeur, par pas de 0,10 ou du pas d'arrondi, qui met toutes les mises au minimum). Pas de bouton si c'est une mise à la main. Orange, car le rouge est réservé aux pertes. Une mise arrondie à 0 est signalée de la même façon.
- **Arrondi** (moteur : option `step` de `WTEngine.compute`, sans effet à 0,01, donc `"diff": 0`) : retours et gains sont recalculés avec les mises arrondies. Mise fixe : la mise totale est respectée (arrondi vers le bas, puis les pas manquants vont aux mises qui ont perdu le plus). Gain visé : chaque mise au plus proche, mise totale = somme. La mise à la main n'est pas arrondie. Le ticket montre le meilleur gain avec ⓘ (comme pour la décote) et une ligne grise « Mises arrondies à 0,10 £ · gain de 10,45 £ à 10,60 £ » (sur PC, sans la fourchette, déjà donnée par la ligne « si le n° … gagne »).
- Exemple validé : 20 £ sur 5/2, 4/1, 8/1, 16/1 → 8,72 · 6,10 · 3,39 · 1,79 au centime ; 8,70 · 6,10 · 3,40 · 1,80 à 0,10 (gains 10,45 à 10,60) ; 9 · 6 · 3 · 2 à 1 £ (gains 7 à 14).
- Test : `tests/interface/mise-min.py site <dossier>` (26 contrôles et captures).

## Préférences par défaut

Mode sombre partout. Langue, monnaie, cotes et volet d'ouverture selon la région détectée (voir plus haut) ; en France : français, euro, Paris sportifs, cotes au dixième en hippique et au centième en sport. Tout est mémorisé sur l'appareil (stockage du navigateur, clé `wanaturf.v1`, format v3 : un jeu de réglages par volet).

## Identité visuelle

- Couleurs mode sombre : fond `#08112C`, cartes `#0F1B3E`, champs `#16264F`, traits `#24345E`, texte `#EEF1F8`, texte secondaire `#9AA7C7`, or `#D3B34C`, dégradé or `#D3B34C` → `#F2E3BB`, logo `#E2C46E`, gain `#5FD49B`, perte `#FF8A80`.
- Couleurs mode clair : fond `#F1F3F8`, cartes `#FFFFFF`, texte `#08112C`, texte secondaire `#55607E`, or `#C9A640`, logo `#B08A2A`, mot WanaTurf `#08112C`, gain `#157548`, perte `#C62828`.
- Polices : Barlow (texte) et Barlow Condensed (chiffres), hébergées avec le site.
- Logos : vectorisés à partir des deux images d'origine (`marque/originaux`). Le logo horizontal (tête de cheval + WanaTurf) sert dans l'en-tête et l'écran de lancement ; le dessin du jockey au poteau (sans texte) n'est plus utilisé dans l'appli : retiré le 14/12/2026 à ta demande (fond uni, dans les deux volets ; il servait de filigrane sur téléphone et d'illustration dans l'en-tête sur PC). Le logo vertical complet (avec WANA TURF) n'est pas utilisé dans l'appli pour l'instant.
- Réglages : « Région » en liste, puis boutons segmentés (EN | FR, € | £ | $ | kr | HK$ | CHF, 3,5 | 3,45 | 5/2 | +150, clair | sombre), pas de drapeaux : un drapeau désigne un pays, pas une langue.
- Réglages allégés (1.13, demande d'Arnaud : « il faut scroller, ça me semble lourd ») : liste groupée, « Langue, monnaie et cotes » et « Mises » repliées avec un résumé, une seule rubrique ouverte à la fois, « Apparence » sur une ligne. Tout tient sans défiler sur téléphone. Monnaies par importance : €, £, $, puis kr, HK$ et CHF en dernier (peu d'utilisateurs).
