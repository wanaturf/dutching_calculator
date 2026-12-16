# Mise minimale et arrondi des mises (1.10). Usage : python tests/interface/mise-min.py site <dossier_captures>
import os, sys, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ok = {}; errs = []
def chk(k, v): ok[k] = v
def start(b, w, h, mode='dark'):
    pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=1)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    pg.add_init_script("localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');")
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    pg.click('.gear' if w < 1024 else '#prefBtn'); pg.wait_for_timeout(150)
    pg.click('#regBtn'); pg.wait_for_timeout(100); pg.click('#regList [data-reg=GB]'); pg.wait_for_timeout(100)
    pg.click('#sheet [data-acc=loc]'); pg.click('#langBtn'); pg.click('#regList [data-lang=fr]')
    pg.locator(f'#sheet button[data-set=theme][data-val={mode}]').click()
    pg.click('#sheetClose'); pg.wait_for_timeout(200)
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150)
    return pg
def sheet(pg, w):
    pg.click('.gear' if w < 1024 else '#prefBtn'); pg.wait_for_timeout(150); pg.click('#sheet [data-acc=stk]')
def fill(pg, odds, total):
    o = pg.query_selector_all('.rows .sel .odds')
    for i, v in enumerate(odds): o[i].fill(v); o[i].dispatch_event('input')
    a = pg.query_selector('#amount'); a.fill(total); a.dispatch_event('input')
    pg.evaluate("document.activeElement&&document.activeElement.blur()"); pg.wait_for_timeout(200)
