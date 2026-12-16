# Mémorisation (format v3) : reprise des données 1.6.2 (v1, v2) et de la maquette, passage d un volet à l autre, rechargement, Vider/Annuler.
# Usage : python tests/interface/memo.py site  -> doit finir par « TOUT VA BIEN »
import os
import sys, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
site = sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{port}/index.html'
ok = True
def check(name, cond, info=''):
    global ok
    ok &= bool(cond); print(('OK  ' if cond else 'ÉCHEC ') + name, info if not cond else '')
def state(pg):
    return pg.evaluate("""(()=>({vol:document.documentElement.dataset.vol, lang:document.documentElement.lang, mode:document.documentElement.dataset.mode,
      rows:[...document.querySelectorAll('.rows .sel')].map(s=>({n:(s.querySelector('.n')||s.querySelector('.nm')).value, o:s.querySelector('.odds').value})),
      amount:document.getElementById('amount').value, rate:document.getElementById('rate').value, comm:document.getElementById('commOn').getAttribute('aria-pressed'),
      modeTarget:document.querySelector('#modeSeg button[data-mode=target]').getAttribute('aria-pressed'), fmt:document.querySelector('[data-set=oddsFmt][aria-pressed=true]')?.dataset.val,
      cover:document.getElementById('cover').textContent, note:document.getElementById('tNote').textContent, stored:JSON.parse(localStorage.getItem('wanaturf.v1'))}))()""")
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    def page(w=390, init=None):
        ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': 844})
        pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        pg.goto(URL)
        if init is not None:
            pg.evaluate("s=>{localStorage.clear();localStorage.setItem('wanaturf.install',String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');if(s)localStorage.setItem('wanaturf.v1',JSON.stringify(s))}", init)
            pg.reload()
        pg.wait_for_timeout(300); pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
        return ctx, pg, errs
    # A. état de la 1.6.2 (v2) : tout doit être repris dans le volet Turf
    v2 = {'v': 2, 'oddsFmt': 'hundredth', 'lang': 'en', 'cur': 'GBP', 'theme': 'light', 'mode': 'target', 'total': '50', 'target': '30', 'commOn': True, 'rate': '7',
          'rows': [{'id': 1, 'num': '4', 'odds': '3.45', 'cut': '', 'refund': False, 'manual': False, 'manualStake': ''}, {'id': 2, 'num': '9', 'odds': '5.1', 'cut': '', 'refund': False, 'manual': False, 'manualStake': ''}, {'id': 3, 'num': '', 'odds': '', 'cut': '', 'refund': False, 'manual': False, 'manualStake': ''}]}
    ctx, pg, errs = page(init=v2)
    st = state(pg)
    check('A1 1.6.2 → Turf, anglais, clair', st['vol'] == 'turf' and st['lang'] == 'en' and st['mode'] == 'light', st)
    check('A2 lignes et réglages repris', [r['n'] for r in st['rows']] == ['4', '9', ''] and st['rows'][0]['o'] == '3.45' and st['amount'] == '30' and st['modeTarget'] == 'true' and st['rate'] == '7' and st['fmt'] == 'hundredth', st)
    check('A3 enregistré en v3', st['stored']['v'] == 3 and st['stored']['vols']['turf']['rows'][0]['num'] == '4', st['stored'])
    pg.click('#tabbar button[data-vol=sport]'); pg.wait_for_timeout(150); st = state(pg)
    check('A4 Sport neuf : 3 lignes, centièmes, mise fixe 100, sans commission', st['vol'] == 'sport' and len(st['rows']) == 3 and st['fmt'] == 'hundredth' and st['amount'] == '100' and st['modeTarget'] == 'false' and st['comm'] == 'false', st)
    for i, (n, o) in enumerate([('PSG', '2.10'), ('Draw', '3.40'), ('OM', '3.80')]):
        pg.locator('.rows .sel .nm').nth(i).fill(n); pg.locator('.rows .sel .odds').nth(i).fill(o)
    pg.fill('#amount', '20'); pg.evaluate("document.activeElement.blur()"); pg.wait_for_timeout(100)
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150); st = state(pg)
    check('A5 retour Turf : rien de perdu', [r['n'] for r in st['rows']] == ['4', '9', ''] and st['amount'] == '30' and st['modeTarget'] == 'true' and st['comm'] == 'true', st)
    pg.click('#tabbar button[data-vol=sport]'); pg.wait_for_timeout(150)
    pg.reload(); pg.wait_for_timeout(300); st = state(pg)
    check('A6 rechargement : rouvre sur Sport avec sa liste', st['vol'] == 'sport' and [r['n'] for r in st['rows']] == ['PSG', 'Draw', 'OM'] and st['amount'] == '20' and st['comm'] == 'false', st)
    check('A7 texte Sport « outcome »', 'market' in st['cover'] or 'Covers' in st['cover'], st['cover'])
    # décote sur une issue → phrase « if the result is »
    pg.locator('.rows .sel').nth(0).locator('.dchip').click(); pg.wait_for_timeout(150)
    pg.click('#csGrid button[data-v="1"]'); pg.wait_for_timeout(150); st = state(pg)
    check('A8 phrase du ticket en Sport', 'if the result is' in st['note'], st['note'])
    # D. « Vider » puis changement de volet : l'annulation disparaît
    pg.click('#clearAll'); pg.wait_for_timeout(100)
    vis = pg.evaluate("!document.getElementById('toast').hidden")
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(100)
    hid = pg.evaluate("document.getElementById('toast').hidden")
    st = state(pg)
    check('D1 Vider en Sport, puis Turf : bandeau Annuler fermé, Turf intact', vis and hid and [r['n'] for r in st['rows']] == ['4', '9', ''], (vis, hid))
    check('A9 aucune erreur console', not errs, errs); ctx.close()
    # B. état v1 (sans numéro de version) : langue forcée en français, lignes complétées
    ctx, pg, errs = page(w=1280, init={'lang': 'en', 'rows': [{'num': '1', 'odds': '2'}, {'num': '2', 'odds': '3'}]})
    st = state(pg)
    check('B1 v1 → français, 7 lignes sur PC', st['lang'] == 'fr' and len(st['rows']) == 7 and st['rows'][1]['o'] == '3', st)
    check('B2 aucune erreur', not errs, errs); ctx.close()
    # C. état de la maquette (v2 + vol + vols)
    maq = {'v': 2, 'vol': 'sport', 'oddsFmt': 'hundredth', 'lang': 'fr', 'cur': 'EUR', 'theme': 'dark', 'mode': 'stake', 'total': '40', 'target': '', 'commOn': True, 'rate': '5',
           'rows': [{'id': 5, 'name': 'Lyon', 'odds': '2.5'}, {'id': 6, 'name': 'Nul', 'odds': '3.2'}, {'id': 7, 'name': '', 'odds': ''}],
           'vols': {'turf': {'rows': [{'id': 1, 'num': '7', 'odds': '4.5'}, {'id': 2, 'num': '8', 'odds': '6'}], 'oddsFmt': 'tenth'}}}
    ctx, pg, errs = page(init=maq); st = state(pg)
    check('C1 maquette → Sport repris', st['vol'] == 'sport' and [r['n'] for r in st['rows']] == ['Lyon', 'Nul', ''] and st['amount'] == '40', st)
    check('C2 texte FR Sport', st['cover'].endswith('des chances couvertes'), st['cover'])
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150); st = state(pg)
    check('C3 maquette → Turf repris', [r['n'] for r in st['rows']] == ['7', '8'] and st['fmt'] == 'tenth' and st['amount'] == '40', st)
    check('C4 aucune erreur', not errs, errs); ctx.close()
    # E. premier lancement
    ctx, pg, errs = page(init={}); st = state(pg)
    check('E1 neuf (France, 1.9) : Sport, 3 lignes, français, thème Système (navigateur en clair), centièmes, sans commission', st['vol'] == 'sport' and len(st['rows']) == 3 and st['lang'] == 'fr' and st['mode'] == 'light' and st['stored']['theme'] == 'system' and st['comm'] == 'false' and st['fmt'] == 'hundredth', st)
    check('E2 Sport vide : message « chaque issue »', st['cover'] == 'Saisis la cote de chaque issue', st['cover'])
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150); st = state(pg)
    check('E2b Turf : 4 lignes (écran de 844 px de haut), dixièmes, commission', st['vol'] == 'turf' and len(st['rows']) == 4 and st['comm'] == 'true' and st['fmt'] == 'tenth', st)
    check('E3 aucune erreur', not errs, errs); ctx.close()
    b.close()
print('TOUT VA BIEN' if ok else 'IL Y A DES ÉCHECS')
