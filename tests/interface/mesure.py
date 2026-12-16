# Mesure d'audience (1.66). Usage : python tests/interface/mesure.py site <dossier_captures>
# Copie le site avec un faux identifiant Umami, intercepte les envois (rien ne sort vers Umami) et vérifie :
# ouverture (page vue + réglages + nouveau/revenu), calcul et fonctions une fois par visite, volet, partage, réglages, fin de visite,
# jamais de cote, de montant ni de nom dans les envois ; rien hors connexion, rien avec Do Not Track, rien après « Statistiques anonymes » coupé.
import sys, os, threading, http.server, functools, json, shutil, tempfile
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
tmp = tempfile.mkdtemp(); shutil.copytree(site, tmp, dirs_exist_ok=True)
FAKE = '00000000-test-test-test-000000000000'
ix = os.path.join(tmp, 'index.html'); h = open(ix, encoding='utf-8').read()
import re
h2, k = re.subn(r"function mzSite\(\) \{ return '[^']*'; \}", "function mzSite() { return '%s'; }" % FAKE, h)
assert k == 1, 'repère mzSite introuvable'
open(ix, 'w', encoding='utf-8').write(h2)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=tmp)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
errs, fails = [], []
def page(b, w, hh, fresh=False, init=''):
    ctx = b.new_context(locale='fr-FR', viewport={'width': w, 'height': hh}, service_workers='block')
    pg = ctx.new_page(); sent = []
    def rt(route):
        try: sent.append(json.loads(route.request.post_data or '{}'))
        except Exception: sent.append({'bad': route.request.post_data})
        route.fulfill(status=200, body='{}', headers={'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*'})
    ctx.route('https://cloud.umami.is/**', rt)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and 'Failed to load resource' not in m.text and errs.append(m.text))
    base = "localStorage.setItem('wanaturf.mzlocal','1');localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"
    if not fresh: base += "localStorage.setItem('wanaturf.tour','1');"
    pg.add_init_script(base + init)
    pg.goto(f'http://127.0.0.1:{port}/'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    return ctx, pg, sent
names = lambda sent: [(x['payload'].get('name') or 'page') for x in sent if 'payload' in x]
ev = lambda sent, n: [x['payload'].get('data') or {} for x in sent if x.get('payload', {}).get('name') == n]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    # 1. utilisation normale sur téléphone (ancien utilisateur, sans date de 1re ouverture)
    ctx, pg, sent = page(b, 390, 844)
    pg.wait_for_timeout(1700)
    n = names(sent)
    if n[:2] != ['page', 'ouverture']: fails.append(('ouverture', n[:4]))
    o = (ev(sent, 'ouverture') or [{}])[0]
    for k in ('volet', 'langue', 'region', 'monnaie', 'theme', 'cotes', 'installee', 'appareil', 'version', 'visiteur', 'anciennete'):
        if k not in o: fails.append(('ouverture sans', k))
    if o.get('appareil') != 'telephone' or o.get('visiteur') != 'revenu': fails.append(('ouverture valeurs', o))
    pl = sent[0]['payload'] if sent else {}
    if pl.get('website') != FAKE or not pl.get('screen') or pl.get('hostname') != '127.0.0.1': fails.append(('charge', pl))
    # saisie de cotes et d'un nom : calcul envoyé une seule fois, sans cote ni montant
    pg.evaluate("""(()=>{const o=[...document.querySelectorAll('#rows .odds')];o[0].value='3.5';o[0].dispatchEvent(new Event('input',{bubbles:true}));o[1].value='4.2';o[1].dispatchEvent(new Event('input',{bubbles:true}));document.activeElement&&document.activeElement.blur()})()""")
    pg.wait_for_timeout(4500)
    pg.evaluate("""(()=>{const o=document.querySelector('#rows .odds');o.value='5.5';o.dispatchEvent(new Event('input',{bubbles:true}))})()""")
    pg.wait_for_timeout(4500)
    if names(sent).count('calcul') != 1: fails.append(('calcul une fois', names(sent)))
    # volet, réglages, partage, page Mentions
    pg.click('#tabbar [data-vol=turf]'); pg.wait_for_timeout(200)
    pg.click('.gear'); pg.wait_for_timeout(150); pg.click('[data-acc=loc]'); pg.wait_for_timeout(100)
    pg.click('#sheet [data-set=cur][data-val=GBP]'); pg.wait_for_timeout(100)
    pg.click('#lgBtn'); pg.wait_for_timeout(150); pg.keyboard.press('Escape'); pg.click('#sheetClose'); pg.wait_for_timeout(150)
    pg.click('#tabbar [data-vol=sport]'); pg.wait_for_timeout(200)
    pg.click('#shareBtn'); pg.wait_for_timeout(600); pg.click('#shTx'); pg.wait_for_timeout(300)
    # fin de visite
    pg.evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'))")
    pg.wait_for_timeout(300)
    n = names(sent)
    for want in ('volet', 'reglage', 'partage', 'page', 'fin'):
        if want not in n: fails.append(('manque', want, n))
    if not any(d.get('nom') == 'cur' and d.get('valeur') == 'GBP' for d in ev(sent, 'reglage')): fails.append(('réglage monnaie', ev(sent, 'reglage')))
    if not any(d.get('nom') == 'mentions' for d in ev(sent, 'page')): fails.append(('page mentions', ev(sent, 'page')))
    if any(not {'volet', 'langue', 'appareil'} <= set(d) for x in ('volet', 'reglage', 'partage', 'page') for d in ev(sent, x)): fails.append('volet, langue, appareil manquants')
    raw = json.dumps(sent, ensure_ascii=False)
    for bad in ('3.5', '4.2', '5.5', '"100"', 'PSG'):
        if bad in raw: fails.append(('donnée envoyée', bad))
    if any(len(x.get('payload', {}).get('name', '')) > 50 for x in sent): fails.append('nom trop long')
    print('envoyés :', n)
    ctx.close()
    # 2. tout premier lancement : « nouveau », puis « revenu » au rechargement
    ctx, pg, sent = page(b, 1440, 900, fresh=True)
    pg.wait_for_timeout(1700)
    o = (ev(sent, 'ouverture') or [{}])[0]
    if o.get('visiteur') != 'nouveau' or o.get('anciennete') != 'jour 1' or o.get('appareil') != 'pc': fails.append(('nouveau', o))
    pg.reload(); pg.wait_for_timeout(1900)
    o = (ev(sent, 'ouverture') or [{}, {}])[-1]
    if o.get('visiteur') != 'revenu' or o.get('anciennete') != 'jour 1': fails.append(('revenu', o))
    first = pg.evaluate("localStorage.getItem('wanaturf.first')")
    if not first or len(first) != 10: fails.append(('date 1re ouverture', first))
    ctx.close()
    # 3. ancienneté calculée
    ctx, pg, sent = page(b, 390, 844, init="localStorage.setItem('wanaturf.first', new Date(Date.now()-20*864e5).toISOString().slice(0,10));")
    pg.wait_for_timeout(1700)
    o = (ev(sent, 'ouverture') or [{}])[0]
    if o.get('anciennete') != '8-30 j': fails.append(('ancienneté', o))
    ctx.close()
    # 4. hors connexion : rien
    ctx, pg, sent = page(b, 390, 844)
    ctx.set_offline(True); pg.wait_for_timeout(1800)
    if sent: fails.append(('hors connexion', names(sent)))
    ctx.close()
    # 5. Do Not Track : rien
    ctx, pg, sent = page(b, 390, 844, init="Object.defineProperty(navigator,'doNotTrack',{get:()=>'1'});")
    pg.wait_for_timeout(1800)
    if sent: fails.append(('do not track', names(sent)))
    ctx.close()
    # 6. interrupteur « Statistiques anonymes » : coupé = plus rien, mémorisé ; captures
    for w, hh, sc in ((360, 740, 'dark'), (390, 844, 'light')):
        ctx, pg, sent = page(b, w, hh)
        pg.emulate_media(color_scheme=sc)
        pg.wait_for_timeout(1700)
        pg.click('.gear'); pg.wait_for_timeout(150); pg.click('#lgBtn'); pg.wait_for_timeout(200)
        pg.evaluate("document.getElementById('lgStats').scrollIntoView({block:'center'})"); pg.wait_for_timeout(150)
        pg.screenshot(path=f'{out}/tel-{w}-{sc}-statistiques.png')
        if pg.evaluate("document.getElementById('lgStats').getAttribute('aria-pressed')") != 'true': fails.append(('interrupteur actif', w))
        pg.click('#lgStats'); pg.wait_for_timeout(100)
        if pg.evaluate("localStorage.getItem('wanaturf.stats')") != '0': fails.append(('refus mémorisé', w))
        pg.screenshot(path=f'{out}/tel-{w}-{sc}-statistiques-coupees.png')
        k = len(sent); pg.keyboard.press('Escape'); pg.click('#sheetClose'); pg.wait_for_timeout(100)
        pg.click('#tabbar [data-vol=turf]'); pg.click('.gear'); pg.wait_for_timeout(300)
        pg.evaluate("Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(300)
        if len(sent) != k: fails.append(('envoi après refus', names(sent)[k:]))
        ctx.close()
    for w, hh, sc in ((1024, 768, 'light'), (1440, 900, 'dark')):
        ctx, pg, sent = page(b, w, hh); pg.emulate_media(color_scheme=sc); pg.wait_for_timeout(300)
        pg.click('#lgLine'); pg.wait_for_timeout(200)
        pg.evaluate("document.getElementById('lgStats').scrollIntoView({block:'center'})"); pg.wait_for_timeout(150)
        pg.screenshot(path=f'{out}/pc-{w}-{sc}-statistiques.png')
        ctx.close()
    b.close()
shutil.rmtree(tmp, ignore_errors=True)
print(json.dumps({'echecs': len(fails) + len(errs), 'fails': fails, 'errs': errs[:5]}, ensure_ascii=False))
