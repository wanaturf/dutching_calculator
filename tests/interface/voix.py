# Essai « dicter la liste » : lecture des phrases (FR/EN, Turf/Sport, 3,5 / 3,45 / 5/2 / +150) et panneau.
# Usage : python tests/interface/voix.py site
import os, sys, json, threading, http.server, functools
from playwright.sync_api import sync_playwright
site = sys.argv[1] if len(sys.argv) > 1 else 'site'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
fails = []
def check(name, ok, info=''):
    print(('OK  ' if ok else 'ÉCHEC ') + name, '' if ok else info)
    if not ok: fails.append(name)
# (phrase, volet, format, lignes attendues [(étiquette, cote)], mise, gain visé)
CASES = [
  ('numéro 3 à 4,5, numéro 7 à 12, mise 100', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None),
  ('numéro 3 à 4,5 numéro 7 à 5 contre 2 mise 100', 'turf', 'tenth', [('3', '4,5'), ('7', '3,5')], 100, None),
  ('n°3 à 4.5 et le 12 à 8 pour 50 €', 'turf', 'tenth', [('3', '4,5'), ('12', '8')], 50, None),
  ('numéro un à trois virgule cinq numéro deux à six mise vingt euros', 'turf', 'tenth', [('1', '3,5'), ('2', '6')], 20, None),
  ('3 à 4 7 à 5 gain visé 50', 'turf', 'tenth', [('3', '4'), ('7', '5')], None, 50),
  ('numéro 3 à 5 contre 2, numéro 7 à 9 contre 4, mise 20', 'turf', 'frac', [('3', '5/2'), ('7', '9/4')], 20, None),
  ('number 3 at 5 to 2, number 7 at evens, stake 20 pounds', 'turf', 'frac', [('3', '5/2'), ('7', '1/1')], 20, None),
  ('number 4 at 7, number 9 at 11/4, stake £10', 'turf', 'frac', [('4', '7/1'), ('9', '11/4')], 10, None),
  ('number three at five to two number eight at twelve to one stake fifty', 'turf', 'frac', [('3', '5/2'), ('8', '12/1')], 50, None),
  ('number 3 at plus 250 number 7 at minus 120 stake 50 dollars', 'turf', 'us', [('3', '+250'), ('7', '−120')], 50, None),
  ('number 2 at +150, number 5 at 900, stake 100', 'turf', 'us', [('2', '+150'), ('5', '+900')], 100, None),
  ('PSG 2,10, nul 3,40, Marseille 3,60, mise 50', 'sport', 'hundredth', [('PSG', '2,10'), ('Nul', '3,40'), ('Marseille', '3,60')], 50, None),
  ('PSG à 2,1 match nul à 3,4 OM à 3,6 mise 50', 'sport', 'hundredth', [('PSG', '2,10'), ('Nul', '3,40'), ('OM', '3,60')], 50, None),
  ('Arsenal 11 to 10, draw 12 to 5, Chelsea 13 to 5, stake 50', 'sport', 'frac', [('Arsenal', '11/10'), ('Draw', '12/5'), ('Chelsea', '13/5')], 50, None),
  ('Lakers plus 110 Celtics minus 130 stake 100', 'sport', 'us', [('Lakers', '+110'), ('Celtics', '−130')], 100, None),
  ('Real Madrid 1,85 Manchester City 4,2 target 30', 'sport', 'hundredth', [('Real Madrid', '1,85'), ('Manchester City', '4,20')], None, 30),
  ('2-1 à 8,5 1-1 à 6,5 3-1 à 12 mise 30', 'sport', 'hundredth', [('2-1', '8,50'), ('1-1', '6,50'), ('3-1', '12,00')], 30, None),
  ('numéro 5 à 3 contre 2', 'turf', 'hundredth', [('5', '2,50')], None, None),
  ('numéro 6 à 1,005', 'turf', 'tenth', [], None, None),
  ('Nummer 3 auf 4,5, Nummer 7 auf 12, Einsatz 100', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'de'),
  ('numero 3 a 4,5 numero 7 a più 900 puntata 50', 'turf', 'us', [('3', '+350'), ('7', '+900')], 50, None, 'it'),
  ('Madrid 2,10 empate 3,40 Barça 3,60 apuesta 50', 'sport', 'hundredth', [('Madrid', '2,10'), ('Empate', '3,40'), ('Barça', '3,60')], 50, None, 'es'),
  ('nummer 3 på 4,5 nummer 7 på 12 insats 100 kronor', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'sv'),
  ('nummer 3 på 5/2 nummer 7 på 9/4 innsats 20', 'turf', 'frac', [('3', '5/2'), ('7', '9/4')], 20, None, 'nb'),
  ('3號 4.5，7號 12，投注100', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'zh'),
  ('傑志 2.10，和局 3.40，東方 3.60，投注 50', 'sport', 'hundredth', [('傑志', '2,10'), ('和局', '3,40'), ('東方', '3,60')], 50, None, 'zh'),
  ('number 2 at 3.5 number 4 at 6 stake 1,000', 'turf', 'tenth', [('2', '3,5'), ('4', '6')], 1000, None),
  # 1.69 : relecture des 6 langues (nombres en mots, virgule dite, chinois sans espaces)
  ('Nummer drei auf 4,5, Nummer sieben zu 12, Einsatz hundert', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'de'),
  ('numero tre a 4 virgola 5 numero sette a 12 puntata cento', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'it'),
  ('número tres a 4 coma 5 número siete a 12 apuesta cien', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'es'),
  ('nummer tre på 4 komma 5 nummer sju på 12 insats hundra', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'sv'),
  ('nummer tre på 4,5 nummer sju på 12 innsats hundre', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'nb'),
  ('三號 四點五 七號 十二 注碼 一百', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'zh'),
  ('3號賠率4.5，7號賠率12，投注100蚊', 'turf', 'tenth', [('3', '4,5'), ('7', '12')], 100, None, 'zh'),
  ('Inter 2,10 pareggio 3,40 Milan 3,60 guadagno 40', 'sport', 'hundredth', [('Inter', '2,10'), ('Pareggio', '3,40'), ('Milan', '3,60')], None, 40, 'it'),
  ('AIK 2,10 oavgjort 3,40 Malmö 3,60 målvinst 30', 'sport', 'hundredth', [('AIK', '2,10'), ('Oavgjort', '3,40'), ('Malmö', '3,60')], None, 30, 'sv'),
  ('Brann 2,10 uavgjort 3,40 Molde 3,60 målgevinst 30', 'sport', 'hundredth', [('Brann', '2,10'), ('Uavgjort', '3,40'), ('Molde', '3,60')], None, 30, 'nb'),
  ('傑志 2.10 和局 3.40 東方 3.60 目標盈利 30', 'sport', 'hundredth', [('傑志', '2,10'), ('和局', '3,40'), ('東方', '3,60')], None, 30, 'zh'),
]
# 1.43 : remboursé, décote, mode, commission. (phrase, volet, format, langue, résultat attendu : sous-ensemble)
CASES2 = [
  ('numero 3 a 4,5 numero 5 a 6 non partente', 'turf', 'tenth', 'it', {'rows': [('3', '4,5', None, None), ('5', '6', True, None)]}),
  ('número 3 a 4,5 número 5 a 6 no corre', 'turf', 'tenth', 'es', {'rows': [('3', '4,5', None, None), ('5', '6', True, None)]}),
  ('nummer 3 på 4,5 nummer 5 på 6 struken', 'turf', 'tenth', 'sv', {'rows': [('3', '4,5', None, None), ('5', '6', True, None)]}),
  ('nummer 3 på 4,5 nummer 5 på 6 strøket', 'turf', 'tenth', 'nb', {'rows': [('3', '4,5', None, None), ('5', '6', True, None)]}),
  ('3號 4.5 5號 6 退款 7號 8 扣減 30 不收佣金', 'turf', 'tenth', 'zh', {'rows': [('3', '4,5', None, None), ('5', '6', True, None), ('7', '8', None, 0.3)], 'comm': {'on': False}}),
  ('numéro 3 à 4,5 numéro 5 à 6 remboursé numéro 7 à 8 décote 30 mise fixe 100 commission 5', 'turf', 'tenth', 'fr',
   {'rows': [('3', '4,5', None, None), ('5', '6', True, None), ('7', '8', None, 0.3)], 'mode': 'stake', 'total': 100, 'comm': {'on': True, 'rate': 5}}),
  ('numéro 3 décote de 20 % à 4,5 numéro 5 remboursé à 6 gain visé 50 sans commission', 'turf', 'tenth', 'fr',
   {'rows': [('3', '4,5', None, 0.2), ('5', '6', True, None)], 'mode': 'target', 'target': 50, 'comm': {'on': False}}),
  ('numéro 3 à 4,5, 30 pour cent de décote, numéro 6 non partant à 9', 'turf', 'tenth', 'fr',
   {'rows': [('3', '4,5', None, 0.3), ('6', '9', True, None)]}),
  # 1.46 : autres mots pour la décote (demande d'Arnaud) et transcriptions approximatives
  ('numéro 3 à 4,5 numéro 7 à 8 réduction de 30 %', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.3)]}),
  ('numéro 3 à 4,5 numéro 7 à 8 de côte 30', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.3)]}),
  ('numéro 3 à 4,5 numéro 7 à 8 décotte 20', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.2)]}),
  ('numéro 3 à 4,5 numéro 7 à 8 cut 40', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.4)]}),
  ('numéro 3 à 4,5 numéro 7 à 8 moins 30 %', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.3)]}),
  ('numéro 3 à 4,5 numéro 7 à 8 avec 30 % de réduction', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.3)]}),
  ('numéro 3 de cote 4,5 numéro 7 à 8', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None), ('7', '8', None, None)]}),
  ('number 3 at 4.5 number 7 at 8 rule 4 deduction 30', 'turf', 'tenth', 'en', {'rows': [('3', '4,5', None, None), ('7', '8', None, 0.3)]}),
  # 1.51 : nombre de lignes (« 5 sélections » n'est plus une cote)
  ('je veux 5 sélections', 'turf', 'tenth', 'fr', {'rows': [], 'count': {'op': 'set', 'n': 5}}),
  ('ajoute 2 lignes', 'turf', 'tenth', 'fr', {'rows': [], 'count': {'op': 'add', 'n': 2}}),
  ('une ligne de plus', 'turf', 'tenth', 'fr', {'rows': [], 'count': {'op': 'add', 'n': 1}}),
  ('enlève une ligne', 'turf', 'tenth', 'fr', {'rows': [], 'count': {'op': 'rm', 'n': 1}, 'del': [], 'clear': False}),
  ('2 lignes de moins', 'turf', 'tenth', 'fr', {'rows': [], 'count': {'op': 'rm', 'n': 2}}),
  ('passe à 3 lignes', 'turf', 'tenth', 'fr', {'rows': [], 'count': {'op': 'set', 'n': 3}, 'miss': []}),
  ('PSG à 2,10, nul à 3,40, 4 sélections', 'sport', 'hundredth', 'fr', {'rows': [('PSG', '2,10', None, None), ('Nul', '3,40', None, None)], 'count': {'op': 'set', 'n': 4}}),
  ('add 2 more rows', 'turf', 'tenth', 'en', {'rows': [], 'count': {'op': 'add', 'n': 2}}),
  ('remove one line', 'turf', 'tenth', 'en', {'rows': [], 'count': {'op': 'rm', 'n': 1}}),
  # 1.52 : tout piloter à la voix
  ('le 3 devient le 5', 'turf', 'tenth', 'fr', {'rows': [], 'ren': [{'from': '3', 'to': '5'}]}),
  ('change le 3 en 8', 'turf', 'tenth', 'fr', {'rows': [], 'ren': [{'from': '3', 'to': '8'}]}),
  ('change le 3 à 5', 'turf', 'tenth', 'fr', {'rows': [('3', '5', None, None)], 'ren': []}),
  ("renomme l'issue 1 en PSG", 'sport', 'hundredth', 'fr', {'rows': [], 'ren': [{'from': '#1', 'to': 'PSG'}]}),
  ("l'issue 2 s'appelle Match nul", 'sport', 'hundredth', 'fr', {'rows': [], 'ren': [{'from': '#2', 'to': 'Match nul'}], 'miss': []}),
  ('partage les mises', 'turf', 'tenth', 'fr', {'rows': [], 'acts': ['share'], 'mode': None}),
  ('ouvre les réglages', 'turf', 'tenth', 'fr', {'rows': [], 'acts': ['settings'], 'miss': []}),
  ('actualise', 'turf', 'tenth', 'fr', {'rows': [], 'acts': ['reload']}),
  ('remets à zéro', 'turf', 'tenth', 'fr', {'rows': [], 'clear': True}),
  ('passe en paris sportifs', 'turf', 'tenth', 'fr', {'rows': [], 'vol': 'sport', 'miss': []}),
  ('enlève la commission', 'turf', 'tenth', 'fr', {'rows': [], 'comm': {'on': False}, 'clear': False}),
  ('désactive la commission', 'turf', 'tenth', 'fr', {'rows': [], 'comm': {'on': False}, 'miss': []}),
  ('gain brut 50', 'turf', 'tenth', 'fr', {'rows': [], 'mode': 'target', 'target': 50}),
  ('open settings', 'turf', 'tenth', 'en', {'rows': [], 'acts': ['settings']}),
  ('numéro 5 remboursé', 'turf', 'tenth', 'fr', {'rows': [('5', '', True, None)], 'mode': None, 'comm': None}),
  ('numéro 4 sans décote, numéro 2 pas remboursé', 'turf', 'tenth', 'fr', {'rows': [('4', '', None, 0), ('2', '', False, None)]}),
  ('gain visé 80', 'turf', 'tenth', 'fr', {'rows': [], 'mode': 'target', 'target': 80}),
  ('mise fixe', 'turf', 'tenth', 'fr', {'rows': [], 'mode': 'stake', 'total': None}),
  ('commission 2,5', 'turf', 'tenth', 'fr', {'rows': [], 'comm': {'on': True, 'rate': 2.5}}),
  ('number 3 at 5 to 2 non-runner, number 7 at 9 to 4 cut 40, target 50, no commission', 'turf', 'frac', 'en',
   {'rows': [('3', '5/2', True, None), ('7', '9/4', None, 0.4)], 'mode': 'target', 'target': 50, 'comm': {'on': False}}),
  ('PSG 2,10 nul 3,40 remboursé Marseille 3,60 décote 50 mise 20', 'sport', 'hundredth', 'fr',
   {'rows': [('PSG', '2,10', None, None), ('Nul', '3,40', True, None), ('Marseille', '3,60', None, 0.5)], 'total': 20}),
  ('Marseille remboursé', 'sport', 'hundredth', 'fr', {'rows': [('Marseille', '', True, None)]}),
  ('Nummer 3 auf 4,5 erstattet, Nummer 7 auf 12 Abzug 30, Provision 5', 'turf', 'tenth', 'de',
   {'rows': [('3', '4,5', True, None), ('7', '12', None, 0.3)], 'comm': {'on': True, 'rate': 5}}),
  ('numéro 3 à 4,5 décote 95', 'turf', 'tenth', 'fr', {'rows': [('3', '4,5', None, None)]}),
  # 1.45 : revenir sur la liste
  ('le 3 finalement est remboursé', 'turf', 'tenth', 'fr', {'rows': [('3', '', True, None)], 'edit': True, 'clear': False, 'del': []}),
  ('en fait le 3 passe à 5', 'turf', 'tenth', 'fr', {'rows': [('3', '5', None, None)], 'edit': True}),
  ('ajoute le 9 à 12', 'turf', 'tenth', 'fr', {'rows': [('9', '12', None, None)], 'edit': True}),
  ('supprime le 5', 'turf', 'tenth', 'fr', {'rows': [], 'del': ['5'], 'clear': False}),
  ('enlève le 5 et le 7', 'turf', 'tenth', 'fr', {'rows': [], 'del': ['5', '7']}),
  ('efface toute la liste', 'turf', 'tenth', 'fr', {'rows': [], 'clear': True, 'del': []}),
  ('vide la liste puis numéro 2 à 3,5 numéro 4 à 6', 'turf', 'tenth', 'fr', {'rows': [('2', '3,5', None, None), ('4', '6', None, None)], 'clear': True}),
  ('supprime PSG', 'sport', 'hundredth', 'fr', {'rows': [], 'del': ['PSG']}),
  ('Marseille finalement à 3,8', 'sport', 'hundredth', 'fr', {'rows': [('Marseille', '3,80', None, None)], 'edit': True}),
  ('number 3 actually refund, remove number 5', 'turf', 'tenth', 'en', {'rows': [('3', '', True, None)], 'del': ['5'], 'edit': True}),
  ('clear the list', 'turf', 'tenth', 'en', {'rows': [], 'clear': True}),
]
# 1.68 : commandes de toute l'appli (phrase, volet, langue, commandes attendues [(clé, valeur)], lignes attendues)
CMDS = [
  # 1.69 : commandes dans les 6 autres langues
  ('dunkler Modus', 'turf', 'de', [('theme', 'dark')], []), ('auf Englisch', 'turf', 'de', [('lang', 'en')], []),
  ('kopiere den Einsatz von Nummer 3', 'turf', 'de', [('copy', {'lab': '3'})], []),
  ('ordina per quota', 'turf', 'it', [('sort', 'odds')], []), ('modalità scura', 'turf', 'it', [('theme', 'dark')], []),
  ('blocca il numero 3 a 20', 'turf', 'it', [('lock', {'lab': '3', 'amt': 20})], []),
  ('bloquea el número 3 a 20', 'turf', 'es', [('lock', {'lab': '3', 'amt': 20})], []),
  ('på engelska', 'turf', 'sv', [('lang', 'en')], []), ('lås nummer 3 på 20', 'turf', 'sv', [('lock', {'lab': '3', 'amt': 20})], []),
  ('minsta insats 2', 'turf', 'sv', [('min', '2')], []), ('minste innsats 2', 'turf', 'nb', [('min', '2')], []),
  ('按賠率排序', 'turf', 'zh', [('sort', 'odds')], []), ('轉英文', 'turf', 'zh', [('lang', 'en')], []),
  ('鎖定 3號 20', 'turf', 'zh', [('lock', {'lab': '3', 'amt': 20})], []), ('最低注碼 2', 'turf', 'zh', [('min', '2')], []),
  ('ouvre les mentions légales', 'turf', 'fr', [('legal', True)], []),
  ('jeu responsable', 'turf', 'fr', [('rg', True)], []),
  ("installe l'appli", 'turf', 'fr', [('install', True)], []),
  ('comment ça marche ?', 'turf', 'fr', [('tour', True)], []),
  ('détail des gains', 'turf', 'fr', [('win', True)], []),
  ('passe en mode sombre', 'turf', 'fr', [('theme', 'dark')], []),
  ('thème système', 'turf', 'fr', [('theme', 'system')], []),
  ('passe en anglais', 'turf', 'fr', [('lang', 'en')], []),
  ('monnaie en livres', 'turf', 'fr', [('cur', 'GBP')], []),
  ('devise dollars de Hong Kong', 'turf', 'fr', [('cur', 'HKD')], []),
  ('cotes au centième', 'turf', 'fr', [('fmt', 'hundredth')], []),
  ('arrondi à 10 centimes', 'turf', 'fr', [('rnd', 'mid')], []),
  ("arrondi à l'euro", 'turf', 'fr', [('rnd', 'big')], []),
  ('mise minimale de 2,5 euros', 'turf', 'fr', [('min', '2.5')], []),
  ('sans mise minimale', 'turf', 'fr', [('min', '')], []),
  ('trie par cote', 'turf', 'fr', [('sort', 'odds')], []),
  ('range les chevaux par numéro', 'turf', 'fr', [('sort', 'num')], []),
  ('trie par nom', 'sport', 'fr', [('sort', 'name')], []),
  ('verrouille la mise du 3 à 20', 'turf', 'fr', [('lock', {'lab': '3', 'amt': 20})], []),
  ('déverrouille la mise', 'turf', 'fr', [('unlock', True)], []),
  ('copie la mise du 7', 'turf', 'fr', [('copy', {'lab': '7'})], []),
  ('région Royaume-Uni', 'turf', 'fr', [('reg', 'GB')], []),
  ('désactive les statistiques anonymes', 'turf', 'fr', [('stats', False)], []),
  ('statistiques anonymes', 'turf', 'fr', [('stats', 'open')], []),
  ('numéro 3 à 4,5 numéro 7 à 8 mise minimale 2 mise 100 et trie par cote', 'turf', 'fr', [('min', '2'), ('sort', 'odds')], [('3', '4,5'), ('7', '8')]),
  ('PSG 2,10 nul 3,40 verrouille PSG à 20', 'sport', 'fr', [('lock', {'lab': 'PSG', 'amt': 20})], [('PSG', '2,10'), ('Nul', '3,40')]),
  ('switch to dark mode', 'turf', 'en', [('theme', 'dark')], []),
  # 1.73 : volet en premier
  ("inverse l'ordre des volets", 'turf', 'fr', [('vols', 'swap')], []),
  ('paris hippiques en premier', 'sport', 'fr', [('vols', 'f:turf')], []),
  ('mets les paris sportifs en premier', 'turf', 'fr', [('vols', 'f:sport')], []),
  ('swap the tabs', 'turf', 'en', [('vols', 'swap')], []),
  ('horse racing first', 'sport', 'en', [('vols', 'f:turf')], []),
  ('Sportwetten zuerst', 'turf', 'de', [('vols', 'f:sport')], []),
  ('ippica per prima', 'sport', 'it', [('vols', 'f:turf')], []),
  ('numéro 3 à 4,5 numéro 7 à 8 et turf en premier', 'turf', 'fr', [('vols', 'f:turf')], [('3', '4,5'), ('7', '8')]),
  ('passe en paris sportifs', 'turf', 'fr', [], []),
  ('sort by odds', 'turf', 'en', [('sort', 'odds')], []),
  ('lock number 3 at 20', 'turf', 'en', [('lock', {'lab': '3', 'amt': 20})], []),
  ('open the legal notice', 'turf', 'en', [('legal', True)], []),
  ('turn off analytics', 'turf', 'en', [('stats', False)], []),
  # 1.83 : corrections après coup
  ('annule', 'turf', 'fr', [('undo', True)], []), ('annule la dernière correction', 'turf', 'fr', [('undo', True)], []), ('undo', 'turf', 'en', [('undo', True)], []),
  ('efface la cote du 3', 'turf', 'fr', [('clearodds', {'lab': '3'})], []), ('vide le 3', 'turf', 'fr', [('clearrow', {'lab': '3'})], []),
  ('échange le 3 et le 5', 'turf', 'fr', [('swap', {'a': '3', 'b': '5'})], []), ('swap PSG and Arsenal', 'sport', 'en', [('swap', {'a': 'PSG', 'b': 'Arsenal'})], []),
  ('mets le 5 en premier', 'turf', 'fr', [('move', {'lab': '5', 'to': 'top'})], []), ('PSG en bas', 'sport', 'fr', [('move', {'lab': 'PSG', 'to': 'bottom'})], []),
  ('augmente la mise de 20', 'turf', 'fr', [('amt', {'f': 'stake', 'op': '+', 'n': 20})], []), ('baisse le gain visé de 10 €', 'turf', 'fr', [('amt', {'f': 'target', 'op': '-', 'n': 10})], []),
  ('double la mise', 'turf', 'fr', [('amt', {'f': 'stake', 'op': '*', 'n': 2})], []), ('divise la mise par deux', 'turf', 'fr', [('amt', {'f': 'stake', 'op': '/', 'n': 2})], []),
  ('ajoute 20 à la mise', 'turf', 'fr', [('amt', {'f': 'stake', 'op': '+', 'n': 20})], []), ('increase the stake by 20', 'turf', 'en', [('amt', {'f': 'stake', 'op': '+', 'n': 20})], []),
  ('plus de décote', 'turf', 'fr', [('nocut', True)], []), ('no more cuts', 'turf', 'en', [('nocut', True)], []),
  ('débloque le 3', 'turf', 'fr', [('unlock', True)], []), ('libère la mise', 'turf', 'fr', [('unlock', True)], []),
  ('fixe la mise du 3 à 20', 'turf', 'fr', [('lock', {'lab': '3', 'amt': 20})], []),
  ('la cote du 3 à 5', 'turf', 'fr', [], [('3', '5')]), ('mets PSG à 2,10', 'sport', 'fr', [], [('PSG', '2,10')]),
  # 1.84 (Arnaud) : « concernant le pari de Toulon, la mise doit être remboursée »
  ('concernant le pari de Toulon, la mise doit être remboursée', 'sport', 'fr', [], [('Toulon', '')]), ('le pari de Toulon est remboursé', 'sport', 'fr', [], [('Toulon', '')]),
  ('la mise du 3 doit être remboursée', 'turf', 'fr', [], [('3', '')]),
  # sans commande : rien ne doit être pris pour une commande
  ('numéro 3 à 4,5 numéro 7 à 8 mise 100 euros', 'turf', 'fr', [], [('3', '4,5'), ('7', '8')]),
  ('PSG 2,10 nul 3,40 France 3,60', 'sport', 'fr', [], [('PSG', '2,10'), ('Nul', '3,40'), ('France', '3,60')]),
]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def page(locale='fr-FR', w=390, h=844, scheme='dark', store=None):
        ctx = b.new_context(locale=locale, viewport={'width': w, 'height': h}, color_scheme=scheme)
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        init = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"
        if store: init += "if(!sessionStorage.getItem('x')){sessionStorage.setItem('x',1);localStorage.setItem('wanaturf.v1', %r);}" % store
        pg.add_init_script(init)
        pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        pg._errs = errs
        return pg
    pg = page()
    shots = sys.argv[2] if len(sys.argv) > 2 else None
    for c in CASES:
        txt, vol, fmt, rows, tot, tgt = c[:6]
        lang = c[6] if len(c) > 6 else 'en' if any(w in txt for w in ('number', 'stake', 'draw', 'Lakers', 'target')) else 'fr'
        r = pg.evaluate("([t, v, f, l]) => { const o = window.__S || null; return window.__parseVoice(t, { vol: v, fmt: f, lang: l }); }", [txt, vol, fmt, lang])
        got = [(x['lab'], x['odds']) for x in r['rows']]
        ok = got == rows and r['total'] == tot and r['target'] == tgt
        check(f'« {txt} » ({vol}, {fmt})', ok, json.dumps(r, ensure_ascii=False))
    for txt, vol, fmt, lang, exp in CASES2:
        r = pg.evaluate("([t, v, f, l]) => window.__parseVoice(t, { vol: v, fmt: f, lang: l })", [txt, vol, fmt, lang])
        got = {'rows': [(x['lab'], x['odds'], x.get('refund'), x.get('cut')) for x in r['rows']]}
        for k in exp:
            if k != 'rows': got[k] = r.get(k)
        ok = all((got[k] == exp[k]) if k != 'rows' else (got['rows'] == [tuple(x) for x in exp['rows']]) for k in exp)
        check(f'« {txt} »', ok, json.dumps(r, ensure_ascii=False))
    for txt, vol, lang, cmds, rows in CMDS:
        r = pg.evaluate("([t, v, l]) => window.__parseVoice(t, { vol: v, fmt: v === 'sport' ? 'hundredth' : 'tenth', lang: l })", [txt, vol, lang])
        got = [(c['k'], c['v']) for c in r['cmds']]
        gr = [(x['lab'], x['odds']) for x in r['rows']]
        check(f'commande « {txt} »', got == cmds and gr == rows and not r['miss'], json.dumps(r, ensure_ascii=False))
    # phrase sans cote : modifie la liste à l'écran, ne la remplace pas
    pg2 = page(w=390)
    pg2.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg2.wait_for_timeout(100)
    pg2.click('#voiceTab'); pg2.wait_for_timeout(150)
    pg2.fill('#vcText', 'numéro 3 à 4,5, numéro 5 à 6, numéro 7 à 8, mise 100'); pg2.wait_for_timeout(80); pg2.click('#vcGo'); pg2.wait_for_timeout(250)
    pg2.click('#voiceTab'); pg2.wait_for_timeout(150)
    pg2.fill('#vcText', 'numéro 5 remboursé, numéro 7 décote 30, numéro 9 remboursé, gain visé 40, commission 3'); pg2.wait_for_timeout(80)
    if shots: pg2.screenshot(path=f'{shots}/modif-390.png')
    miss = pg2.text_content('#vcMiss')
    check('n°9 signalé absent', 'N°' in miss or 'n°' in miss or '9' in miss, miss)
    pg2.click('#vcGo'); pg2.wait_for_timeout(250)
    st = pg2.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return { rows: v.rows.map(r => [r.num, r.odds, r.refund, r.cut]), mode: v.mode, target: v.target, total: v.total, commOn: v.commOn, rate: v.rate }; }")
    check('lignes modifiées sans perdre la liste', st['rows'] == [['3', '4,5', False, ''], ['5', '6', True, ''], ['7', '8', False, '0.3']] and st['mode'] == 'target' and st['target'] == '40' and st['total'] == '100' and st['commOn'] is True and st['rate'] == '3', st)
    if shots: pg2.screenshot(path=f'{shots}/modif-apres-390.png')
    check('sans erreur (modification)', not pg2._errs, pg2._errs)
    # 1.45 : corrections sur la liste à l'écran (3, 5, 7 ; 5 remboursé, 7 décoté)
    def say(t):
        pg2.click('#voiceTab'); pg2.wait_for_timeout(150); pg2.fill('#vcText', t); pg2.wait_for_timeout(80); pg2.click('#vcGo'); pg2.wait_for_timeout(250)
        return pg2.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return v.rows.map(r => [r.num, r.odds, r.refund, r.cut]); }")
    st = say('le 3 finalement est remboursé, ajoute le 9 à 12, le 7 passe à 10 en fait')
    check('finalement / ajoute', st == [['3', '4,5', True, ''], ['5', '6', True, ''], ['7', '10', False, '0.3'], ['9', '12', False, '']], st)
    st = say('supprime le 5')
    check('supprime le 5 (numéros gardés)', st == [['3', '4,5', True, ''], ['7', '10', False, '0.3'], ['9', '12', False, '']], st)
    pg2.click('#voiceTab'); pg2.wait_for_timeout(150); pg2.fill('#vcText', 'efface toute la liste'); pg2.wait_for_timeout(80)
    if shots: pg2.screenshot(path=f'{shots}/efface-390.png')
    pg2.click('#vcGo'); pg2.wait_for_timeout(250)
    st = pg2.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return { rows: v.rows.filter(r => r.num || r.odds).length, total: v.total, mode: v.mode }; }")
    check('efface toute la liste (montants gardés)', st['rows'] == 0 and st['mode'] == 'target', st)
    pg2.click('.toast button'); pg2.wait_for_timeout(250)
    st = pg2.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); return s.vols[s.vol].rows.filter(r => r.num).length; }")
    check('Annuler rend la liste', st == 3, st)
    # 1.51 : nombre de lignes à la voix
    nums = lambda st: [r[0] for r in st]
    st = say('je veux 6 sélections'); check('je veux 6 sélections', nums(st) == ['3', '7', '9', '1', '2', '4'], st)
    st = say('enlève 2 lignes'); check('enlève 2 lignes (les vides d’abord)', nums(st) == ['3', '7', '9', '1'], st)
    st = say('ajoute une ligne'); check('ajoute une ligne', nums(st) == ['3', '7', '9', '1', '2'], st)
    st = say('5 sélections, numéro 3 à 4,5, numéro 7 à 8'); check('5 sélections + liste', nums(st) == ['3', '7', '1', '2', '4'] and st[0][1] == '4,5', st)
    st = say('le 3 devient le 9'); check('le 3 devient le 9', nums(st)[0] == '9' and st[0][1] == '4,5', st)
    pg2.click('#voiceTab'); pg2.wait_for_timeout(150); pg2.fill('#vcText', 'ouvre les réglages'); pg2.wait_for_timeout(80); pg2.click('#vcGo'); pg2.wait_for_timeout(300)
    check('ouvre les réglages', pg2.is_visible('#sheet'), '')
    pg2.click('#sheetClose'); pg2.wait_for_timeout(150)
    pg2.click('#voiceTab'); pg2.wait_for_timeout(150); pg2.fill('#vcText', 'passe en paris sportifs, PSG à 2,10, nul à 3,40, Marseille à 3,60'); pg2.wait_for_timeout(80); pg2.click('#vcGo'); pg2.wait_for_timeout(300)
    st = pg2.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); return [s.vol, s.vols[s.vol].rows.map(r => [r.name, r.odds])]; }")
    check('passe en paris sportifs + liste', st[0] == 'sport' and st[1][:3] == [['PSG', '2,10'], ['Nul', '3,40'], ['Marseille', '3,60']], st)
    pg2.click('#voiceTab'); pg2.wait_for_timeout(150); pg2.fill('#vcText', 'Marseille devient OM et partage'); pg2.wait_for_timeout(80); pg2.click('#vcGo'); pg2.wait_for_timeout(500)
    st = pg2.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); return s.vols[s.vol].rows.map(r => r.name); }")
    check('Marseille devient OM et partage', st[2] == 'OM' and pg2.is_visible('#shareDlg'), st)
    check('sans erreur (corrections)', not pg2._errs, pg2._errs)
    # 1.68 : la dictée pilote toute l'appli (réglages, panneaux, verrou, tri, statistiques)
    pg3 = page(w=390)
    pg3.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg3.wait_for_timeout(100)
    def say3(t, wait=300):
        pg3.click('#voiceTab'); pg3.wait_for_timeout(150); pg3.fill('#vcText', t); pg3.wait_for_timeout(80); pg3.click('#vcGo'); pg3.wait_for_timeout(wait)
        return pg3.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return { s, v, rows: v.rows.map(r => [r.num, r.odds, !!r.manual, r.manualStake]) }; }")
    st = say3('numéro 3 à 4,5, numéro 5 à 2,5, numéro 7 à 8, mise 100')
    st = say3('mode clair')
    check('voix : mode clair', st['s']['theme'] == 'light' and pg3.evaluate("document.documentElement.dataset.mode") == 'light', st['s']['theme'])
    st = say3('passe en anglais'); check('voix : anglais', st['s']['lang'] == 'en', st['s']['lang'])
    st = say3('switch to French'); check('voix : retour en français', st['s']['lang'] == 'fr', st['s']['lang'])
    st = say3('monnaie en livres'); check('voix : monnaie £', st['s']['cur'] == 'GBP', st['s']['cur'])
    st = say3("arrondi à l'euro"); check('voix : arrondi', st['v']['rnd'] == 'big', st['v'].get('rnd'))
    st = say3('mise minimale 2'); check('voix : mise minimale', st['v']['minStake'] == '2', st['v'].get('minStake'))
    st = say3('trie par cote'); check('voix : trie par cote', [r[0] for r in st['rows'][:3]] == ['5', '3', '7'], st['rows'])
    st = say3('verrouille le 3 à 20'); lk = [r for r in st['rows'] if r[2]]
    check('voix : verrouille le 3 à 20', lk == [['3', '4,5', True, '20']], st['rows'])
    st = say3('déverrouille'); check('voix : déverrouille', not any(r[2] for r in st['rows']), st['rows'])
    st = say3('désactive les statistiques'); check('voix : statistiques coupées', pg3.evaluate("localStorage.getItem('wanaturf.stats')") == '0')
    st = say3('région Royaume-Uni'); check('voix : région', st['s']['reg'] == 'GB', st['s'].get('reg'))
    st = say3('passe en français'); st = say3('cotes au dixième')
    for t, sel in (('mentions légales', '#lgSheet'), ('jeu responsable', '#rgSheet'), ('détail des gains', '#winDlg'), ('mise minimale', '#sheet')):
        say3(t, 450); check(f'voix : {t} ouvre {sel}', pg3.is_visible(sel), '')
        if shots and sel == '#lgSheet': pg3.screenshot(path=f'{shots}/voix-mentions-390.png')
        pg3.keyboard.press('Escape'); pg3.wait_for_timeout(150)
        pg3.evaluate("['lgSheet','rgSheet','winDlg','sheet','regSheet'].forEach(i => { const e = document.getElementById(i); if (e) e.hidden = true; }); document.getElementById('scrim').hidden = true")
    say3('comment ça marche', 450); check('voix : présentation', pg3.is_visible('#tour'), '')
    pg3.evaluate("document.getElementById('tourSkip').click()"); pg3.wait_for_timeout(200)
    pg3.click('#voiceTab'); pg3.wait_for_timeout(150); pg3.fill('#vcText', 'mode sombre, passe en anglais, verrouille le 7 à 15'); pg3.wait_for_timeout(80)
    chips = pg3.eval_on_selector_all('#vcList li', 'l => l.map(x => x.textContent)')
    check('aperçu des commandes', len(chips) == 3, chips)
    if shots: pg3.screenshot(path=f'{shots}/voix-commandes-390.png')
    pg3.click('#vcCancel')
    check('sans erreur (commandes)', not pg3._errs, pg3._errs)
    # 1.83 : corrections après coup, sur la liste à l'écran
    pg4 = page(w=390)
    pg4.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg4.wait_for_timeout(100)
    def say4(t, wait=300):
        pg4.click('#voiceTab'); pg4.wait_for_timeout(150); pg4.fill('#vcText', t); pg4.wait_for_timeout(80); pg4.click('#vcGo'); pg4.wait_for_timeout(wait)
        return pg4.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return { v, rows: v.rows.filter(r => r.num || r.name || r.odds).map(r => (r.num || r.name) + '@' + r.odds + (r.refund ? 'R' : '') + (r.cut ? 'D' + r.cut : '') + (r.manual ? 'L' + r.manualStake : '')) }; }")
    st = say4('numéro 3 à 5, numéro 7 à 8, numéro 9 à 12, mise 100')
    for t, exp in (('la deuxième ligne est remboursée', ['3@5', '7@8R', '9@12']), ('annule', ['3@5', '7@8', '9@12']), ('le dernier ne court pas', ['3@5', '7@8', '9@12R']),
                   ("le 9 n'est plus remboursé", ['3@5', '7@8', '9@12']), ('décote 30 sur le 7', ['3@5', '7@8D0.3', '9@12']), ('enlève la décote du 7', ['3@5', '7@8', '9@12']),
                   ('la cote du 3 à 6', ['3@6', '7@8', '9@12']), ('verrouille la 2e ligne à 20', ['3@6', '7@8L20', '9@12']), ('débloque le 7', ['3@6', '7@8', '9@12']),
                   ('mets le 9 en premier', ['9@12', '3@6', '7@8']), ('échange le 3 et le 7', ['9@12', '7@8', '3@6']), ('vide la ligne 1', ['9@', '7@8', '3@6']),
                   ('efface la ligne 1', ['7@8', '3@6'])):
        st = say4(t); check(f'correction « {t} »', st['rows'] == exp, st['rows'])
    st = say4('augmente la mise de 20'); check('augmente la mise de 20', st['v']['total'] == '120', st['v']['total'])
    st = say4('double la mise'); check('double la mise', st['v']['total'] == '240', st['v']['total'])
    st = say4('annule'); check('annule (montant)', st['v']['total'] == '120', st['v']['total'])
    pg4.click('#voiceTab'); pg4.wait_for_timeout(150); pg4.fill('#vcText', 'annule'); pg4.wait_for_timeout(80)
    check('rien à annuler (un seul pas)', pg4.is_disabled('#vcGo'), pg4.text_content('#vcList'))
    pg4.fill('#vcText', 'la cinquième ligne est remboursée, échange le 3 et le 8'); pg4.wait_for_timeout(80)
    miss = pg4.text_content('#vcMiss'); check('ligne absente signalée', 'cinquième' in miss and '8' in miss, miss)
    pg4.fill('#vcText', 'la deuxième ligne remboursée, augmente la mise de 10, mets le 7 en bas'); pg4.wait_for_timeout(80)
    if shots: pg4.screenshot(path=f'{shots}/voix-corrections-390.png')
    pg4.click('#vcCancel')
    check('sans erreur (corrections 1.83)', not pg4._errs, pg4._errs)
    # panneau : sans reconnaissance vocale (Chromium sans micro) on tape la phrase, puis « Remplir la liste »
    for w, h, scheme in ((360, 740, 'dark'), (390, 844, 'light'), (1024, 768, 'dark'), (1440, 900, 'light')):
        pg = page(w=w, h=h, scheme=scheme)
        pg.evaluate("document.querySelector('#tabbar button[data-vol=turf]').click()"); pg.wait_for_timeout(100)
        if scheme == 'light': pg.evaluate("document.documentElement.dataset.mode='light'")
        mic = '#voiceTab' if w < 1024 else '#voiceBtn'  # 1.47 : micro au centre de la barre du bas sur téléphone
        check(f'un seul micro visible {w}', pg.is_visible(mic) and not pg.is_visible('#voiceTab' if w >= 1024 else '#voiceBtn'))
        pg.click(mic); pg.wait_for_timeout(200)
        ctr = pg.evaluate("() => { const r = document.getElementById('voiceSheet').getBoundingClientRect(); return Math.abs((r.top + r.bottom) / 2 - innerHeight / 2) < 2; }")
        check(f'fenêtre centrée {w}', ctr)
        pg.click('#vcHelp'); check(f'aide dépliée {w}', pg.is_visible('#vcMore')); pg.click('#vcHelp')
        pg.click('#vcCancel'); pg.wait_for_timeout(100); check(f'Annuler ferme {w}', pg.is_hidden('#voiceSheet'))
        pg.click(mic); pg.wait_for_timeout(200)
        pg.fill('#vcText', 'numéro 3 à 4,5, numéro 7 à 5 contre 2, numéro 11 à 9, mise 100 euros'); pg.wait_for_timeout(100)
        if shots: pg.screenshot(path=f'{shots}/panneau-{w}-{scheme}.png')
        chips = pg.eval_on_selector_all('#vcList li', 'l => l.map(x => x.textContent)')
        check(f'aperçu {w}', len(chips) == 4, chips)
        ov = pg.evaluate("() => { const s = document.getElementById('voiceSheet').getBoundingClientRect(); return s.left >= 0 && s.right <= innerWidth + 0.5 && s.top >= 0; }")
        check(f'panneau dans l’écran {w}', ov)
        pg.click('#vcGo'); pg.wait_for_timeout(250)
        st = pg.evaluate("() => { const s = JSON.parse(localStorage.getItem('wanaturf.v1')); const v = s.vols[s.vol]; return { rows: v.rows.map(r => [r.num, r.odds]), total: v.total, mode: v.mode }; }")
        check(f'liste remplie {w}', st['rows'][:3] == [['3', '4,5'], ['7', '3,5'], ['11', '9']] and st['total'] == '100' and st['mode'] == 'stake', st)
        if shots: pg.screenshot(path=f'{shots}/rempli-{w}-{scheme}.png')
        check(f'sans erreur {w}', not pg._errs, pg._errs)
print('TOUT VA BIEN' if not fails else f'{len(fails)} échec(s)')
