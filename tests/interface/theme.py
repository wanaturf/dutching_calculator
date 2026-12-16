# Thème Système | Clair | Sombre (1.17). Usage : python tests/interface/theme.py site <dossier_captures>
import sys, threading, http.server, functools, json
from playwright.sync_api import sync_playwright
site, out = sys.argv[1], sys.argv[2]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=site)); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ok = {}; errs = []
def page(b, w, h, scheme, saved=None):
    pg = b.new_page(locale='fr-FR', viewport={'width': w, 'height': h}, device_scale_factor=2, color_scheme=scheme)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
    js = "localStorage.setItem('wanaturf.install', String(Date.now()));localStorage.setItem('wanaturf.tour','1');localStorage.setItem('wanaturf.swipehint','2');localStorage.setItem('wanaturf.voicehint','2');"
    if saved: js += "if(!sessionStorage.getItem('x')){sessionStorage.setItem('x','1');localStorage.setItem('wanaturf.v1', %s)}" % json.dumps(json.dumps(saved))
    pg.add_init_script(js)
    pg.goto(f'http://127.0.0.1:{port}/index.html'); pg.wait_for_timeout(300)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    return pg
mode = lambda pg: pg.evaluate("document.documentElement.dataset.mode")
meta = lambda pg: pg.evaluate("document.querySelector('meta[name=theme-color]').content")
pressed = lambda pg: pg.evaluate("[...document.querySelectorAll('#sheet [data-set=theme]')].filter(b=>b.getAttribute('aria-pressed')==='true').map(b=>b.dataset.val).join()")
def opn(pg, w): pg.click('.gear' if w < 1024 else '#prefBtn'); pg.wait_for_timeout(200)
def over(pg):
    return pg.evaluate("""[...document.querySelectorAll('.sh-theme, .sh-theme *')].filter(e=>e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>document.querySelector('.sh-theme').getBoundingClientRect().right+0.5).map(e=>e.tagName+'.'+(e.dataset.val||e.className)).slice(0,5)""")
with sync_playwright() as p:
    import os; b = p.chromium.launch(executable_path=os.environ.get('CHROME_PATH', '/opt/pw-browsers/chromium'))
    # 1. premier lancement : suit le téléphone
    for sc in ('light', 'dark'):
        pg = page(b, 390, 844, sc); opn(pg, 390)
        ok[f'neuf-{sc}'] = (mode(pg), pressed(pg), meta(pg)); pg.close()
    # 2. bascule en direct
    pg = page(b, 390, 844, 'light'); a = mode(pg)
    pg.emulate_media(color_scheme='dark'); pg.wait_for_timeout(150); c = mode(pg)
    pg.emulate_media(color_scheme='light'); pg.wait_for_timeout(150)
    ok['direct'] = (a, c, mode(pg)); pg.close()
    # 3. ancien enregistrement sombre : gardé
    pg = page(b, 390, 844, 'light', {'v': 3, 'vol': 'turf', 'lang': 'fr', 'cur': 'EUR', 'theme': 'dark', 'vols': {}})
    opn(pg, 390); ok['ancien-sombre'] = (mode(pg), pressed(pg)); pg.close()
    # 4. Clair choisi : ne suit plus le téléphone, gardé au rechargement ; retour à Système
    pg = page(b, 390, 844, 'dark'); opn(pg, 390)
    pg.click('#sheet [data-set=theme][data-val=light]'); pg.emulate_media(color_scheme='dark'); pg.wait_for_timeout(100)
    x = mode(pg); pg.reload(); pg.wait_for_timeout(300); y = mode(pg)
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()")
    opn(pg, 390); pg.click('#sheet [data-set=theme][data-val=system]'); pg.wait_for_timeout(100)
    ok['clair-choisi'] = (x, y, mode(pg), json.loads(pg.evaluate("localStorage.getItem('wanaturf.v1')"))['theme']); pg.close()
    # 5. captures des Réglages
    for w, h in ((360, 740), (390, 844), (1024, 768), (1440, 900)):
        for sc in ('dark', 'light'):
            pg = page(b, w, h, sc); opn(pg, w)
            ok[f"deborde-{w}-{sc}"] = (over(pg), pg.evaluate("document.getElementById('thHint').textContent"), pg.evaluate("(()=>{const e=document.querySelector('#sheet .sh-body')||document.getElementById('sheet');return e.scrollHeight-e.clientHeight})()"))
            pg.screenshot(path=f'{out}/reglages-{w}-{sc}.png'); pg.close()
    b.close()
print(json.dumps(ok, ensure_ascii=False, indent=1)); print('erreurs', errs)