stakes = lambda pg: pg.evaluate("[...document.querySelectorAll('.rows .sel [data-o=stake]')].map(e=>e.textContent.replace(/\\s/g,' '))")
gross = lambda pg: pg.evaluate("[...document.querySelectorAll('.rows .sel [data-o=gross]')].map(e=>e.textContent.replace(/\\s/g,' '))")
ODDS = ['5/2', '4/1', '8/1', '16/1']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    pg = start(b, 360, 740)
    fill(pg, ODDS, '20')
    chk('centime inchangé', stakes(pg)[:4] == ['8,72 £', '6,10 £', '3,39 £', '1,79 £'])
    chk('pas d\'alerte sans minimum', pg.locator('#tMin').is_hidden())
    sheet(pg, 360)
    chk('libellé volet', pg.text_content('#shStk') == 'Mises (Paris hippiques)' and pg.text_content('#shMin') == 'Mise minimale' and 'Minimum' not in pg.text_content('#sumStk'))
    chk('boutons arrondi £', pg.evaluate("[...document.querySelectorAll('#rndSeg button')].map(b=>b.textContent.replace(/\\s/g,' '))") == ['0,01 £', '0,10 £', '1 £'])
    pg.fill('#minStake', '2'); pg.dispatch_event('#minStake', 'input')
    pg.screenshot(path=f'{out}/reglages-360-dark.png', full_page=False)
    pg.click('#sheetClose'); pg.wait_for_timeout(200)
    chk('carte 4 entourée', pg.evaluate("document.querySelectorAll('.rows .sel')[3].classList.contains('under')"))
    chk('min sous la mise', pg.evaluate("document.querySelectorAll('.rows .sel [data-o=min]')[3].textContent.replace(/\\s/g,' ')") == 'min 2 £')
    chk('alerte ticket', pg.text_content('#tMinTxt').replace(' ', ' ').strip() == 'Mise du n°4 sous ton minimum de 2 £')
    chk('bouton 22,30', pg.text_content('#tMinBtn').replace(' ', ' ') == 'Passer à 22,30 £')
    chk('montants inchangés par l\'alerte', stakes(pg)[:4] == ['8,72 £', '6,10 £', '3,39 £', '1,79 £'])
    pg.evaluate("scrollTo(0,170)"); pg.wait_for_timeout(300)
    pg.screenshot(path=f'{out}/alerte-360-dark.png')
    pg.click('#tMinBtn'); pg.wait_for_timeout(200)
    chk('bouton applique 22,30', pg.input_value('#amount') == '22,30' and pg.locator('#tMin').is_hidden())
    chk('n°4 à 2,00', stakes(pg)[3] == '2,00 £')
    # arrondi 0,10
    a = pg.query_selector('#amount'); a.fill('20'); a.dispatch_event('input')
    sheet(pg, 360); pg.locator('#rndSeg [data-val=mid]').click(); pg.fill('#minStake', ''); pg.dispatch_event('#minStake', 'input'); pg.click('#sheetClose'); pg.wait_for_timeout(200)
    pg.click('#commOn') if pg.get_attribute('#commOn', 'aria-pressed') == 'true' else None
    pg.wait_for_timeout(150)
    chk('arrondi 0,10', stakes(pg)[:4] == ['8,70 £', '6,10 £', '3,40 £', '1,80 £'])
    chk('bruts recalculés', gross(pg)[:4] == ['+10,45 £', '+10,50 £', '+10,60 £', '+10,60 £'])
    chk('ligne grise', pg.text_content('#tRnd').replace(' ', ' ') == 'Mises arrondies à 0,10 £ · gain de 10,45 £ à 10,60 £')
    chk('gain net = meilleur', pg.text_content('#tNet').replace(' ', ' ') == '+10,60 £')
    pg.evaluate("scrollTo(0,170)"); pg.wait_for_timeout(300)
    pg.screenshot(path=f'{out}/arrondi-360-dark.png')
    # arrondi 1 £ + minimum 3 £
    sheet(pg, 360); pg.locator('#rndSeg [data-val=big]').click(); pg.fill('#minStake', '3'); pg.dispatch_event('#minStake', 'input'); pg.click('#sheetClose'); pg.wait_for_timeout(200)
    chk('arrondi 1 £', stakes(pg)[:4] == ['9,00 £', '6,00 £', '3,00 £', '2,00 £'])
    chk('alerte 1 mise', pg.text_content('#tMinTxt').replace(' ', ' ').strip() == 'Mise du n°4 sous ton minimum de 3 £')
    btn = pg.text_content('#tMinBtn').replace(' ', ' '); chk('bouton (1 £) ' + btn, btn.startswith('Passer à '))
    pg.click('#tMinBtn'); pg.wait_for_timeout(200)
    st = stakes(pg)[:4]
    chk('tout au minimum ' + ' '.join(st), all(float(x.replace(' £', '').replace(',', '.')) >= 3 for x in st) and pg.locator('#tMin').is_hidden())
    # gain visé + arrondi 1 £ + min 3
    pg.locator('#modeSeg [data-mode=target]').click(); a = pg.query_selector('#amount'); a.fill('10'); a.dispatch_event('input'); pg.wait_for_timeout(200)
    btn = pg.text_content('#tMinBtn').replace(' ', ' ') if pg.locator('#tMin').is_visible() else ''
    chk('gain visé : bouton ' + btn, btn.startswith('Viser '))
    if btn:
        pg.click('#tMinBtn'); pg.wait_for_timeout(200); chk('gain visé corrigé', pg.locator('#tMin').is_hidden())
    pg.locator('#modeSeg [data-mode=stake]').click(); pg.wait_for_timeout(150)
    # mémorisation et volet Sport indépendant
    pg.reload(); pg.wait_for_timeout(400); pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    pg.click('#tabbar button[data-vol=turf]'); pg.wait_for_timeout(150)
    sv = pg.evaluate("JSON.parse(localStorage.getItem('wanaturf.v1'))")
    chk('mémorisé turf', sv['vols']['turf']['rnd'] == 'big' and sv['vols']['turf']['minStake'] == '3')
    pg.click('#tabbar button[data-vol=sport]'); pg.wait_for_timeout(150)
    sheet(pg, 360)
    chk('sport : centime, pas de minimum', pg.get_attribute('#rndSeg [data-val=cent]', 'aria-pressed') == 'true' and pg.input_value('#minStake') == '' and pg.text_content('#shStk') == 'Mises (Paris sportifs)' and ' '.join(pg.text_content('#sumStk').split()) == 'Sans minimum · arrondi 0,01 £')
    pg.click('#sheet [data-acc=loc]'); pg.locator('#sheet button[data-set=cur][data-val=KR]').click(); pg.wait_for_timeout(100)
    chk('boutons kr', pg.evaluate("[...document.querySelectorAll('#rndSeg button')].map(b=>b.textContent.replace(/\\s/g,' '))") == ['0,01 kr', '1 kr', '10 kr'])
    pg.close()
    # captures : 360/390/1024/1440, clair et sombre, alerte et arrondi
    ov_all = {}
    for w in (360, 390, 1024, 1440):
        for mode in ('dark', 'light'):
            pg = start(b, w, 844 if w < 1024 else 900, mode)
            fill(pg, ODDS, '20')
            sheet(pg, w); pg.fill('#minStake', '2'); pg.dispatch_event('#minStake', 'input'); pg.click('#sheetClose'); pg.wait_for_timeout(200)
            if w < 1024: pg.evaluate("scrollTo(0,170)"); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{out}/{w}-{mode}-alerte.png')
            sheet(pg, w); pg.locator('#rndSeg [data-val=mid]').click(); pg.fill('#minStake', ''); pg.dispatch_event('#minStake', 'input'); pg.click('#sheetClose'); pg.wait_for_timeout(250)
            if w < 1024: pg.evaluate("scrollTo(0,170)"); pg.wait_for_timeout(300)
            pg.screenshot(path=f'{out}/{w}-{mode}-arrondi.png')
            ov_all[f'{w}-{mode}'] = pg.evaluate("""[...document.querySelectorAll('.rows .sel *, .ticket *')].filter(e=>e.getBoundingClientRect().right>innerWidth+0.5||(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible')).map(e=>e.className||e.id).slice(0,5)""")
            pg.close()
    chk('aucun débordement', all(not v for v in ov_all.values()))
    b.close()
chk('aucune erreur', not errs)
print(json.dumps(ok, ensure_ascii=False, indent=0))
print('TOUT VA BIEN' if all(ok.values()) else 'PROBLÈME', errs[:3])
